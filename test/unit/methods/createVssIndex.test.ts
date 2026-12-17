import { test, expect, vi } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should successfully create a VSS index", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  // Create a table with embedding data (FLOAT array)
  table.loadArray(
    [
      { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
      { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
      { id: 3, embedding: [0.7, 0.8, 0.9].map(Math.fround) },
    ],
    { columnTypes: { embedding: "FLOAT[3]" } },
  );

  // Create VSS index
  const result = await table.createVssIndex("embedding").run();

  // Should return the table for chaining
  expect(result).toStrictEqual(table);

  // Index should be in the indexes array
  expect(table.indexes).toStrictEqual([
    {
      kind: "vss",
      name: "vss_cosine_index_table1",
      column: "embedding",
      options: { efSearch: 512 },
    },
  ]);
});

test("should not recreate index if already exists", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  table.loadArray(
    [
      { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
      { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
    ],
    { columnTypes: { embedding: "FLOAT[3]" } },
  );

  // Create VSS index
  await table
    .createVssIndex("embedding", {
      verbose: true,
    })
    .run();

  const indexCountBefore = table.indexes.filter((idx) =>
    idx.name.includes("vss_cosine_index"),
  ).length;

  // Try to create the same index again
  await table
    .createVssIndex("embedding", {
      verbose: true,
    })
    .run();

  const indexCountAfter = table.indexes.filter((idx) =>
    idx.name.includes("vss_cosine_index"),
  ).length;

  // Should have the same number of indexes (no duplicate)
  expect(indexCountBefore).toStrictEqual(indexCountAfter);
  expect(indexCountBefore).toStrictEqual(1);
});

test("should recreate the index with new options when overwrite is true", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable();
    const catalog = String.raw`
      SELECT index_name, regexp_extract(sql, '\bM\s*=\s*(\d+)', 1, 'i') AS m,
        regexp_extract(sql, '\bef_search\s*=\s*(\d+)', 1, 'i') AS ef
      FROM duckdb_indexes()`;

    await table
      .loadArray(
        [
          { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
          { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
        ],
        { columnTypes: { embedding: "FLOAT[3]" } },
      )
      .createVssIndex("embedding", { M: 16 })
      .run();
    expect(await sdb.customQuery(catalog, { returnData: true })).toStrictEqual([
      { index_name: "vss_cosine_index_table1", m: "16", ef: "512" },
    ]);

    await table.createVssIndex("embedding", { overwrite: true, M: 32, efSearch: 64 }).run();
    await table.createVssIndex("embedding").run();

    expect(await sdb.customQuery(catalog, { returnData: true })).toStrictEqual([
      { index_name: "vss_cosine_index_table1", m: "32", ef: "64" },
    ]);
    expect(table.indexes).toStrictEqual([
      {
        kind: "vss",
        name: "vss_cosine_index_table1",
        column: "embedding",
        options: { M: 32, efSearch: 64 },
      },
    ]);
  } finally {
    await sdb.close();
  }
});

test("should create index when overwrite is true and no index exists", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  table.loadArray(
    [
      { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
      { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
    ],
    { columnTypes: { embedding: "FLOAT[3]" } },
  );

  // Create index with overwrite=true even though no index exists
  await table
    .createVssIndex("embedding", {
      overwrite: true,
    })
    .run();

  // Index should be created
  assert(table.indexes.find((idx) => idx.name.includes("vss_cosine_index")) != null);
});

test("should log the drop and creation when overwriting an index with verbose enabled", async () => {
  const sdb = new SimpleDB();
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const table = sdb.newTable();
    await table
      .loadArray(
        [
          { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
          { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
        ],
        { columnTypes: { embedding: "FLOAT[3]" } },
      )
      .createVssIndex("embedding")
      .run();
    log.mockClear();

    await table.createVssIndex("embedding", { overwrite: true, verbose: true }).run();

    expect(log.mock.calls).toStrictEqual([
      ['\nDropping existing VSS index on "embedding" column...'],
      ["VSS index dropped."],
      ['\nCreating VSS index on "embedding" column...'],
      ["VSS index created successfully."],
    ]);
  } finally {
    log.mockRestore();
    await sdb.close();
  }
});

test("should create index with custom HNSW parameters", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  table.loadArray(
    [
      { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround) },
      { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround) },
      { id: 3, embedding: [0.7, 0.8, 0.9].map(Math.fround) },
    ],
    { columnTypes: { embedding: "FLOAT[3]" } },
  );

  // Create VSS index with custom HNSW parameters
  const result = await table
    .createVssIndex("embedding", {
      efConstruction: 256,
      efSearch: 128,
      M: 32,
    })
    .run();

  // Should return the table for chaining
  expect(result).toStrictEqual(table);

  expect(table.indexes).toStrictEqual([
    {
      kind: "vss",
      name: "vss_cosine_index_table1",
      column: "embedding",
      options: { efConstruction: 256, efSearch: 128, M: 32 },
    },
  ]);
});

test("recreates a physical index after removing and rebuilding the vector", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable("records")
      .loadArray([{ id: 1, vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } });
    await table
      .createVssIndex("vector")
      .removeColumns("vector")
      .addColumn("vector", "FLOAT[2]", "[2, 3]")
      .createVssIndex("vector")
      .run();
    expect(table.indexes).toHaveLength(1);
    expect(
      await sdb.customQuery(
        "SELECT index_name FROM duckdb_indexes() WHERE table_name = 'records'",
        { returnData: true },
      ),
    ).toStrictEqual([{ index_name: table.indexes[0].name }]);
  } finally {
    await sdb.close();
  }
});

test("reuses a physical index on a mixed-case table created with customQuery", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("records");
    await sdb.customQuery('CREATE TABLE "Records" AS SELECT [1, 2]::FLOAT[2] AS vector');
    await table.createVssIndex("vector").createVssIndex("vector").run();
    expect(table.indexes).toHaveLength(1);
    expect(
      await sdb.customQuery("SELECT index_name FROM duckdb_indexes()", { returnData: true }),
    ).toStrictEqual([{ index_name: table.indexes[0].name }]);
  } finally {
    await sdb.close();
  }
});
