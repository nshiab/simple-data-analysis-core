import { test, expect } from "vite-plus/test";
import { ok as assert } from "node:assert/strict";
import { assertRejects, assertThrows } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";
import type SimpleTable from "../../../src/class/SimpleTable.ts";
import SDAError from "../../../src/class/SDAError.ts";
import { existsSync, mkdirSync } from "node:fs";

function spyOnQueries(simple: SimpleDB | SimpleTable): string[] {
  const queries: string[] = [];
  const original = simple.runQuery;
  simple.runQuery = (query, connection, returnData, options) => {
    queries.push(query);
    return original(query, connection, returnData, options);
  };
  return queries;
}

const data = [
  { name: "b", value: 2 },
  { name: "c", value: 3 },
  { name: "a", value: 1 },
];

test("should fuse consecutive builder methods into a single statement", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("fused");
  const queries = spyOnQueries(table);

  const result = await table
    .loadArray(data)
    .filter(`value > 1`)
    .addColumn("double", "number", `value * 2`)
    .selectColumns(["name", "double"])
    .getData();

  expect(result).toStrictEqual([
    { name: "b", double: 4 },
    { name: "c", double: 6 },
  ]);

  const createStatements = queries.filter((q) => q.includes(`CREATE OR REPLACE TABLE "fused"`));
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes('WITH "s1" AS'));
  assert(createStatements[0].includes('"s3"'));

  await sdb.close();
});

test("should fuse loadData with schema-dependent transforms", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("sourceFused");
  const queries = spyOnQueries(table);

  const result = await table
    .loadData("test/data/files/dataSummarize.json")
    .removeMissing({ columns: "key2" })
    .convert({ key2: "double" })
    .addColumn("doubleKey2", "double", "key2 * 2")
    .getData();

  expect(result).toStrictEqual([
    { key1: "Rubarbe", key2: 1, key3: 10.5, doubleKey2: 2 },
    { key1: "Fraise", key2: 11, key3: 2.345, doubleKey2: 22 },
    { key1: "Rubarbe", key2: 2, key3: 4.5657, doubleKey2: 4 },
    { key1: "Fraise", key2: 22, key3: 12.3434, doubleKey2: 44 },
  ]);

  const createStatements = queries.filter((query) =>
    query.includes('CREATE OR REPLACE TABLE "sourceFused"'),
  );
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes("read_json_auto"));
  assert(createStatements[0].includes('"s4"'));

  await sdb.close();
});

test("should fuse default unnest with native list operations", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("nativeListFused");
    const queries = spyOnQueries(table);
    const result = await table
      .loadArray([
        { team: "A", score: 12 },
        { team: "B", score: 15 },
        { team: "A", score: 18 },
      ])
      .nest("score", "team")
      .unnest("score")
      .selectColumns(["team", "score"])
      .getData();
    expect(result).toStrictEqual([
      { team: "A", score: 12 },
      { team: "A", score: 18 },
      { team: "B", score: 15 },
    ]);

    const creates = queries.filter((query) =>
      query.includes('CREATE OR REPLACE TABLE "nativeListFused"'),
    );
    expect(creates).toHaveLength(1);
    expect(creates[0]).toContain("LIST(");
    expect(creates[0]).toContain("UNNEST(");
  } finally {
    await sdb.close();
  }
});

test("should validate the filtered input before fusing JSON expansion with later operations", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("validatedJson");
    await table
      .loadArray(
        [
          { id: 1, item: [10, 20] },
          { id: 2, item: { price: 30 } },
        ],
        { columnTypes: { item: "JSON" } },
      )
      .run();
    const queries = spyOnQueries(table);
    const result = await table
      .filter("id = 1")
      .unnest("item", { indexColumn: "position" })
      .selectColumns(["item"])
      .getData();
    expect(result).toStrictEqual([{ item: "10" }, { item: "20" }]);

    const writes = queries.filter((query) =>
      query.includes('CREATE OR REPLACE TABLE "validatedJson"'),
    );
    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain("WHERE id = 1");
    expect(writes[1]).toContain("UNNEST(");
    const validation = queries.findIndex((query) => query.includes("NOT IN ('NULL', 'ARRAY')"));
    expect(validation).toBeGreaterThan(queries.indexOf(writes[0]));
    expect(validation).toBeLessThan(queries.indexOf(writes[1]));
  } finally {
    await sdb.close();
  }
});

