import { test, expect } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should successfully create an FTS index", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create FTS index
  const result = await table.createFtsIndex("Dish", "Recipe").run();

  // Should return the table for chaining
  expect(result).toStrictEqual(table);

  expect(table.indexes).toStrictEqual([
    {
      kind: "fts",
      name: "fts_index_table1",
      idColumn: "Dish",
      textColumn: "Recipe",
      options: {},
    },
  ]);

  // Should be able to use bm25 after creating index
  table.bm25("italian food", "Dish", "Recipe", 5);
  const dishes = await table.getValues("Dish");
  expect(dishes.sort((a, b) => String(a).localeCompare(String(b)))).toStrictEqual([
    "Carbonara",
    "Escarole Soup",
    "Pizza",
    "Risotto",
    "Tiramisu",
  ]);
});

test("should successfully create an FTS index with a specific stemmer", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create FTS index with French stemmer
  await table
    .createFtsIndex("Dish", "Recipe", {
      stemmer: "french",
    })
    .run();

  expect(table.indexes).toStrictEqual([
    {
      kind: "fts",
      name: "fts_index_table1",
      idColumn: "Dish",
      textColumn: "Recipe",
      options: { stemmer: "french" },
    },
  ]);

  // Should work with bm25
  table.bm25("french food", "Dish", "Recipe", 5, {
    stemmer: "french",
  });
  const dishes = await table.getValues("Dish");
  expect(dishes.length).toStrictEqual(5);
});

test("should not recreate index if already exists", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create FTS index
  await table
    .createFtsIndex("Dish", "Recipe", {
      verbose: true,
    })
    .run();

  const indexCountBefore = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;

  // Try to create the same index again
  await table
    .createFtsIndex("Dish", "Recipe", {
      verbose: true,
    })
    .run();

  const indexCountAfter = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;

  // Should have the same number of indexes (no duplicate)
  expect(indexCountBefore).toStrictEqual(indexCountAfter);
  expect(indexCountBefore).toStrictEqual(1);
});

test("should recreate index when overwrite is true", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create initial FTS index
  await table
    .createFtsIndex("Dish", "Recipe", {
      stemmer: "porter",
    })
    .run();

  // Index should exist
  const indexCountBefore = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;
  expect(indexCountBefore).toStrictEqual(1);

  // Recreate index with overwrite=true
  await table
    .createFtsIndex("Dish", "Recipe", {
      stemmer: "english",
      overwrite: true,
    })
    .run();

  // Index should still exist (only one)
  const indexCountAfter = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;
  expect(indexCountAfter).toStrictEqual(1);
  expect(table.indexes[0].options).toStrictEqual({ stemmer: "english" });

  // Should work with bm25
  table.bm25("italian food", "Dish", "Recipe", 5);
  const dishes = await table.getValues("Dish");
  expect(dishes.length).toStrictEqual(5);
});

test("should create index when overwrite is true and no index exists", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create index with overwrite=true even though no index exists
  await table
    .createFtsIndex("Dish", "Recipe", {
      overwrite: true,
    })
    .run();

  // Index should be created
  assert(table.indexes.find((idx) => idx.name.includes("fts_index")) != null);

  // Should work with bm25
  table.bm25("italian food", "Dish", "Recipe", 5);
  const dishes = await table.getValues("Dish");
  expect(dishes.sort((a, b) => String(a).localeCompare(String(b)))).toStrictEqual([
    "Carbonara",
    "Escarole Soup",
    "Pizza",
    "Risotto",
    "Tiramisu",
  ]);
});

test("should recreate index with verbose logging when overwrite is true", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create initial index
  await table
    .createFtsIndex("Dish", "Recipe", {
      verbose: true,
    })
    .run();

  const indexCountBefore = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;

  // Recreate with overwrite
  await table
    .createFtsIndex("Dish", "Recipe", {
      overwrite: true,
      verbose: true,
    })
    .run();

  const indexCountAfter = table.indexes.filter((idx) => idx.name.includes("fts_index")).length;

  // Should still have exactly one index
  expect(indexCountBefore).toStrictEqual(1);
  expect(indexCountAfter).toStrictEqual(1);

  // Should work with bm25
  table.bm25("italian food", "Dish", "Recipe", 5);
  const dishes = await table.getValues("Dish");
  expect(dishes.length).toStrictEqual(5);
});

