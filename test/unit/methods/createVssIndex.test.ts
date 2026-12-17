import { test, expect, vi } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";
import type SimpleTable from "../../../src/class/SimpleTable.ts";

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
  expect(table.indexes).toMatchObject([
    {
      kind: "vss",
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

  const indexCountBefore = table.indexes.filter((idx) => idx.kind === "vss").length;

  // Try to create the same index again
  await table
    .createVssIndex("embedding", {
      verbose: true,
    })
    .run();

  const indexCountAfter = table.indexes.filter((idx) => idx.kind === "vss").length;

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
      { index_name: table.indexes[0].name, m: "16", ef: "512" },
    ]);

    await table.createVssIndex("embedding", { overwrite: true, M: 32, efSearch: 64 }).run();
    await table.createVssIndex("embedding").run();

    expect(await sdb.customQuery(catalog, { returnData: true })).toStrictEqual([
      { index_name: table.indexes[0].name, m: "32", ef: "64" },
    ]);
    expect(table.indexes).toMatchObject([
      {
        kind: "vss",
        column: "embedding",
        options: { M: 32, efSearch: 64 },
      },
    ]);
  } finally {
    await sdb.close();
  }
});

test("uses and rebuilds HNSW indexes independently for each column", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("clips");
    await sdb.customQuery(`CREATE TABLE clips AS SELECT i AS id,
      [1, i]::FLOAT[2] AS "clip-vector", [i, 1]::FLOAT[2] AS clip_vector FROM range(100) t(i)`);
    await table
      .createVssIndex("clip-vector", { M: 8 })
      .createVssIndex("clip_vector", { M: 16 })
      .run();
    expect(table.indexes).toMatchObject([
      { column: "clip-vector", options: { M: 8 } },
      { column: "clip_vector", options: { M: 16 } },
    ]);

    const catalog = () =>
      sdb.customQuery(
        "SELECT index_name, index_oid FROM duckdb_indexes() WHERE table_name = 'clips' ORDER BY index_name",
        { returnData: true },
      );
    const before = await catalog();
    expect(before).toHaveLength(2);
    await table.createVssIndex("CLIP_VECTOR", { M: 32 }).run();
    expect(await catalog()).toStrictEqual(before);
    const sibling = table.indexes[1].name;
    await table.createVssIndex("clip-vector", { overwrite: true, M: 32 }).run();
    expect(table.indexes).toMatchObject([
      { column: "clip-vector", options: { M: 32 } },
      { column: "clip_vector", name: sibling, options: { M: 16 } },
    ]);
    const after = await catalog();
    expect(after).toHaveLength(2);
    expect(after).not.toStrictEqual(before);
    expect(after).toContainEqual(before?.find((row) => row.index_name === sibling));

    for (const [i, column] of ["clip-vector", "clip_vector"].entries()) {
      const plan = await sdb.customQuery(
        `EXPLAIN (FORMAT JSON) SELECT id FROM clips
          ORDER BY array_cosine_distance("${column}", [1, 0]::FLOAT[2]) LIMIT 3`,
        { returnData: true },
      );
      expect(plan?.[0].explain_value).toContain(`"HNSW Index": "${table.indexes[i].name}"`);
    }
  } finally {
    await sdb.close();
  }
});

test.each([true, false])(
  "rebuilding a vector index leaves its cached copy on another table intact (overwrite: %s)",
  async (overwrite) => {
    const sdb = new SimpleDB();
    try {
      const compute = (table: SimpleTable) => {
        table
          .loadArray([{ id: 1, a: [1, 0], b: [0, 1] }], {
            columnTypes: { a: "FLOAT[2]", b: "FLOAT[2]" },
          })
          .createVssIndex("a", { M: 8 })
          .createVssIndex("b", { M: 16 });
      };
      const songs = sdb.newTable("clips");
      await songs.cache(compute);
      await songs.removeColumns("id").run();
      await songs.renameTable("songs");
      const clips = sdb.newTable("clips");
      await clips.cache(compute);
      expect(songs.indexes).toStrictEqual(clips.indexes);
      const clipIndexes = () =>
        sdb.customQuery(
          "SELECT index_name, index_oid FROM duckdb_indexes() WHERE table_name = 'clips' ORDER BY index_name",
          { returnData: true },
        );
      const before = await clipIndexes();
      expect(before).toHaveLength(2);

      await songs.createVssIndex("a", { overwrite, M: 32 }).run();

      expect(await clipIndexes()).toStrictEqual(before);
      expect(songs.indexes[0].name).not.toBe(clips.indexes[0].name);
      expect(songs.indexes[1]).toStrictEqual(clips.indexes[1]);
      expect(
        await sdb.customQuery(
          String.raw`SELECT index_name, regexp_extract(sql, '\bM\s*=\s*(\d+)', 1, 'i') AS m
          FROM duckdb_indexes() WHERE table_name = 'songs'`,
          { returnData: true },
        ),
      ).toStrictEqual([{ index_name: songs.indexes[0].name, m: overwrite ? "32" : "8" }]);
    } finally {
      await sdb.close();
    }
  },
);