test("should report invalid JSON before initializing a later spatial operation", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("invalidJson");
    const queries = spyOnQueries(table);
    await expect(
      table
        .loadArray(
          [
            { item: [1], lat: 15, lon: 40 },
            { item: { a: 1 }, lat: 15, lon: 40 },
          ],
          { columnTypes: { item: "JSON" } },
        )
        .unnest("item")
        .createPoints("lat", "lon", "geometry")
        .run(),
    ).rejects.toThrow("requires JSON arrays. Found JSON type OBJECT.");
    expect(queries.some((query) => query.includes("INSTALL spatial"))).toBe(false);
  } finally {
    await sdb.close();
  }
});

test.each([
  {
    definition: "ST_X(ST_Point(lon, lat))",
    type: "number",
    conversion: "integer",
    expected: "INTEGER",
  },
  {
    definition: "CAST({'x': lon, 'y': lat} AS POINT_2D)",
    type: "string",
    conversion: "string",
    expected: "VARCHAR",
  },
] as const)(
  "should load requested spatial support when earlier SQL uses $definition",
  async ({ definition, type, conversion, expected }) => {
    const sdb = new SimpleDB();
    try {
      await sdb.customQuery("SET autoload_known_extensions = false");
      const table = sdb
        .newTable()
        .loadArray([{ lon: 40, lat: 15, n: 2 }])
        .addColumn("value", type, definition)
        .repeatRows("n")
        .convert({ value: conversion })
        .createPoints("lat", "lon", "geom");
      expect(await table.getTypes()).toMatchObject({
        value: expected,
        geom: "GEOMETRY('EPSG:4326')",
      });
      expect(await table.getRowCount()).toBe(2);
    } finally {
      await sdb.close();
    }
  },
);

test("should compose supported loadData table functions as sources", async () => {
  const sdb = new SimpleDB();
  const cases = [
    {
      name: "sourceCsv",
      file: "test/data/files/data.csv",
      column: "key1",
      expected: [{ key1: "1" }, { key1: "3" }, { key1: "8" }, { key1: "brioche" }],
    },
    {
      name: "sourceJson",
      file: "test/data/files/data.json",
      column: "key1",
      expected: [{ key1: 1 }, { key1: 2 }, { key1: 3 }, { key1: 4 }],
    },
    {
      name: "sourceParquet",
      file: "test/data/files/data.parquet",
      column: "key1",
      expected: [{ key1: 1 }, { key1: 3 }, { key1: 8 }, { key1: 3 }],
    },
    {
      name: "sourceExcel",
      file: "test/data/files/populations-one-sheet.xlsx",
      column: "Country",
      expected: [{ Country: "Canada" }, { Country: "US" }, { Country: "France" }],
    },
  ];

  for (const testCase of cases) {
    const table = sdb.newTable(testCase.name);
    const queries = spyOnQueries(table);
    const result = await table.loadData(testCase.file).selectColumns(testCase.column).getData();

    expect(result).toStrictEqual(testCase.expected);
    expect(
      queries.filter((query) => query.includes(`CREATE OR REPLACE TABLE "${testCase.name}"`))
        .length,
    ).toStrictEqual(1);
  }

  await sdb.close();
});

test("should close a source segment before a repeated load", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("repeatedSource");

  table
    .loadData("test/data/files/dataSummarize.json")
    .filter("key2 > 10")
    .loadData("test/data/files/does-not-exist.json")
    .filter("key1 > 2");

  const error = await assertRejects(() => table.getData());
  assert(error instanceof SDAError);
  expect(error.method).toStrictEqual("loadData()");
  expect(await table.getData()).toStrictEqual([
    { key1: "Fraise", key2: 11, key3: 2.345 },
    { key1: "Fraise", key2: 22, key3: 12.3434 },
  ]);

  await sdb.close();
});

