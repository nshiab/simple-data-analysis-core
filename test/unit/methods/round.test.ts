import { test, expect } from "vite-plus/test";
import { version } from "@duckdb/node-api";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should round to the nearest integer", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);

  table.round(["key1"]);

  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 1 }, { key1: 3 }, { key1: 8 }, { key1: 10 }]);

  await sdb.close();
});

test("should round to a specific number of decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);
  table.round(["key1"], {
    decimals: 3,
  });
  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 1.044 }, { key1: 3.244 }, { key1: 8.1 }, { key1: 10 }]);

  await sdb.close();
});

test("should floor", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);
  table.round(["key1"], {
    method: "floor",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 1 }, { key1: 3 }, { key1: 8 }, { key1: 10 }]);

  await sdb.close();
});

test("should ceil", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);
  table.round(["key1"], {
    method: "ceiling",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 2 }, { key1: 4 }, { key1: 9 }, { key1: 10 }]);

  await sdb.close();
});

test("should round multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.round(["key1", "key2"], {
    decimals: 2,
  });
  const data = await table.getData();

  // DuckDB 2.0.1 accounts for the binary value being just below 2.945.
  expect(data).toStrictEqual([
    { key1: 1.04, key2: version().startsWith("v1.") ? 2.95 : 2.94 },
    { key1: 3.24, key2: 4.99 },
    { key1: 8.1, key2: 34.5 },
    { key1: 10, key2: 100 },
  ]);

  await sdb.close();
});

test("rounds exact decimal halves away from zero", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("midpoints");
    await sdb.customQuery(`CREATE TABLE midpoints AS SELECT
      2.945::DECIMAL(4,3) AS positive, -2.945::DECIMAL(4,3) AS negative`);
    expect(await table.round(["positive", "negative"], 2).getData()).toStrictEqual([
      { positive: "2.95", negative: "-2.95" },
    ]);
  } finally {
    await sdb.close();
  }
});

test("should round using the numeric shorthand", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);

  table.round("key1", 2);

  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 1.04 }, { key1: 3.24 }, { key1: 8.1 }, { key1: 10 }]);

  await sdb.close();
});

test("should round to 0 decimals using the numeric shorthand", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/dataManyDecimals.csv"]);
  table.selectColumns(["key1"]);

  table.round("key1", 0);

  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 1 }, { key1: 3 }, { key1: 8 }, { key1: 10 }]);

  await sdb.close();
});