test("should successfully create an FTS index with custom parameters", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/recipes.parquet");
  table.removeDuplicates({ on: "Dish" });

  // Create FTS index with multiple new parameters
  await table
    .createFtsIndex("Dish", "Recipe", {
      stemmer: "none",
      lower: false,
      stripAccents: false,
      verbose: true,
    })
    .run();

  expect(table.indexes).toStrictEqual([
    {
      kind: "fts",
      name: "fts_index_table1",
      idColumn: "Dish",
      textColumn: "Recipe",
      options: {
        stemmer: "none",
        lower: false,
        stripAccents: false,
      },
    },
  ]);

  // Verifying the search still works with these parameters
  table.bm25("italian food", "Dish", "Recipe", 5, {
    stemmer: "none",
    lower: false,
    stripAccents: false,
  });
  const dishes = await table.getValues("Dish");
  expect(dishes.length).toStrictEqual(5);
});

test("renaming FTS columns preserves the index and its searchable field", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("articles");
    await table
      .loadArray([
        { id: 1, title: "zebra" },
        { id: 2, title: "tree" },
      ])
      .createFtsIndex("ID", "TITLE", { stemmer: "none" })
      .renameColumns({ id: "record", Title: "New headline" })
      .cleanColumnNames()
      .selectColumns(["RECORD", "newHeadline"])
      .run();
    expect(table.indexes).toMatchObject([
      { kind: "fts", idColumn: "record", textColumn: "newHeadline", options: { stemmer: "none" } },
    ]);
    expect(
      await sdb.customQuery(
        "SELECT record FROM articles WHERE fts_main_articles.match_bm25(record, 'zebra', fields := 'newHeadline') IS NOT NULL",
        { returnData: true },
      ),
    ).toStrictEqual([{ record: 1 }]);
  } finally {
    await sdb.close();
  }
});

for (const column of ["id", "title"]) {
  test(`replacing FTS column ${column} discards the old index before the next search`, async () => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable("articles");
      await table
        .loadArray([
          { id: 1, title: "zebra" },
          { id: 2, title: "tree" },
        ])
        .createFtsIndex("id", "title")
        .removeColumns(column.toUpperCase())
        .addColumn(
          column,
          column === "id" ? "integer" : "string",
          column === "id" ? "if(title = 'zebra', 3, 4)" : "if(id = 1, 'train', 'plane')",
        )
        .run();
      expect(table.indexes).toStrictEqual([]);
      expect(
        await sdb.customQuery(
          "SELECT schema_name FROM duckdb_schemas() WHERE schema_name = 'fts_main_articles'",
          { returnData: true },
        ),
      ).toStrictEqual([]);
      const result = table.bm25(column === "id" ? "zebra" : "train", "id", "title", 1);
      expect(await result.getValues("id")).toStrictEqual([column === "id" ? 3 : 1]);
    } finally {
      await sdb.close();
    }
  });
}

test("reloading the same columns clears FTS before indexing the new documents", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("articles");
    await table
      .loadArray([{ id: 1, title: "zebra" }])
      .createFtsIndex("id", "title")
      .loadArray([{ id: 1, title: "tree" }])
      .run();
    expect(table.indexes).toStrictEqual([]);
    expect(await table.bm25("tree", "id", "title", 1).getValues("id")).toStrictEqual([1]);
  } finally {
    await sdb.close();
  }
});

test("createFtsIndex rejects the text wildcard before queueing work", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("articles");
    expect(() => table.createFtsIndex("id", "*")).toThrow(
      'createFtsIndex() requires one text column. The "*" wildcard is not supported.',
    );
    expect(table.pendingOps).toHaveLength(0);
  } finally {
    await sdb.close();
  }
});