test("should attribute a downstream source-fusion failure", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("sourceAttribution");

  const error = await assertRejects(() =>
    table
      .loadData("test/data/files/data.json")
      .filter("missing_column > 1")
      .addColumn("double", "number", "key1 * 2")
      .getData(),
  );

  assert(error instanceof SDAError);
  expect(error.method).toStrictEqual("filter()");
  expect(await table.getRowCount()).toStrictEqual(4);

  await sdb.close();
});

test("should materialize source sampling only when seeded", async () => {
  const sdb = new SimpleDB();

  const unseeded = sdb.newTable("unseededSourceSample");
  const unseededQueries = spyOnQueries(unseeded);
  expect(
    (await unseeded.loadData("test/data/files/employees.csv").sample(5).getData()).length,
  ).toStrictEqual(5);
  expect(
    unseededQueries.filter((query) =>
      query.includes('CREATE OR REPLACE TABLE "unseededSourceSample"'),
    ).length,
  ).toStrictEqual(1);

  const seeded = sdb.newTable("seededSourceSample");
  const seededQueries = spyOnQueries(seeded);
  expect(
    (await seeded.loadData("test/data/files/employees.csv").sample(5, { seed: 10 }).getData())
      .length,
  ).toStrictEqual(5);
  expect(
    seededQueries.filter((query) => query.includes('CREATE OR REPLACE TABLE "seededSourceSample"'))
      .length,
  ).toStrictEqual(2);

  await sdb.close();
});

test("should materialize an untyped source before spatial transforms", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("sourceSpatial");
  const queries = spyOnQueries(table);

  expect(
    await table
      .loadData("test/geodata/files/coordinates.csv")
      .convert({ lat: "double", lon: "double" })
      .createPoints("lat", "lon", "geom")
      .selectColumns("geom")
      .getRowCount(),
  ).toStrictEqual(3);

  const createStatements = queries.filter((query) =>
    query.includes('CREATE OR REPLACE TABLE "sourceSpatial"'),
  );
  expect(createStatements.length).toStrictEqual(2);
  assert(createStatements[0].includes("read_csv_auto"));
  assert(createStatements[1].includes("ST_Point"));

  await sdb.close();
});

test("should fuse REPLACE-style column updates into the chain", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("replaceFused");
  const queries = spyOnQueries(table);

  const result = await table
    .loadArray([{ name: "  Bob  " }, { name: "ALICE" }])
    .trim("name")
    .lower("name")
    .capitalize("name")
    .getData();

  expect(result).toStrictEqual([{ name: "Bob" }, { name: "Alice" }]);

  const createStatements = queries.filter((q) =>
    q.includes(`CREATE OR REPLACE TABLE "replaceFused"`),
  );
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes('WITH "s1" AS'));

  await sdb.close();
});

test("should produce the same results in statement style", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("statements");

  table.loadArray(data);
  table.filter(`value > 1`);
  table.addColumn("double", "number", `value * 2`);
  table.selectColumns(["name", "double"]);
  const result = await table.getData();

  expect(result).toStrictEqual([
    { name: "b", double: 4 },
    { name: "c", double: 6 },
  ]);

  await sdb.close();
});

test("should resolve mid-chain schemas for schema-dependent methods", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("midChainSchema");

  // convert() needs the schema of its input, which here is the output of
  // addColumn(), not the table itself.
  const result = await table
    .loadArray([{ value: 1 }])
    .addColumn("asString", "string", `'2,000'`)
    .convert({ asString: "number" })
    .getData();

  expect(result).toStrictEqual([{ value: 1, asString: 2000 }]);

  await sdb.close();
});

test("should normalize logical operators without affecting concat functions", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("fragments");

  // JS operators in the filter and SQL concat() in the projection compose.
  const result = await table
    .loadArray([{ a: "x", b: "y", n: 1 }])
    .filter(`n > 0 && n < 5`)
    .addColumn("c", "string", `concat(a, b)`)
    .getData();

  expect(result).toStrictEqual([{ a: "x", b: "y", n: 1, c: "xy" }]);

  await sdb.close();
});

