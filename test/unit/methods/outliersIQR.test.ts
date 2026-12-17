import { test, expect } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should fuse with neighboring builder methods", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("fusedOutliers");
  const queries: string[] = [];
  const original = table.runQuery;
  table.runQuery = (query, connection, returnData, options) => {
    queries.push(query);
    return original(query, connection, returnData, options);
  };

  const data = await table
    .loadArray([{ age: 10 }, { age: 11 }, { age: 12 }, { age: 100 }])
    .filter("age >= 10")
    .outliersIQR("age", "isOutlier")
    .sort({ age: "asc" })
    .getData();

  expect(data).toStrictEqual([
    { age: 10, isOutlier: false },
    { age: 11, isOutlier: false },
    { age: 12, isOutlier: false },
    { age: 100, isOutlier: true },
  ]);
  const creates = queries.filter((query) =>
    query.includes('CREATE OR REPLACE TABLE "fusedOutliers"'),
  );
  expect(creates.length).toStrictEqual(1);
  assert(creates[0].includes('"s3"'));

  await sdb.close();
});

test("should choose the IQR quantile method from each group's row count", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  const data = await table
    .loadArray([
      { group: "even", value: 0 },
      { group: "even", value: 10 },
      { group: "even", value: 20 },
      { group: "even", value: 51 },
      { group: "odd", value: 1 },
      { group: "odd", value: 2 },
      { group: "odd", value: 3 },
    ])
    .outliersIQR("value", "isOutlier", { by: "group" })
    .sort({ group: "asc", value: "asc" })
    .getData();

  expect(data).toStrictEqual([
    { group: "even", value: 0, isOutlier: false },
    { group: "even", value: 10, isOutlier: false },
    { group: "even", value: 20, isOutlier: false },
    { group: "even", value: 51, isOutlier: true },
    { group: "odd", value: 1, isOutlier: false },
    { group: "odd", value: 2, isOutlier: false },
    { group: "odd", value: 3, isOutlier: false },
  ]);

  await sdb.close();
});

test("should ignore nulls when choosing each group's IQR quantile method", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();

  const data = await table
    .loadArray([
      { group: "even", value: 0 },
      { group: "even", value: 10 },
      { group: "even", value: 20 },
      { group: "even", value: 51 },
      { group: "even", value: null },
    ])
    .outliersIQR("value", "isOutlier", { by: "group" })
    .sort({ value: "asc" })
    .getData();

  expect(data).toStrictEqual([
    { group: "even", value: 0, isOutlier: false },
    { group: "even", value: 10, isOutlier: false },
    { group: "even", value: 20, isOutlier: false },
    { group: "even", value: 51, isOutlier: true },
    { group: "even", value: null, isOutlier: false },
  ]);

  await sdb.close();
});

test("should add an outliers column based on the IQR method with an even number of rows", async () => {
  const sdb = new SimpleDB();
  // comparing against https://dataschool.com/how-to-teach-people-sql/how-to-find-outliers-with-sql/

  const table = sdb.newTable();
  table.loadArray([
    { name: "Chloe", age: 33 },
    { name: "Philip", age: 33 },
    { name: "Sonny", age: 57 },
    { name: "Frazer", age: 64 },
    { name: "Sarah", age: 64 },
    { name: "Frankie", age: 65 },
    { name: "Morgan", age: 33 },
    { name: "Jeremy", age: 34 },
    { name: "Claudia", age: 35 },
    { name: "Evangeline", age: 21 },
    { name: "Amelia", age: 29 },
    { name: "Marie", age: 30 },
    { name: "Kiara", age: 31 },
    { name: "Isobel", age: 31 },
    { name: "Genevieve", age: 32 },
    { name: "Jane", age: 32 },
  ]);

  table.outliersIQR("age", "ageOutliers");
  table.sort({
    ageOutliers: "desc",
    age: "asc",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { name: "Evangeline", age: 21, ageOutliers: true },
    { name: "Sonny", age: 57, ageOutliers: true },
    { name: "Frazer", age: 64, ageOutliers: true },
    { name: "Sarah", age: 64, ageOutliers: true },
    { name: "Frankie", age: 65, ageOutliers: true },
    { name: "Amelia", age: 29, ageOutliers: false },
    { name: "Marie", age: 30, ageOutliers: false },
    { name: "Kiara", age: 31, ageOutliers: false },
    { name: "Isobel", age: 31, ageOutliers: false },
    { name: "Genevieve", age: 32, ageOutliers: false },
    { name: "Jane", age: 32, ageOutliers: false },
    { name: "Chloe", age: 33, ageOutliers: false },
    { name: "Philip", age: 33, ageOutliers: false },
    { name: "Morgan", age: 33, ageOutliers: false },
    { name: "Jeremy", age: 34, ageOutliers: false },
    { name: "Claudia", age: 35, ageOutliers: false },
  ]);

  await sdb.close();
});

