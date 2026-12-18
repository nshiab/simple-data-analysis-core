import { test, expect } from "vite-plus/test";
import { assertThrows, assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should reject an empty newColumns array at call time", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");

  assertThrows(
    () => table.splitSpread("value", ",", []),
    Error,
    "splitSpread() newColumns must contain at least one column.",
  );

  await sdb.close();
});

test("should split and spread a string into multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ name: "Shiab, Nael" }, { name: "Bruce, Graeme" }]);

  table.splitSpread("name", ",", ["lastName", "firstName"]);

  const data = await table.getData();

  expect(data).toStrictEqual([
    { name: "Shiab, Nael", lastName: "Shiab", firstName: " Nael" },
    { name: "Bruce, Graeme", lastName: "Bruce", firstName: " Graeme" },
  ]);
  await sdb.close();
});

test("should split and spread into three columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { address: "123 Main St,Anytown,USA" },
    { address: "456 Oak Ave,Springfield,Canada" },
  ]);

  table.splitSpread("address", ",", ["street", "city", "country"]);

  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      address: "123 Main St,Anytown,USA",
      street: "123 Main St",
      city: "Anytown",
      country: "USA",
    },
    {
      address: "456 Oak Ave,Springfield,Canada",
      street: "456 Oak Ave",
      city: "Springfield",
      country: "Canada",
    },
  ]);
  await sdb.close();
});

test("should handle rows with fewer parts than expected", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ data: "A,B,C" }, { data: "D,E" }, { data: "F" }]);

  // Capture console.warn
  const originalWarn = console.warn;
  let warnMessage = "";
  console.warn = (msg: string) => {
    warnMessage = msg;
  };

  // splitSpread() queues the operation; run() executes it.
  await table.splitSpread("data", ",", ["part1", "part2", "part3"]).run();

  // Restore console.warn
  console.warn = originalWarn;

  expect(warnMessage).toStrictEqual(
    "splitSpread() warning: Some rows contain fewer values after splitting (1) than the number of new columns (3). Empty strings will be used for missing values.",
  );

  const data = await table.getData();

  expect(data).toStrictEqual([
    { data: "A,B,C", part1: "A", part2: "B", part3: "C" },
    { data: "D,E", part1: "D", part2: "E", part3: "" },
    { data: "F", part1: "F", part2: "", part3: "" },
  ]);
  await sdb.close();
});

test("should throw error when rows have more parts than expected", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ data: "A,B,C,D,E" }, { data: "F,G,H" }, { data: "I,J,K,L" }]);

  let errorThrown = false;
  let errorMessage = "";
  try {
    // splitSpread() queues the operation; run() executes it.
    await table.splitSpread("data", ",", ["first", "second"]).run();
  } catch (error) {
    errorThrown = true;
    errorMessage = (error as Error).message;
  }

  expect(errorThrown).toStrictEqual(true);
  // Check that the error message contains the expected information
  expect(
    errorMessage.includes(
      "Some rows contain more values after splitting (5) than the number of new columns specified (2)",
    ),
  ).toStrictEqual(true);
  expect(errorMessage.includes("First 5 rows with too many values:")).toStrictEqual(true);
  expect(errorMessage.includes("A,B,C,D,E")).toStrictEqual(true);
  expect(errorMessage.includes("F,G,H")).toStrictEqual(true);
  expect(errorMessage.includes("I,J,K,L")).toStrictEqual(true);

  await sdb.close();
});

test("should skip validation with strict: false when rows have more parts than expected", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ data: "A,B,C,D,E" }, { data: "F,G,H" }, { data: "I,J,K,L" }]);

  // This should not throw an error because strict is false
  table.splitSpread("data", ",", ["first", "second"], { strict: false });

  const data = await table.getData();

  // Only the first two parts should be extracted
  expect(data).toStrictEqual([
    { data: "A,B,C,D,E", first: "A", second: "B" },
    { data: "F,G,H", first: "F", second: "G" },
    { data: "I,J,K,L", first: "I", second: "J" },
  ]);

  await sdb.close();
});

test("should finish earlier operations and fuse steps after a non-strict split", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("fusedSplitSpread");
    await table
      .loadArray([
        { id: 0, value: "excluded'n'before" },
        { id: 1, value: "rock'n'roll'n'extra" },
        { id: 2, value: "" },
        { id: 3, value: null },
        { id: 4, value: "'n'leading" },
        { id: 5, value: "trailing'n'" },
        { id: 6, value: "excluded'n'after" },
      ])
      .run();

    const rewrites: { query: string; values: unknown }[] = [];
    const runQuery = table.runQuery;
    table.runQuery = (query, connection, returnData, options) => {
      if (query.includes('CREATE OR REPLACE TABLE "fusedSplitSpread"')) {
        rewrites.push({ query, values: options.values });
      }
      return runQuery(query, connection, returnData, options);
    };

    const newColumns = ["first", "second"];
    const options = { strict: false };
    const result = table
      .filter("id > 0")
      .splitSpread("value", "'n'", newColumns, options)
      .filter("second IS DISTINCT FROM 'after'")
      .selectColumns(["id", "first", "second"]);
    newColumns[0] = "changed";
    options.strict = true;

    expect(await result.getData()).toStrictEqual([
      { id: 1, first: "rock", second: "roll" },
      { id: 2, first: "", second: "" },
      { id: 3, first: null, second: null },
      { id: 4, first: "", second: "leading" },
      { id: 5, first: "trailing", second: "" },
    ]);
    expect(rewrites).toHaveLength(2);
    expect(rewrites[0].query).toContain("id > 0");
    expect(rewrites[1].query).toContain('SPLIT_PART("value", ?, 1)');
    expect(rewrites[1].query).toContain("second IS DISTINCT FROM 'after'");
    expect(rewrites[1].values).toStrictEqual(["'n'", "'n'"]);
  } finally {
    await sdb.close();
  }
});

