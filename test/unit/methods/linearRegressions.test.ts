import { test, expect } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should explain when only one numeric column is available", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([{ value: 1, category: "A" }]);

  const error = await assertRejects(() => table.linearRegressions().run());
  assert(error instanceof Error);
  expect(error.message).toStrictEqual(
    `linearRegressions() requires at least 2 numeric columns in table "data", but found 1: "value". Convert at least 1 more column to a numeric type first.`,
  );

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for all permutations of numeric columns and overwrite the current table with the results", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  table.linearRegressions({ decimals: 10 });
  table.sort({ r2: "desc", x: "asc" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      x: "key3",
      y: "key4",
      slope: -0.5817374127,
      yIntercept: 9.0772682875,
      r2: 0.511428109,
    },
    {
      x: "key4",
      y: "key3",
      slope: -0.8791391061,
      yIntercept: 11.6144357542,
      r2: 0.511428109,
    },
    {
      x: "key2",
      y: "key3",
      slope: 0.172008042,
      yIntercept: 5.8904526224,
      r2: 0.1251237909,
    },
    {
      x: "key3",
      y: "key2",
      slope: 0.7274298892,
      yIntercept: 3.5889945836,
      r2: 0.1251237909,
    },
    {
      x: "key2",
      y: "key4",
      slope: -0.0979020979,
      yIntercept: 5.6311188811,
      r2: 0.0612571786,
    },
    {
      x: "key4",
      y: "key2",
      slope: -0.625698324,
      yIntercept: 11.9720670391,
      r2: 0.0612571786,
    },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for all permutations of numeric columns and overwrite the current table with the results, with 2 decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  table.linearRegressions({ decimals: 2 });
  table.sort({ r2: "desc", x: "asc" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { x: "key3", y: "key4", slope: -0.58, yIntercept: 9.08, r2: 0.51 },
    { x: "key4", y: "key3", slope: -0.88, yIntercept: 11.61, r2: 0.51 },
    { x: "key2", y: "key3", slope: 0.17, yIntercept: 5.89, r2: 0.13 },
    { x: "key3", y: "key2", slope: 0.73, yIntercept: 3.59, r2: 0.13 },
    { x: "key2", y: "key4", slope: -0.1, yIntercept: 5.63, r2: 0.06 },
    { x: "key4", y: "key2", slope: -0.63, yIntercept: 11.97, r2: 0.06 },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for all permutations of numeric columns and push the results to a new table, with 2 decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  const regre = table.linearRegressions({
    decimals: 2,
    outputTable: true,
  });
  regre.sort({ r2: "desc", x: "asc" });
  const data = await regre.getData();

  expect(data).toStrictEqual([
    { x: "key3", y: "key4", slope: -0.58, yIntercept: 9.08, r2: 0.51 },
    { x: "key4", y: "key3", slope: -0.88, yIntercept: 11.61, r2: 0.51 },
    { x: "key2", y: "key3", slope: 0.17, yIntercept: 5.89, r2: 0.13 },
    { x: "key3", y: "key2", slope: 0.73, yIntercept: 3.59, r2: 0.13 },
    { x: "key2", y: "key4", slope: -0.1, yIntercept: 5.63, r2: 0.06 },
    { x: "key4", y: "key2", slope: -0.63, yIntercept: 11.97, r2: 0.06 },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for all permutations of numeric columns and push the results to a new table with a specific name, with 2 decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  const regre = table.linearRegressions({
    decimals: 2,
    outputTable: "regr",
  });
  regre.sort({ r2: "desc", x: "asc" });
  const data = await regre.getData();

  expect(data).toStrictEqual([
    { x: "key3", y: "key4", slope: -0.58, yIntercept: 9.08, r2: 0.51 },
    { x: "key4", y: "key3", slope: -0.88, yIntercept: 11.61, r2: 0.51 },
    { x: "key2", y: "key3", slope: 0.17, yIntercept: 5.89, r2: 0.13 },
    { x: "key3", y: "key2", slope: 0.73, yIntercept: 3.59, r2: 0.13 },
    { x: "key2", y: "key4", slope: -0.1, yIntercept: 5.63, r2: 0.06 },
    { x: "key4", y: "key2", slope: -0.63, yIntercept: 11.97, r2: 0.06 },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for specific columns with a specific category", async () => {
  const sdb = new SimpleDB();
  const temp = sdb.newTable();
  temp.loadData("./test/data/files/dailyTemperatures.csv");
  temp.addColumn("decade", "integer", "FLOOR(YEAR(time)/10)*10");
  temp.summarize({
    columns: "t",
    by: ["decade", "id"],
    stats: "mean",
  });
  temp.linearRegressions({
    x: "decade",
    y: "mean",
    by: "id",
    decimals: 2,
  });

  temp.sort({ r2: "desc" });
  const data = await temp.getData();

  expect(data).toStrictEqual([
    {
      id: 6158355,
      x: "decade",
      y: "mean",
      slope: 0.02,
      yIntercept: -29.85,
      r2: 0.92,
    },
    {
      id: 1108380,
      x: "decade",
      y: "mean",
      slope: 0.02,
      yIntercept: -24.53,
      r2: 0.9,
    },
    {
      id: 7024745,
      x: "decade",
      y: "mean",
      slope: 0.02,
      yIntercept: -30.57,
      r2: 0.83,
    },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for all combination of a column x and other numeric columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  table.linearRegressions({
    x: "key2",
    decimals: 2,
  });
  table.sort({ r2: "desc" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { x: "key2", y: "key3", slope: 0.17, yIntercept: 5.89, r2: 0.13 },
    { x: "key2", y: "key4", slope: -0.1, yIntercept: 5.63, r2: 0.06 },
  ]);

  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for two specific columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  table.linearRegressions({
    x: "key2",
    y: "key3",
    decimals: 2,
  });
  const data = await table.getData();
  expect(data).toStrictEqual([{ x: "key2", y: "key3", slope: 0.17, yIntercept: 5.89, r2: 0.13 }]);

  await sdb.close();
});

test("should bind result labels containing apostrophes", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { "x's": 1, y: 3 },
    { "x's": 2, y: 5 },
  ]);
  table.linearRegressions({ x: "x's", y: "y" });

  expect(await table.getData()).toStrictEqual([
    {
      x: "x's",
      y: "y",
      slope: 2,
      yIntercept: 1,
      r2: 1,
    },
  ]);
  await sdb.close();
});

test("should return the slope, yIntercept and coefficient of determination for two specific columns, with a specific number of decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataCorrelations.json");
  table.linearRegressions({
    x: "key2",
    y: "key3",
    decimals: 5,
  });
  const data = await table.getData();
  expect(data).toStrictEqual([
    {
      x: "key2",
      y: "key3",
      slope: 0.17201,
      yIntercept: 5.89045,
      r2: 0.12512,
    },
  ]);

  await sdb.close();
});

test.each([true, false])(
  "rejects conflicting grouping names before looking for numeric pairs (outputTable: %s)",
  async (outputTable) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable().loadArray([{ YINTERCEPT: "A" }]);
      await expect(
        table.linearRegressions({ by: "YINTERCEPT", outputTable }).run(),
      ).rejects.toThrow(
        'linearRegressions() output columns "YINTERCEPT" and "yIntercept" refer to the same column',
      );
    } finally {
      await sdb.close();
    }
  },
);