test("should attribute a fused failure to the culprit method", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("attribution");

  const error = await assertRejects(() =>
    table
      .loadArray(data)
      .filter(`nonExistentColumn > 1`)
      .addColumn("double", "number", `value * 2`)
      .getData(),
  );

  assert(error instanceof SDAError);
  expect(error.method).toStrictEqual("filter()");

  await sdb.close();
});

test("should throw at the observation point when convert() references a missing column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("convertValidation");

  table.loadArray(data);
  table.convert({ nonExistentColumn: "number" });

  const error = await assertRejects(() => table.getData());
  assert(
    error instanceof Error &&
      error.message.includes("The column nonExistentColumn does not exist in the table."),
  );

  await sdb.close();
});

test("should execute queued methods with run()", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("run");

  await table.loadArray(data).filter(`value > 1`).run();

  expect(table.pendingOps.length).toStrictEqual(0);
  const rowCount = await table.getRowCount();
  expect(rowCount).toStrictEqual(2);

  await sdb.close();
});

test("should flush queued methods before an unconverted async method runs", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("ordering");

  // filter() is queued; sort() executes immediately, so the filter must run
  // first to preserve program order.
  table.loadArray(data);
  table.filter(`value > 1`);
  table.sort({ name: "desc" });
  const result = await table.getData();

  expect(result).toStrictEqual([
    { name: "c", value: 3 },
    { name: "b", value: 2 },
  ]);

  await sdb.close();
});

test("should flush a table's queued methods when another table observes", async () => {
  const sdb = new SimpleDB();
  const tableA = sdb.newTable("flushAllA");
  const tableB = sdb.newTable("flushAllB");

  tableA.loadArray(data);
  tableB.loadArray([{ key: 1 }]);

  // Observing B flushes A too, preserving program order across tables.
  await tableB.getData();
  expect(tableA.pendingOps.length).toStrictEqual(0);
  expect(await sdb.hasTable("flushAllA")).toStrictEqual(true);

  await sdb.close();
});

test("should replay interleaved operations across tables in program order", async () => {
  const sdb = new SimpleDB();
  const tableA = sdb.newTable("orderA");
  const tableB = sdb.newTable("orderB");

  const queries: string[] = [];
  for (const simple of [sdb, tableA, tableB]) {
    const original = simple.runQuery;
    simple.runQuery = (query, connection, returnData, options) => {
      queries.push(query);
      return original(query, connection, returnData, options);
    };
  }

  tableA.loadArray(data);
  tableB.loadArray([{ n: 1 }]);
  tableA.filter(`value > 1`);
  tableB.addColumn("m", "number", `n * 10`);
  tableA.selectColumns("name");

  const resultA = await tableA.getData();
  const resultB = await tableB.getData();

  expect(resultA).toStrictEqual([{ name: "b" }, { name: "c" }]);
  expect(resultB).toStrictEqual([{ n: 1, m: 10 }]);

  // Table switches split fused segments so the statements execute in the
  // same database-wide order in which the methods were called.
  const creates = queries.filter((q) => q.includes("CREATE OR REPLACE TABLE"));
  const iFilter = creates.findIndex((q) => q.includes(`"orderA"`) && q.includes("WHERE"));
  const iAddColumn = creates.findIndex((q) => q.includes(`"orderB"`) && q.includes(`"m"`));
  const iSelect = creates.findIndex(
    (q) => q.includes(`"orderA"`) && q.includes("COLUMNS(['name'])"),
  );
  assert(iFilter !== -1 && iAddColumn !== -1 && iSelect !== -1);
  assert(iFilter < iAddColumn && iAddColumn < iSelect);

  await sdb.close();
});

test("should join with the other table's state at the join's position in program order", async () => {
  const sdb = new SimpleDB();
  const left = sdb.newTable("joinLeft");
  const right = sdb.newTable("joinRight");

  left.loadArray([
    { id: 1, city: "Montreal" },
    { id: 2, city: "Toronto" },
  ]);
  right.loadArray([
    { id: 1, pop: 100 },
    { id: 2, pop: 200 },
  ]);
  right.filter(`pop > 150`);
  const output = left.join(right, {
    type: "inner",
    outputTable: "joinOutput",
  });
  // Queued after the join: must NOT affect what the join sees.
  right.filter(`pop > 1000`);

  const result = await output.getData();
  expect(result).toStrictEqual([{ id: 2, city: "Toronto", pop: 200 }]);
  expect(await right.getData()).toStrictEqual([]);

  await sdb.close();
});