test.each([undefined, true, false])(
  "should throw when a new column name already exists (strict: %s)",
  async (strict) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable();
      table.loadArray([{ name: "Shiab, Nael", lastName: "already here" }]);

      await assertRejects(
        () =>
          table
            .splitSpread(
              "name",
              ",",
              ["lastName", "firstName"],
              strict === undefined ? undefined : { strict },
            )
            .run(),
        Error,
        'the column "lastName" already exists',
      );
    } finally {
      await sdb.close();
    }
  },
);

test("should report an earlier conversion error even if a later filter excludes the row", async () => {
  const sdb = new SimpleDB();
  try {
    const table = await sdb
      .newTable()
      .loadArray([
        { id: 1, amount: "12", text: "a,b" },
        { id: 2, amount: "bad", text: "c,d" },
      ])
      .run();
    await assertRejects(
      () =>
        table
          .convert({ amount: "integer" })
          .splitSpread("text", ",", ["left", "right"], { strict: false })
          .filter("id = 1")
          .run(),
      Error,
      "Could not convert string 'bad'",
    );
  } finally {
    await sdb.close();
  }
});

test("a seeded sample after a non-strict split keeps the CSV projection in the scan", async () => {
  const sdb = new SimpleDB();
  try {
    // key2 contains "coucou" and cannot be read as an integer. The scan should skip it.
    const data = await sdb
      .newTable()
      .loadData("test/data/files/data.csv", { columnTypes: { key2: "INTEGER" } })
      .selectColumns(["key1"])
      .splitSpread("key1", "i", ["first", "second"], { strict: false })
      .sample(1, { seed: 42 })
      .getData();

    expect(data).toStrictEqual([{ key1: "8", first: "8", second: "" }]);
  } finally {
    await sdb.close();
  }
});

test("should check non-strict split targets after a rename and before a projection", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [{ id: 1, text: "a,b" }];
    const collision = sdb.newTable().loadArray(rows);
    await expect(
      collision
        .renameColumns({ id: "left" })
        .splitSpread("text", ",", ["LEFT", "right"], { strict: false })
        .selectColumns(["right"])
        .run(),
    ).rejects.toThrow('splitSpread() the column "LEFT" already exists');

    const distinct = sdb.newTable().loadArray(rows);
    expect(
      await distinct
        .renameColumns({ id: "rowNumber" })
        .splitSpread("text", ",", ["id", "right"], { strict: false })
        .selectColumns(["rowNumber", "id", "right"])
        .getData(),
    ).toStrictEqual([{ rowNumber: 1, id: "a", right: "b" }]);
  } finally {
    await sdb.close();
  }
});

test.each([
  "query_table('items')",
  "query('FROM items')",
  `"QuErY_TaBlE" /* name */ ('it' || 'ems')`,
])("a filter using %s reads the table after the non-strict split", async (source) => {
  const sdb = new SimpleDB();
  try {
    const data = await sdb
      .newTable("items")
      .loadArray([{ txt: "1,b" }, { txt: "2,c" }])
      .splitSpread("txt", ",", ["x", "b"], { strict: false })
      .filter(`EXISTS (SELECT 1 FROM ${source} WHERE x = '1')`)
      .getData();

    expect(data).toStrictEqual([
      { txt: "1,b", x: "1", b: "b" },
      { txt: "2,c", x: "2", b: "c" },
    ]);
  } finally {
    await sdb.close();
  }
});

test("should bind a spread separator containing an apostrophe", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("boundSplitSpread");

  table.loadArray([{ value: "rock'n'roll" }]);
  table.splitSpread("value", "'n'", ["first", "second"]);

  expect(await table.getData()).toStrictEqual([
    {
      value: "rock'n'roll",
      first: "rock",
      second: "roll",
    },
  ]);
  await sdb.close();
});

test("rejects duplicate targets even when part counts are unchecked", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ text: "a,b" }]);
    await expect(
      table.splitSpread("text", ",", ["part", "PART"], { strict: false }).run(),
    ).rejects.toThrow('splitSpread() output columns "part" and "PART" refer to the same column');
  } finally {
    await sdb.close();
  }
});
