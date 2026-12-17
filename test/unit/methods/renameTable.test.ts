import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should rename a table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/cities.csv"]);
  await table.renameTable("canadianCities");

  const tables = await sdb.getTableNames();

  expect(tables).toStrictEqual(["canadianCities"]);
  await sdb.close();
});

test("rename rejects a case-insensitive collision with an unmaterialized table", async () => {
  const sdb = new SimpleDB();
  try {
    const reserved = sdb.newTable("reservedName");
    const source = sdb.newTable("renameSource").loadArray([{ value: 1 }]);
    await assertRejects(() => source.renameTable("RESERVEDNAME"), Error, "already exists");
    expect(source.name).toStrictEqual("renameSource");
    expect(sdb.getTables()).toStrictEqual([reserved, source]);
    expect(await source.getData()).toStrictEqual([{ value: 1 }]);
    expect(await sdb.getTableNames()).toStrictEqual([source.name]);
  } finally {
    await sdb.close();
  }
});

test("rename drops a queued FTS index and bm25 recreates it on demand", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable("articles")
      .loadArray([
        { id: 1, title: "tree" },
        { id: 2, title: "snow" },
      ])
      .createFtsIndex("id", "title", { stemmer: "none" });
    await table.renameTable("news");

    expect(table.indexes).toStrictEqual([]);
    expect(
      await sdb.customQuery(
        "SELECT schema_name FROM duckdb_schemas() WHERE schema_name IN ('fts_main_articles', 'fts_main_news')",
        { returnData: true },
      ),
    ).toStrictEqual([]);

    await table.renameColumns({ title: "body" }).run();
    const matches = table.bm25("tree", "id", "body", 1, { outputTable: "matches" });
    expect(await matches.getValues("id")).toStrictEqual([1]);
    expect(table.indexes).toStrictEqual([
      {
        kind: "fts",
        name: "fts_index_news",
        idColumn: "id",
        textColumn: "body",
        options: {},
      },
    ]);
    await table.removeColumns("body").run();
    expect(table.indexes).toStrictEqual([]);
  } finally {
    await sdb.close();
  }
});

test("a failed rename leaves the full-text index usable", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable("articles")
      .loadArray([{ id: 1, title: "tree" }])
      .createFtsIndex("id", "title", { stemmer: "none" });
    await table.run();
    await sdb.customQuery("CREATE INDEX articles_id ON articles(id)");
    await expect(table.renameTable("news")).rejects.toThrow(/depend/i);
    expect(table.name).toBe("articles");
    expect(table.indexes).toMatchObject([{ kind: "fts", options: { stemmer: "none" } }]);
    const matches = table.bm25("tree", "id", "title", 1, { outputTable: "matches" });
    expect(await matches.getValues("id")).toStrictEqual([1]);
  } finally {
    await sdb.close();
  }
});
