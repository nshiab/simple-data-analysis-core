import { test, expect, vi } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("add rows in an empty table", async () => {
  const sdb = new SimpleDB();

  const table = sdb.newTable("data");

  table.insertRows([
    { key1: 5, key2: "cinq" },
    { key1: 6, key2: "six" },
  ]);

  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 5, key2: "cinq" },
    { key1: 6, key2: "six" },
  ]);

  await sdb.close();
});

test("add rows in a table", async () => {
  const sdb = new SimpleDB();

  const table = sdb.newTable("data");
  table.loadData("test/data/files/data.json");

  table.insertRows([
    { key1: 5, key2: "cinq" },
    { key1: 6, key2: "six" },
  ]);

  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1, key2: "un" },
    { key1: 2, key2: "deux" },
    { key1: 3, key2: "trois" },
    { key1: 4, key2: "quatre" },
    { key1: 5, key2: "cinq" },
    { key1: 6, key2: "six" },
  ]);

  await sdb.close();
});

test("insertRows binds data values separately from generated SQL", async () => {
  const sdb = new SimpleDB({ logSQL: true });
  const table = sdb.newTable('bound "rows"');
  table.loadArray([
    {
      text: "base",
      nullable: "value",
      date: new Date("2020-01-01T00:00:00.000Z"),
      flag: true,
      number: 0,
    },
  ]);
  await table.run();

  const logs: unknown[][] = [];
  const originalLog = console.log;
  console.log = (...args: unknown[]) => logs.push(args);
  try {
    table.insertRows([
      {
        text: "O'Brien",
        nullable: null,
        date: new Date("2024-02-03T04:05:06.000Z"),
        flag: false,
        number: 42.5,
      },
    ]);
    await table.run();
  } finally {
    console.log = originalLog;
  }

  assert(
    logs.some(
      ([message]) =>
        typeof message === "string" &&
        message.includes('INSERT INTO "bound ""rows"""') &&
        message.includes("VALUES\n(?, ?, ?, ?, ?)"),
    ),
  );
  assert(logs.some(([message]) => message === "Bound values:"));
  expect(await table.getData()).toStrictEqual([
    {
      text: "base",
      nullable: "value",
      date: new Date("2020-01-01T00:00:00.000Z"),
      flag: true,
      number: 0,
    },
    {
      text: "O'Brien",
      nullable: null,
      date: new Date("2024-02-03T04:05:06.000Z"),
      flag: false,
      number: 42.5,
    },
  ]);

  await sdb.close();
});

test("insertRows stages bulk rows with the original inputs, assignment casts, and defaults", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery(`
      CREATE TABLE "bulk rows" (
        id INTEGER,
        "rounded value" INTEGER,
        source VARCHAR DEFAULT 'insert'
      );
    `);
    const appender = vi.spyOn(sdb.connection, "createAppender");
    const table = sdb.newTable("bulk rows");
    const rows = Array.from({ length: 2050 }, (_, id) => ({
      "rounded value": id + 0.75,
      id,
    }));
    table.insertRows(rows);
    rows[0].id = -1;

    expect(await table.getData()).toStrictEqual(
      Array.from({ length: 2050 }, (_, id) => ({
        id,
        "rounded value": id + 1,
        source: "insert",
      })),
    );
    expect(appender).toHaveBeenCalledTimes(1);
    expect((await sdb.getTableNames()).some((name) => name.startsWith("__sda_insert_"))).toBe(
      false,
    );
  } finally {
    await sdb.close();
  }
});

test("insertRows stages mixed numbers for DOUBLE columns and snapshots nulls and values", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery(
      'CREATE TABLE mixed (id INTEGER, "odd ""name" DOUBLE, other DOUBLE, missing DATE DEFAULT today())',
    );
    const appender = vi.spyOn(sdb.connection, "createAppender");
    const table = sdb.newTable("mixed");
    const rows = Array.from({ length: 256 }, (_, id) => ({
      other: id % 2 ? id : id + 0.5,
      'odd "name': id === 0 ? -0 : id === 1 ? null : id + 0.25,
      id,
      missing: null as Date | null,
    }));
    table.insertRows(rows);
    rows[0].other = -99;
    rows[1].missing = new Date();

    expect(await table.getData()).toStrictEqual(
      Array.from({ length: 256 }, (_, id) => ({
        id,
        'odd "name': id === 0 ? 0 : id === 1 ? null : id + 0.25,
        other: id % 2 ? id : id + 0.5,
        missing: null,
      })),
    );
    expect(appender).toHaveBeenCalledTimes(1);
  } finally {
    await sdb.close();
  }
});

test("insertRows keeps integer precision in mixed DECIMAL batches", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE amounts (amount DECIMAL(38,22))");
    const appender = vi.spyOn(sdb.connection, "createAppender");
    const table = sdb.newTable("amounts");
    await table
      .insertRows(Array.from({ length: 256 }, (_, i) => ({ amount: i === 0 ? 2147483647 : 0.5 })))
      .run();

    expect(
      await sdb.customQuery("SELECT max(amount)::VARCHAR AS amount FROM amounts", {
        returnData: true,
      }),
    ).toStrictEqual([{ amount: "2147483647.0000000000000000000000" }]);
    expect(appender).not.toHaveBeenCalled();
  } finally {
    await sdb.close();
  }
});

test("insertRows reports conversion errors for mixed numeric batches", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE limited (value TINYINT)");
    const table = sdb.newTable("limited");
    table.insertRows(Array.from({ length: 256 }, (_, i) => ({ value: i === 0 ? 128 : 0.5 })));
    await expect(table.run()).rejects.toThrow(/out of range/i);
  } finally {
    await sdb.close();
  }
});

test("insertRows logs bound values for mixed numeric bulk inserts", async () => {
  const sdb = new SimpleDB({ logSQL: true });
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    await sdb.customQuery("CREATE TABLE logged (value DOUBLE)");
    const rows = Array.from({ length: 256 }, (_, i) => ({ value: i === 0 ? 0 : i + 0.5 }));
    await sdb.newTable("logged").insertRows(rows).run();

    expect(log).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO "logged" ("value") VALUES\n(?)'),
    );
    expect(log).toHaveBeenCalledWith(
      "Bound values:",
      rows.map(({ value }) => value),
    );
  } finally {
    log.mockRestore();
    await sdb.close();
  }
});

test("insertRows retains binding for mixed types in a bulk column", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE mixed (value VARCHAR)");
    const appender = vi.spyOn(sdb.connection, "createAppender");
    const table = sdb.newTable("mixed");
    table.insertRows(Array.from({ length: 256 }, (_, i) => ({ value: i === 0 ? 0.5 : i })));

    expect(await table.getData()).toStrictEqual(
      Array.from({ length: 256 }, (_, i) => ({ value: i === 0 ? "0.5" : String(i) })),
    );
    expect(appender).not.toHaveBeenCalled();
  } finally {
    await sdb.close();
  }
});

test("insertRows reports destination constraint errors and cleans up staged rows", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE constrained (id INTEGER PRIMARY KEY)");
    const appender = vi.spyOn(sdb.connection, "createAppender");
    const table = sdb.newTable("constrained");
    table.insertRows(Array.from({ length: 300 }, (_, i) => ({ id: i % 299 })));

    await expect(table.run()).rejects.toThrow(/duplicate key/i);
    expect(appender).toHaveBeenCalledTimes(1);
    expect((await sdb.getTableNames()).some((name) => name.startsWith("__sda_insert_"))).toBe(
      false,
    );
  } finally {
    await sdb.close();
  }
});
