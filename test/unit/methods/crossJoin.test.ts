import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should return all pairs of rows", async () => {
  const sdb = new SimpleDB();
  const numbers = sdb.newTable("numbers");
  numbers.loadArray([{ key1: 1 }, { key1: 2 }, { key1: 3 }, { key1: 4 }]);
  const letters = sdb.newTable("letters");
  letters.loadArray([{ key2: "a" }, { key2: "b" }, { key2: "c" }, { key2: "d" }]);
  numbers.crossJoin(letters);
  const data = await numbers.getData();
  expect(data).toStrictEqual([
    { key1: 1, key2: "a" },
    { key1: 1, key2: "b" },
    { key1: 1, key2: "c" },
    { key1: 1, key2: "d" },
    { key1: 2, key2: "a" },
    { key1: 2, key2: "b" },
    { key1: 2, key2: "c" },
    { key1: 2, key2: "d" },
    { key1: 3, key2: "a" },
    { key1: 3, key2: "b" },
    { key1: 3, key2: "c" },
    { key1: 3, key2: "d" },
    { key1: 4, key2: "a" },
    { key1: 4, key2: "b" },
    { key1: 4, key2: "c" },
    { key1: 4, key2: "d" },
  ]);
  await sdb.close();
});

test("should return all pairs of rows in a new table", async () => {
  const sdb = new SimpleDB();
  const numbers = sdb.newTable("numbers");
  numbers.loadArray([{ key1: 1 }, { key1: 2 }, { key1: 3 }, { key1: 4 }]);
  const letters = sdb.newTable("letters");
  letters.loadArray([{ key2: "a" }, { key2: "b" }, { key2: "c" }, { key2: "d" }]);
  const joined = numbers.crossJoin(letters, {
    outputTable: true,
  });
  const data = await joined.getData();
  expect(data).toStrictEqual([
    { key1: 1, key2: "a" },
    { key1: 1, key2: "b" },
    { key1: 1, key2: "c" },
    { key1: 1, key2: "d" },
    { key1: 2, key2: "a" },
    { key1: 2, key2: "b" },
    { key1: 2, key2: "c" },
    { key1: 2, key2: "d" },
    { key1: 3, key2: "a" },
    { key1: 3, key2: "b" },
    { key1: 3, key2: "c" },
    { key1: 3, key2: "d" },
    { key1: 4, key2: "a" },
    { key1: 4, key2: "b" },
    { key1: 4, key2: "c" },
    { key1: 4, key2: "d" },
  ]);
  await sdb.close();
});

test("should return all pairs of rows in a new table with a specific name", async () => {
  const sdb = new SimpleDB();
  const numbers = sdb.newTable("numbers");
  numbers.loadArray([{ key1: 1 }, { key1: 2 }, { key1: 3 }, { key1: 4 }]);
  const letters = sdb.newTable("letters");
  letters.loadArray([{ key2: "a" }, { key2: "b" }, { key2: "c" }, { key2: "d" }]);
  const joined = numbers.crossJoin(letters, {
    outputTable: "joined",
  });
  const data = await joined.getData();
  expect(data).toStrictEqual([
    { key1: 1, key2: "a" },
    { key1: 1, key2: "b" },
    { key1: 1, key2: "c" },
    { key1: 1, key2: "d" },
    { key1: 2, key2: "a" },
    { key1: 2, key2: "b" },
    { key1: 2, key2: "c" },
    { key1: 2, key2: "d" },
    { key1: 3, key2: "a" },
    { key1: 3, key2: "b" },
    { key1: 3, key2: "c" },
    { key1: 3, key2: "d" },
    { key1: 4, key2: "a" },
    { key1: 4, key2: "b" },
    { key1: 4, key2: "c" },
    { key1: 4, key2: "d" },
  ]);
  await sdb.close();
});

test("crossJoin() rejects names that differ only by ASCII case", async () => {
  const sdb = new SimpleDB();
  const left = sdb.newTable().loadArray([{ id: 1 }]);
  const right = sdb.newTable().loadArray([{ ID: 2 }]);
  await expect(left.crossJoin(right).run()).rejects.toThrow(
    'crossJoin() the column "ID" already exists',
  );
  await sdb.close();
});
