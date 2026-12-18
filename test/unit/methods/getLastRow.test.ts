import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should return the last row", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/data.json");
  const data = await table.getLastRow();
  expect(data).toStrictEqual({ key1: 4, key2: "quatre" });
  await sdb.close();
});

test("should return the last row found based on a condition", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/data.json");
  const data = await table.getLastRow({
    conditions: `key2 = 'trois'`,
  });
  expect(data).toStrictEqual({ key1: 3, key2: "trois" });
  await sdb.close();
});

test("should return null when no row matches the condition", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/data.json");
  const data = await table.getLastRow({
    conditions: `key2 = 'nope'`,
  });
  expect(data).toStrictEqual(null);
  await sdb.close();
});

test("getLastRow preserves user row numbers", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [
      { rowNumberForGetBottom: 9, rowNumberForGetLastRow: 8 },
      { rowNumberForGetBottom: 1, rowNumberForGetLastRow: 2 },
    ];
    const table = sdb.newTable().loadArray(rows);
    expect(await table.getLastRow()).toStrictEqual(rows[1]);
  } finally {
    await sdb.close();
  }
});
