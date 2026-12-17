import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should repeat rows based on a specific column values", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { id: 1, count: 2, category: "A" },
    { id: 2, count: 3, category: "B" },
    { id: 3, count: 0, category: "C" },
    { id: 4, count: -1, category: "D" },
    { id: 5, count: null, category: "E" },
  ]);
  table.repeatRows("count");

  const data = await table.getData();

  expect(data).toStrictEqual([
    { id: 1, count: 2, category: "A" },
    { id: 1, count: 2, category: "A" },
    { id: 2, count: 3, category: "B" },
    { id: 2, count: 3, category: "B" },
    { id: 2, count: 3, category: "B" },
  ]);

  await sdb.close();
});

test("should repeat rows based on a specific column values and add an index column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { id: 1, count: 2, category: "A" },
    { id: 2, count: 3, category: "B" },
  ]);
  table.repeatRows("count", { index: "copyId" });

  const data = await table.getData();

  expect(data).toStrictEqual([
    { id: 1, count: 2, category: "A", copyId: 0 },
    { id: 1, count: 2, category: "A", copyId: 1 },
    { id: 2, count: 3, category: "B", copyId: 0 },
    { id: 2, count: 3, category: "B", copyId: 1 },
    { id: 2, count: 3, category: "B", copyId: 2 },
  ]);

  await sdb.close();
});

test("should throw when the index column name already exists, instead of silently renaming it", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ id: 1, count: 2, copyId: "already here" }]);

  await assertRejects(
    () => table.repeatRows("count", { index: "copyId" }).run(),
    Error,
    'the column "copyId" already exists',
  );

  await sdb.close();
});

test("keeps an existing _index when no public index is requested", async () => {
  const sdb = new SimpleDB();
  try {
    const row = { copies: 2, _index: 8, _INDEX_1: 7 };
    expect(await sdb.newTable().loadArray([row]).repeatRows("copies").getData()).toStrictEqual([
      row,
      row,
    ]);
  } finally {
    await sdb.close();
  }
});