test("should add an outliers column based on the IQR method with an odd number of rows", async () => {
  const sdb = new SimpleDB();
  // comparing against https://dataschool.com/how-to-teach-people-sql/how-to-find-outliers-with-sql/

  const table = sdb.newTable();
  table.loadArray([
    { name: "Chloe", age: 33 },
    { name: "Philip", age: 33 },
    { name: "Sonny", age: 57 },
    { name: "Frazer", age: 64 },
    { name: "Sarah", age: 64 },
    { name: "Frankie", age: 65 },
    { name: "Morgan", age: 33 },
    { name: "Helen", age: 20 },
    { name: "Jeremy", age: 34 },
    { name: "Claudia", age: 35 },
    { name: "Evangeline", age: 21 },
    { name: "Amelia", age: 29 },
    { name: "Marie", age: 30 },
    { name: "Kiara", age: 31 },
    { name: "Isobel", age: 31 },
    { name: "Genevieve", age: 32 },
    { name: "Jane", age: 32 },
  ]);
  table.outliersIQR("age", "ageOutliers");

  table.sort({
    ageOutliers: "desc",
    age: "asc",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { name: "Helen", age: 20, ageOutliers: true },
    { name: "Evangeline", age: 21, ageOutliers: true },
    { name: "Sonny", age: 57, ageOutliers: true },
    { name: "Frazer", age: 64, ageOutliers: true },
    { name: "Sarah", age: 64, ageOutliers: true },
    { name: "Frankie", age: 65, ageOutliers: true },
    { name: "Amelia", age: 29, ageOutliers: false },
    { name: "Marie", age: 30, ageOutliers: false },
    { name: "Kiara", age: 31, ageOutliers: false },
    { name: "Isobel", age: 31, ageOutliers: false },
    { name: "Genevieve", age: 32, ageOutliers: false },
    { name: "Jane", age: 32, ageOutliers: false },
    { name: "Chloe", age: 33, ageOutliers: false },
    { name: "Philip", age: 33, ageOutliers: false },
    { name: "Morgan", age: 33, ageOutliers: false },
    { name: "Jeremy", age: 34, ageOutliers: false },
    { name: "Claudia", age: 35, ageOutliers: false },
  ]);

  await sdb.close();
});

test("should add an outliers column based on the IQR method with an even number of rows and with a category", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { name: "Chloe", age: 33, gender: "Woman" },
    { name: "Philip", age: 125, gender: "Man" },
    { name: "Sonny", age: 57, gender: "Man" },
    { name: "Frazer", age: 64, gender: "Man" },
    { name: "Sarah", age: 64, gender: "Woman" },
    { name: "Frankie", age: 65, gender: "Woman" },
    { name: "Morgan", age: 33, gender: "Woman" },
    { name: "Helen", age: 20, gender: "Woman" },
    { name: "Jeremy", age: 34, gender: "Man" },
    { name: "Claudia", age: 35, gender: "Woman" },
    { name: "Evangeline", age: 21, gender: "Woman" },
    { name: "Amelia", age: 29, gender: "Woman" },
    { name: "Marie", age: 30, gender: "Woman" },
    { name: "Kiara", age: 31, gender: "Woman" },
    { name: "Isobel", age: 31, gender: "Woman" },
    { name: "Genevieve", age: 3, gender: "Woman" },
    { name: "Jane", age: 32, gender: "Woman" },
  ]);
  table.outliersIQR("age", "ageOutliers", {
    by: "gender",
  });
  table.sort({
    gender: "asc",
    ageOutliers: "desc",
    age: "asc",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { name: "Philip", age: 125, gender: "Man", ageOutliers: true },
    { name: "Jeremy", age: 34, gender: "Man", ageOutliers: false },
    { name: "Sonny", age: 57, gender: "Man", ageOutliers: false },
    { name: "Frazer", age: 64, gender: "Man", ageOutliers: false },
    { name: "Genevieve", age: 3, gender: "Woman", ageOutliers: true },
    { name: "Helen", age: 20, gender: "Woman", ageOutliers: true },
    { name: "Evangeline", age: 21, gender: "Woman", ageOutliers: true },
    { name: "Sarah", age: 64, gender: "Woman", ageOutliers: true },
    { name: "Frankie", age: 65, gender: "Woman", ageOutliers: true },
    { name: "Amelia", age: 29, gender: "Woman", ageOutliers: false },
    { name: "Marie", age: 30, gender: "Woman", ageOutliers: false },
    { name: "Kiara", age: 31, gender: "Woman", ageOutliers: false },
    { name: "Isobel", age: 31, gender: "Woman", ageOutliers: false },
    { name: "Jane", age: 32, gender: "Woman", ageOutliers: false },
    { name: "Chloe", age: 33, gender: "Woman", ageOutliers: false },
    { name: "Morgan", age: 33, gender: "Woman", ageOutliers: false },
    { name: "Claudia", age: 35, gender: "Woman", ageOutliers: false },
  ]);

  await sdb.close();
});

test("keeps both quartile aliases separate from user data", async () => {
  const sdb = new SimpleDB();
  try {
    const row = { id: 7, _sda_q1: 99999, _SDA_Q3: -1 };
    const table = sdb.newTable().loadArray([row]);
    expect(await table.outliersIQR("id", "flag").getData()).toStrictEqual([
      { ...row, flag: false },
    ]);
    await expect(table.outliersIQR("id", "FLAG").run()).rejects.toThrow(
      'outliersIQR() the column "FLAG" already exists',
    );
  } finally {
    await sdb.close();
  }
});