test("should chain sync builders off a sync join", async () => {
  const sdb = new SimpleDB();
  const left = sdb.newTable("chainJoinLeft");
  const right = sdb.newTable("chainJoinRight");

  const result = await left
    .loadArray([
      { id: 1, city: "Montreal" },
      { id: 2, city: "Toronto" },
    ])
    .join(
      right.loadArray([
        { id: 1, pop: 100 },
        { id: 2, pop: 200 },
      ]),
      { outputTable: "chainJoinOutput" },
    )
    .filter(`pop > 150`)
    .selectColumns(["city", "pop"])
    .getData();

  expect(result).toStrictEqual([{ city: "Toronto", pop: 200 }]);

  await sdb.close();
});

test("should surface join validation errors at the observation point", async () => {
  const sdb = new SimpleDB();
  const left = sdb.newTable("joinErrLeft");
  const right = sdb.newTable("joinErrRight");

  left.loadArray([{ id: 1, name: "a" }]);
  right.loadArray([{ key: 1, value: 2 }]);
  left.join(right);

  const error = await assertRejects(() => left.getData());
  assert(error instanceof Error);
  expect(error.message).toStrictEqual(
    `join() cannot infer a join column because tables "joinErrLeft" and "joinErrRight" have no columns in common. Pass { on: "column" } after ensuring that column exists in both tables.`,
  );

  await sdb.close();
});

test("should fuse row filters, string updates and sort into one statement", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("bigChain");
  const queries = spyOnQueries(table);

  const result = await table
    .loadArray([
      { name: " zebra ", value: 4 },
      { name: "apple", value: 1 },
      { name: "apple", value: 1 },
      { name: "banana", value: 2 },
      { name: "cherry", value: null },
    ])
    .removeDuplicates()
    .removeRows(`value > 3`)
    .trim("name")
    .replace("name", { e: "3" })
    .keepValues({ name: ["appl3", "banana", "ch3rry"] })
    .replaceNulls("value", 0)
    .concatenate(["name", "value"], "label", { separator: "-" })
    .sort({ name: "desc" })
    .getData();

  expect(result).toStrictEqual([
    { name: "ch3rry", value: 0, label: "ch3rry-0.0" },
    { name: "banana", value: 2, label: "banana-2.0" },
    { name: "appl3", value: 1, label: "appl3-1.0" },
  ]);

  const createStatements = queries.filter((q) => q.includes(`CREATE OR REPLACE TABLE "bigChain"`));
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes("s8"));

  await sdb.close();
});

test("should fuse geospatial operations with regular ones, loading spatial once", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("geoFused");
  const queries = spyOnQueries(table);

  table.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");

  const result = await table
    .centroid("centroid")
    .area("area", { unit: "km2", column: "geom" })
    .filter(`nameEnglish LIKE 'Q%'`)
    .selectColumns(["nameEnglish", "area"])
    .round("area")
    .getData();

  expect(result).toStrictEqual([{ nameEnglish: "Quebec", area: 1508203 }]);

  // One fused statement for the whole chain after the load.
  const createStatements = queries.filter((q) =>
    q.includes(`CREATE OR REPLACE TABLE "geoFused" AS WITH`),
  );
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes("s5"));

  await sdb.close();
});

test("logSQL observes one fused statement without changing execution", async () => {
  const sdb = new SimpleDB({ logSQL: true });
  await sdb.start();
  const table = sdb.newTable("loggedFusion");
  const queries = spyOnQueries(table);

  const logs: string[] = [];
  const originalLog = console.log;
  console.log = (message: string) => logs.push(message);
  let result;
  try {
    result = await table
      .loadArray(data)
      .filter(`value > 1`)
      .addColumn("double", "number", `value * 2`)
      .getData();
  } finally {
    console.log = originalLog;
  }

  expect(result).toStrictEqual([
    { name: "b", value: 2, double: 4 },
    { name: "c", value: 3, double: 6 },
  ]);

  const createStatements = queries.filter((q) =>
    q.includes(`CREATE OR REPLACE TABLE "loggedFusion"`),
  );
  expect(createStatements.length).toStrictEqual(1);
  assert(createStatements[0].includes('WITH "s1" AS'));
  assert(logs.includes(createStatements[0]));

  await sdb.close();
});