test.each([":memory:", "vectors.duckdb"])(
  "overwriting a vector index in %s leaves a same-named temporary index intact",
  async (file) => {
    const sdb = new SimpleDB({ file });
    try {
      const table = sdb.newTable("clips");
      await table
        .loadArray([{ vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
        .createVssIndex("vector")
        .run();
      const name = table.indexes[0].name;
      await sdb.customQuery(
        `CREATE TEMP TABLE scratch (id INTEGER); CREATE INDEX "${name}" ON scratch(id)`,
      );

      await table.createVssIndex("vector", { overwrite: true }).run();

      expect(
        await sdb.customQuery("SELECT table_name FROM duckdb_indexes() ORDER BY table_name", {
          returnData: true,
        }),
      ).toStrictEqual([{ table_name: "clips" }, { table_name: "scratch" }]);
    } finally {
      await sdb.close();
    }
  },
);

test("table names with the same camel case get separate vector indexes", async () => {
  const sdb = new SimpleDB();
  try {
    for (const name of ["data-set", "data_set"]) {
      await sdb
        .newTable(name)
        .loadArray([{ vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
        .createVssIndex("vector")
        .run();
    }
    expect(
      await sdb.customQuery("SELECT table_name FROM duckdb_indexes() ORDER BY table_name", {
        returnData: true,
      }),
    ).toStrictEqual([{ table_name: "data-set" }, { table_name: "data_set" }]);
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
  expect(table.indexes).toMatchObject([{ kind: "vss", column: "embedding" }]);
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

  expect(table.indexes).toMatchObject([
    {
      kind: "vss",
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

test("a removed vector does not pass its index to a new column with the same name", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("vectors");
    await table
      .loadArray([{ id: 1, vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
      .createVssIndex("VECTOR", { M: 8 })
      .run();
    table.removeColumns("Vector").addColumn("vector", "FLOAT[2]", "[2, 3]");
    expect(table.indexes).toHaveLength(1);
    await table.run();
    expect(table.indexes).toStrictEqual([]);
    const indexes = () =>
      sdb.customQuery("SELECT index_name FROM duckdb_indexes() WHERE table_name = 'vectors'", {
        returnData: true,
      });
    expect(await indexes()).toStrictEqual([]);
    await table.createVssIndex("vector", { M: 16 }).run();
    expect(table.indexes).toMatchObject([{ column: "vector", options: { M: 16 } }]);
    expect(await indexes()).toStrictEqual([{ index_name: table.indexes[0].name }]);
  } finally {
    await sdb.close();
  }
});

test("a VSS definition follows simultaneous renames and retained columns", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("vectors");
    await table
      .loadArray([{ id: 1, vector: [1, 2], spare: 0 }], { columnTypes: { vector: "FLOAT[2]" } })
      .createVssIndex("VECTOR", { efSearch: 64 })
      .removeColumns("spare")
      .selectColumns(["id", "Vector"])
      .renameColumns({ vector: "id", id: "vector" })
      .renameColumns({ ID: "New vector" })
      .cleanColumnNames()
      .run();
    expect(table.indexes).toMatchObject([{ column: "newVector", options: { efSearch: 64 } }]);
    await table.selectColumns("vector").run();
    expect(table.indexes).toStrictEqual([]);
  } finally {
    await sdb.close();
  }
});

test("only successful operations update VSS definitions when a chain fails", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("vectors");
    await table
      .loadArray([{ id: 1, vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
      .createVssIndex("vector")
      .run();
    await expect(
      table.renameColumns({ vector: "vec" }).removeColumns(["vec", "missing"]).run(),
    ).rejects.toThrow();
    expect(table.indexes).toMatchObject([{ column: "vec" }]);
  } finally {
    await sdb.close();
  }
});

test("changing or replacing the indexed vector drops its definition", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("vectors");
    const load = () =>
      table
        .loadArray([{ id: 1, vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
        .createVssIndex("VECTOR");
    await load().convert({ vector: "string" }).run();
    expect(table.indexes).toStrictEqual([]);
    await load().summarize({ columns: "id", stats: "sum" }).run();
    expect(table.indexes).toStrictEqual([]);
    await load()
      .updateWithJS((rows) => rows.map(({ id }) => ({ id })))
      .run();
    expect(table.indexes).toStrictEqual([]);
    await load()
      .loadArray([{ id: 2, vector: [3, 4] }], { columnTypes: { vector: "FLOAT[2]" } })
      .run();
    expect(table.indexes).toStrictEqual([]);
  } finally {
    await sdb.close();
  }
});

test("removing a vector leaves the full-text index definition alone", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("articles");
    await table
      .loadArray([{ id: 1, title: "News", vector: [1, 2] }], {
        columnTypes: { vector: "FLOAT[2]" },
      })
      .createFtsIndex("id", "title")
      .createVssIndex("vector")
      .removeColumns("vector")
      .run();
    expect(table.indexes).toMatchObject([{ kind: "fts", idColumn: "id", textColumn: "title" }]);
  } finally {
    await sdb.close();
  }
});
