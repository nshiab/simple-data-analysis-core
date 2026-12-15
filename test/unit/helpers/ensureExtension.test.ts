import { DuckDBInstance } from "@duckdb/node-api";
import { test, expect, vi } from "vite-plus/test";
import SimpleDB from "../../../src/class/SimpleDB.ts";
import type SimpleTable from "../../../src/class/SimpleTable.ts";
import { ensureExtension } from "../../../src/helpers/index.ts";

const offline = { allowInstall: false };
const official = { ...offline, officialOnly: true };
const workbook = "test/data/files/populations-one-sheet.xlsx";

async function startEmpty(sdb: SimpleDB) {
  const create = DuckDBInstance.create.bind(DuckDBInstance);
  const spy = vi.spyOn(DuckDBInstance, "create").mockImplementationOnce((path, options) =>
    create(path, {
      ...options,
      extension_directories: "['test/output/extensions']",
      extension_repository_directory: "test/output/repositories",
    }),
  );
  try {
    await sdb.start();
  } finally {
    spy.mockRestore();
  }
}

test("local files need no additional extensions and offline mode prevents implicit installs", async () => {
  const sdb = new SimpleDB({ extensions: offline });
  try {
    await startEmpty(sdb);
    const run = vi.spyOn(sdb.connection, "run");
    for (const type of ["csv", "json", "parquet"]) {
      const table = sdb.newTable().loadData(`test/data/files/data.${type}`);
      expect(await table.getRowCount()).toBeGreaterThan(0);
    }
    expect(
      await sdb.customQuery("SELECT current_setting('autoinstall_known_extensions') AS enabled", {
        returnData: true,
      }),
    ).toEqual([{ enabled: false }]);
    await expect(sdb.customQuery(`FROM read_xlsx('${workbook}')`)).rejects.toThrow(
      /excel.*not found/s,
    );
    await expect(sdb.newTable().loadData(workbook).run()).rejects.toThrow(
      /loadData\(\) requires excel from core \(DuckDB v[\d.]+, \w+\).*Preinstall/,
    );
    await expect(sdb.newTable().loadData("https://example.invalid/file.csv").run()).rejects.toThrow(
      /requires httpfs from core/,
    );
    await expect(ensureExtension(sdb, "rapidfuzz")).rejects.toThrow(
      /rapidfuzz from query.farm.*Installation is disabled/,
    );
    expect(run.mock.calls.map(([sql]) => sql).join("\n")).not.toMatch(
      /\bINSTALL\b|CREATE EXTENSION REPOSITORY/i,
    );
    expect(
      await sdb.customQuery(
        "SELECT extension_name FROM duckdb_extensions() WHERE installed AND install_mode != 'STATICALLY_LINKED'",
        { returnData: true },
      ),
    ).toEqual([]);
  } finally {
    await sdb.close();
  }
});

test("aliases share in-flight setup and queued spatial work can be provisioned before a flush", async () => {
  const sdb = new SimpleDB();
  try {
    const run = vi.spyOn(sdb, "runQuery");
    const table = sdb
      .newTable()
      .loadArray([{ lat: 0, lon: 1 }])
      .createPoints("lat", "lon", "geom");
    await Promise.all([
      ensureExtension(sdb, "sqlite"),
      ensureExtension(sdb, "sqlite_scanner"),
      ensureExtension(sdb, "spatial"),
    ]);
    await table.run();
    await ensureExtension(sdb, "sqlite");
    expect(run.mock.calls.filter(([sql]) => sql.includes("LOAD sqlite_scanner"))).toHaveLength(1);
    expect(run.mock.calls.filter(([sql]) => sql.includes("LOAD spatial"))).toHaveLength(1);
    expect(
      await sdb.customQuery("SELECT current_setting('geometry_always_xy') AS xy", {
        returnData: true,
      }),
    ).toEqual([{ xy: true }]);
  } finally {
    await sdb.close();
  }
});

test("offline loads preinstalled binaries while officialOnly also blocks existing third-party signatures", async () => {
  const provision = new SimpleDB();
  const trusted = new SimpleDB({ extensions: official });
  const all = new SimpleDB({ extensions: offline });
  try {
    for (const name of ["osmium", "rapidfuzz", "excel", "spatial"] as const)
      await ensureExtension(provision, name);
    await all.start();
    const run = vi.spyOn(all.connection, "run");
    for (const name of ["osmium", "rapidfuzz"] as const) {
      await ensureExtension(all, name);
      await expect(ensureExtension(trusted, name)).rejects.toThrow(/officialOnly/);
    }
    expect(run.mock.calls.map(([sql]) => sql).join("\n")).not.toMatch(
      /\bINSTALL\b|CREATE EXTENSION REPOSITORY/i,
    );
    await expect(trusted.customQuery("LOAD osmium")).rejects.toThrow();
    await expect(trusted.customQuery("LOAD rapidfuzz FROM query.farm")).rejects.toThrow();
    await expect(
      trusted
        .newTable()
        .loadOpenStreetMap("test/geodata/files/osm-fixture.osm", { cache: false })
        .run(),
    ).rejects.toThrow(/loadOpenStreetMap\(\) requires osmium from community/);
    expect(await trusted.newTable().loadData(workbook).getRowCount()).toBeGreaterThan(0);
  } finally {
    await Promise.all([provision.close(), trusted.close(), all.close()]);
  }
});

test("database opening applies restrictions before restoring geometry", async () => {
  const file = "test/output/spatial.db";
  const writer = new SimpleDB({ file });
  try {
    await writer.newTable("points").loadGeoData("test/geodata/files/pointsInside.json").run();
  } finally {
    await writer.close();
  }
  const missing = new SimpleDB({ file, extensions: official });
  try {
    await expect(startEmpty(missing)).rejects.toThrow(
      /Opening a spatial database requires spatial.*Installation is disabled/,
    );
  } finally {
    await missing.close();
  }
  const reader = new SimpleDB({ file, extensions: official });
  try {
    const table = await reader.getTable("points");
    expect((await table.getTypes()).geom).toContain("GEOMETRY");
    await expect(ensureExtension(reader, "rapidfuzz")).rejects.toThrow(/officialOnly/);
  } finally {
    await reader.close();
  }
});

test("missing extensions preserve valid cache entries for a subsequent offline restore", async () => {
  let runs = 0;
  const compute = (table: SimpleTable) => {
    runs++;
    table.loadGeoData("test/geodata/files/pointsInside.json");
  };
  const writer = new SimpleDB();
  try {
    await writer.newTable("places").cache(compute);
  } finally {
    await writer.close();
  }
  const missing = new SimpleDB({ extensions: official });
  try {
    await startEmpty(missing);
    await expect(missing.newTable("places").cache(compute)).rejects.toThrow(
      /Restoring a spatial cache requires spatial/,
    );
  } finally {
    await missing.close();
  }
  const reader = new SimpleDB({ extensions: official });
  try {
    await reader.newTable("places").cache(compute);
    await expect(ensureExtension(reader, "osmium")).rejects.toThrow(/officialOnly/);
    expect(runs).toBe(1);
  } finally {
    await reader.close();
  }
});
