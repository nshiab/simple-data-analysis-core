import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should change the name of one column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/data.json"]);

  table.renameColumns({
    key1: "A",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { A: 1, key2: "un" },
    { A: 2, key2: "deux" },
    { A: 3, key2: "trois" },
    { A: 4, key2: "quatre" },
  ]);

  await sdb.close();
});

test("should change the name of multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/data.json"]);

  table.renameColumns({
    key1: "A",
    key2: "B",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { A: 1, B: "un" },
    { A: 2, B: "deux" },
    { A: 3, B: "trois" },
    { A: 4, B: "quatre" },
  ]);

  await sdb.close();
});

test("should throw when a source column does not exist", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/data.json"]);

  table.renameColumns({ nope: "A" });

  await assertRejects(() => table.getData());

  await sdb.close();
});

test("should throw when only some source columns exist", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/data.json"]);

  table.renameColumns({ key1: "A", nope: "B" });

  await assertRejects(() => table.getData());

  await sdb.close();
});

test("should skip the existence check when strict is false", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/data.json"]);

  // "nope" does not exist; with the check off, the rename is silently ignored
  // by DuckDB and the real column is still renamed.
  table.renameColumns({ key1: "A", nope: "B" }, { strict: false });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { A: 1, key2: "un" },
    { A: 2, key2: "deux" },
    { A: 3, key2: "trois" },
    { A: 4, key2: "quatre" },
  ]);

  await sdb.close();
});

test("should change the name of a column with $ in its name", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ "$ value": 10 }, { "$ value": 20 }]);

  table.renameColumns({
    "$ value": "value",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([{ value: 10 }, { value: 20 }]);

  await sdb.close();
});

test.each([true, false])("rejects rename collisions even with strict: %s", async (strict) => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ a: 1, b: 2 }]);
    await expect(table.renameColumns({ a: "B" }, { strict }).run()).rejects.toThrow(
      'renameColumns() the column "B" already exists',
    );
  } finally {
    await sdb.close();
  }
});

test("rejects duplicate targets after an earlier rename", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ a: 1, b: 2 }])
      .renameColumns({ a: "first" });
    await expect(table.renameColumns({ first: "total", b: "TOTAL" }).run()).rejects.toThrow(
      'renameColumns() the column "TOTAL" already exists',
    );
  } finally {
    await sdb.close();
  }
});

test("validates only names that coexist after simultaneous renames", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ a: 1, b: 2, id: 3 }]);
    expect(
      await table
        .renameColumns({ a: "b", b: "a", id: "ID", absent: "b" }, { strict: false })
        .getData(),
    ).toEqual([{ a: 2, b: 1, ID: 3 }]);
  } finally {
    await sdb.close();
  }
});

test("rejects two renames of the same source even when casing differs", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ id: 1 }]);
    await expect(table.renameColumns({ id: "a", ID: "b" }).run()).rejects.toThrow(
      'renameColumns() the column "ID" already exists',
    );
  } finally {
    await sdb.close();
  }
});

test.each(["constructor", "__proto__"])(
  "rejects a missing inherited source name %s",
  async (name) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable().loadArray([{ id: 1 }]);
      await expect(table.renameColumns({ [name]: "newId" }).run()).rejects.toThrow(
        `the column "${name}" does not exist`,
      );
    } finally {
      await sdb.close();
    }
  },
);