test("explainSQL logs a plan for a fused statement without changing its result", async () => {
  const sdb = new SimpleDB({ explainSQL: true });
  await sdb.start();
  const table = sdb.newTable("explainedFusion");
  const logs: string[] = [];
  const originalLog = console.log;
  console.log = (message: string) => logs.push(message);
  let result;
  try {
    result = await table
      .loadArray(data)
      .filter(`value > 1`)
      .selectColumns(["name", "value"])
      .getData();
  } finally {
    console.log = originalLog;
  }

  expect(result).toStrictEqual([
    { name: "b", value: 2 },
    { name: "c", value: 3 },
  ]);
  assert(
    logs.some((message) => message.includes("EXPLAIN") && message.includes("explainedFusion")),
  );

  await sdb.close();
});

test("explainSQL warns and executes valid SQL when explaining it fails", async () => {
  const sdb = new SimpleDB({ explainSQL: true });
  const warnings: string[] = [];
  const originalWarn = console.warn;
  console.warn = (message: string) => warnings.push(message);
  try {
    // ATTACH and SET during setup are intentionally not explained.
    await sdb.start();
    expect(warnings).toStrictEqual([]);

    const connection = sdb.connection;
    assert(connection !== undefined);
    const run = connection.run.bind(connection);
    connection.run = (sql, ...args) => {
      if (sql.startsWith("EXPLAIN ")) return Promise.reject(new Error("Injected EXPLAIN failure"));
      return run(sql, ...args);
    };

    const rows = await sdb.customQuery("SELECT 42 AS value", { returnData: true });
    expect(rows).toStrictEqual([{ value: 42 }]);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("executing it normally");
    expect(warnings[0]).toContain("Injected EXPLAIN failure");
  } finally {
    console.warn = originalWarn;
    await sdb.close();
  }
});

test("close() executes queued methods before cleaning up", async () => {
  const tempDir = "./test/output/pending_memory.tmp";
  const sdb = new SimpleDB({ tempDir });
  await sdb.start();
  mkdirSync(tempDir, { recursive: true });
  const table = sdb.newTable("neverExecuted");

  table.loadArray(data);
  table.filter(`value > 1`);

  const queries = spyOnQueries(table);
  await sdb.close();

  assert(queries.some((query) => query.includes('CREATE OR REPLACE TABLE "neverExecuted"')));
  expect(table.pendingOps.length).toStrictEqual(0);
  expect(existsSync(tempDir)).toStrictEqual(false);
  await assertRejects(() => sdb.connection.run("SELECT 1"));
});

test("methods reject clearly after close()", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("closed");
  await sdb.close();

  assertThrows(
    () => table.filter("value > 0"),
    Error,
    "filter() cannot queue work because its SimpleDB is closed.",
  );
  await assertRejects(
    () => table.getData(),
    Error,
    "getData() cannot run because its SimpleDB is closed.",
  );
});

test("table names in SQL literals and comments preserve fusion", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("literalFusion");
    await table.loadArray([{ x: 1 }, { x: 2 }, { x: 3 }]).run();
    const queries = spyOnQueries(table);
    const result = await table
      .filter("x > 1")
      .filter(`x > 2 AND 'literalFusion' = $tag$literalFusion$tag$
        /* literalFusion /* nested */ */ -- literalFusion
      `)
      .getData();
    expect(result).toStrictEqual([{ x: 3 }]);
    const creates = queries.filter((query) =>
      query.includes('CREATE OR REPLACE TABLE "literalFusion"'),
    );
    expect(creates.length).toStrictEqual(1);
    assert(creates[0].includes('WITH "s1" AS'));
  } finally {
    await sdb.close();
  }
});
