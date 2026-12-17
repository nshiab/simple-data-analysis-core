import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should return a column with the row number", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([
    { first: "Nael", last: "Shiab" },
    { first: "Graeme", last: "Bruce" },
  ]);
  table.addRowNumber("rowNumber");

  const data = await table.getData();

  expect(data).toStrictEqual([
    { first: "Nael", last: "Shiab", rowNumber: 0 },
    { first: "Graeme", last: "Bruce", rowNumber: 1 },
  ]);
  await sdb.close();
});

test("should return a column with the row number restarting for each category (starting at 0)", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([
    { first: "Nael", last: "Shiab", city: "Montreal" },
    { first: "Graeme", last: "Bruce", city: "Montreal" },
    { first: "John", last: "Doe", city: "Toronto" },
    { first: "Jane", last: "Doe", city: "Toronto" },
  ]);
  table.addRowNumber("rowNumber", { by: "city" });

  const data = await table.getData();

  expect(data).toStrictEqual([
    { first: "Nael", last: "Shiab", city: "Montreal", rowNumber: 0 },
    { first: "Graeme", last: "Bruce", city: "Montreal", rowNumber: 1 },
    { first: "John", last: "Doe", city: "Toronto", rowNumber: 0 },
    { first: "Jane", last: "Doe", city: "Toronto", rowNumber: 1 },
  ]);
  await sdb.close();
});

test("rejects an existing output column", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ id: 1 }]);
    await expect(table.addRowNumber("id").run()).rejects.toThrow(
      'addRowNumber() the column "id" already exists',
    );
  } finally {
    await sdb.close();
  }
});

test("keeps grouped row order even with a user rowid", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [
      { id: 1, rowid: 9, city: "A" },
      { id: 2, rowid: 1, city: "A" },
    ];
    const table = sdb.newTable().loadArray(rows);
    expect(await table.addRowNumber("seq", { by: "city" }).getData()).toStrictEqual(
      rows.map((row, seq) => ({ ...row, seq })),
    );
  } finally {
    await sdb.close();
  }
});

test("keeps input order when creating a grouped column named rowid", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [{ team: "A" }, { team: "A" }, { team: "B" }];
    const table = sdb.newTable().loadArray(rows);
    expect(await table.addRowNumber("RowID", { by: "team" }).getData()).toStrictEqual([
      { team: "A", RowID: 0 },
      { team: "A", RowID: 1 },
      { team: "B", RowID: 0 },
    ]);
  } finally {
    await sdb.close();
  }
});

test("rejects an absent grouping column named like the internal ordinal", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ rowid: 1 }, { rowid: 2 }]);
    await expect(table.addRowNumber("r", { by: "rowid_1" }).run()).rejects.toThrow("rowid_1");
  } finally {
    await sdb.close();
  }
});
