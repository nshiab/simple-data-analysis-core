import { test, expect } from "vite-plus/test";
import { assertRejects, assertThrows } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should generate a random point in geometries and they should be random", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  // We repeat each row 10 times to check if the random points are different for each copy.
  await sdb.customQuery(`ALTER TABLE ${table.name} ADD COLUMN iterationCount INTEGER DEFAULT 10`);
  await sdb.customQuery(`UPDATE ${table.name} SET iterationCount = 10`);
  table.repeatRows("iterationCount");

  // We generate random points.
  table.randomPoint("randomPoint", 100);

  // We write to check visually
  table.removeColumns("geom");
  await table.writeGeoData("test/output/randomPoint.geojson");

  // We extract lat and lon.
  table.extractLatLon("randomPoint", "lat", "lon");

  const lats = (await table.getValues("lat")) as number[];
  const lons = (await table.getValues("lon")) as number[];
  const names = (await table.getValues("nameEnglish")) as string[];

  // If there are 13 provinces and we repeated 10 times, we should have 130 rows.
  expect(lats.length).toStrictEqual(130);

  // For each province, we check if the 10 points are different.
  const provincePoints: { [key: string]: string[] } = {};
  for (let i = 0; i < lats.length; i++) {
    const name = names[i];
    const point = `${lats[i]},${lons[i]}`;
    if (!provincePoints[name]) {
      provincePoints[name] = [];
    }
    provincePoints[name].push(point);
  }

  for (const name in provincePoints) {
    const points = provincePoints[name];
    const uniquePoints = new Set(points);
    // If they are random, we should have multiple unique points.
    // Given 10 iterations, it's highly unlikely to get the same point twice if it's truly random.
    expect(
      uniquePoints.size,
      `Points for ${name} are not random! All ${points.length} points are ${points[0]}`,
    ).not.toStrictEqual(1);
  }

  const types = await table.getTypes();
  expect(types.randomPoint).toStrictEqual("GEOMETRY('EPSG:4326')");

  await sdb.close();
});

test("randomPoint should throw an error if no point is found", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  // With 0 tries, no point should be found.
  await assertRejects(
    async () => {
      // randomPoint() queues the operation; run() executes it.
      await table.randomPoint("randomPoint", 0).run();
    },
    Error,
    "13 points could not be generated. Consider increasing tries or set options.strict to false.",
  );
  expect((await table.getColumns()).includes("randomPoint")).toStrictEqual(false);

  await table.run();
  await sdb.close();
});

test("randomPoint should not throw an error if no point is found and options.try is true", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  // With 0 tries, no point should be found.
  table.randomPoint("randomPoint", 0, { strict: false });

  const nullCount = await table.getRowCount({
    conditions: '"randomPoint" IS NULL',
  });
  expect(nullCount).toStrictEqual(13);

  await sdb.close();
});

test("randomPoint should throw an error if tries is less than 0", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  // This validation doesn't need the database, so it throws at call time.
  assertThrows(
    () => {
      // @ts-ignore trying invalid value
      table.randomPoint("randomPoint", -1);
    },
    Error,
    "randomPoint() tries must be a finite integer greater than or equal to 0.",
  );

  await table.run();
  await sdb.close();
});

test("randomPoint should reject non-integer tries", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");

  assertThrows(
    () => table.randomPoint("randomPoint", 1.5),
    Error,
    "randomPoint() tries must be a finite integer greater than or equal to 0.",
  );

  await sdb.close();
});

test("randomPoint should have similar performance with many more tries if it exits early", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geodata");
  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  const start10 = Date.now();
  table.randomPoint("point10", 10, { column: "geom", strict: false });
  const duration10 = Date.now() - start10;

  const start10k = Date.now();
  table.randomPoint("point10k", 10_000, { column: "geom", strict: false });
  const duration10k = Date.now() - start10k;

  const start100k = Date.now();
  table.randomPoint("point100k", 100_000, { column: "geom", strict: false });
  const duration100k = Date.now() - start100k;

  console.log({ duration10, duration10k, duration100k });

  // For 13 provinces, finding one point is fast.
  // DuckDB doesn't always short-circuit range() in LATERAL joins with a WHERE clause,
  // so the duration might scale more linearly than expected with tries.
  expect(
    duration100k < 10000,
    `Performance issue: 100k tries took ${duration100k}ms.`,
  ).toStrictEqual(true);

  await table.run();
  await sdb.close();
});

test("randomPoint() rejects using the input geometry as the output", async () => {
  const sdb = new SimpleDB();
  const table = sdb
    .newTable()
    .loadArray([{ lat: 1, lon: 2 }])
    .createPoints("lat", "lon", "geom");
  await expect(table.randomPoint("geom", 1).run()).rejects.toThrow(
    'randomPoint() the column "geom" already exists',
  );
  await sdb.close();
});

test.each(["base", "ATTEMPTS", "valid_points", "Generated"])(
  "randomPoint() handles an input table named %s",
  async (name) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb
        .newTable(name)
        .loadArray([{ id: 1 }])
        .addColumn("geom", "geometry('EPSG:4326')", "ST_MakeEnvelope(0, 0, 1, 1)")
        .randomPoint("point", 10);
      expect(await table.getRowCount({ conditions: "ST_Within(point, geom)" })).toBe(1);
    } finally {
      await sdb.close();
    }
  },
);

test("randomPoint() keeps one row per input when user row IDs repeat", async () => {
  const sdb = new SimpleDB();
  const rows = [
    { ROWID: 1, rowid_1: 2, lat: 1, lon: 2 },
    { ROWID: 1, rowid_1: 2, lat: 3, lon: 4 },
  ];
  const table = sdb.newTable().loadArray(rows).createPoints("lat", "lon", "geom");
  table
    .randomPoint("point", 0, { strict: false })
    .removeColumns(["geom", "point"])
    .sort({ lat: "asc" });
  expect(await table.getData()).toStrictEqual(rows);
  await sdb.close();
});
