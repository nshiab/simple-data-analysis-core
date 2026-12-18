import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";
import type SimpleTable from "../../../src/class/SimpleTable.ts";

test("should summarize every column of a mixed table into a new table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray(
    [
      { amount: 1.5, day: new Date("2025-01-01"), label: "a", active: true },
      { amount: 2.5, day: new Date("2025-01-03"), label: null, active: false },
    ],
    { columnTypes: { day: "DATE" } },
  );
  const summary = table.summarize({ columns: "all", outputTable: true });
  table.filter("amount > 2");

  expect(await summary.getTypes()).toMatchObject({
    count: "INTEGER",
    min: "VARIANT",
    mean: "DOUBLE",
  });
  expect(await summary.getData()).toMatchObject([
    { column: "active", count: 2, countDistinct: 2, min: null, mean: null },
    { column: "amount", count: 2, min: 1.5, max: 2.5, median: 2, mean: 2, sum: 4 },
    {
      column: "day",
      count: 2,
      min: "2025-01-01",
      max: "2025-01-03",
      median: "2025-01-02 00:00:00",
      mean: null,
      sum: null,
    },
    { column: "label", count: 2, countDistinct: 1, countNull: 1, min: null, mean: null },
  ]);
  expect(await table.getRowCount()).toBe(1);
  await sdb.close();
});

test("should keep exact sums and ranges for different numeric types", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("different_numbers");
  const big = "90071992547409931234567890";
  const unsigned = "340282366920938463463374607431768211455";
  const decimal = "9007199254740993.01";
  await sdb.customQuery(`CREATE TABLE different_numbers AS
SELECT '${big}'::BIGNUM AS large,
       '${unsigned}'::UHUGEINT AS unsigned,
       '${decimal}'::DECIMAL(18,2) AS price,
       0.001::DECIMAL(8,3) AS fraction,
       1.5::DOUBLE AS approximate,
       DATE '2025-01-01' AS day`);
  table.summarize({ columns: "all" });

  expect(await table.getTypes()).toMatchObject({ min: "VARIANT", sum: "VARIANT", mean: "DOUBLE" });
  expect(await table.getData()).toMatchObject([
    { column: "approximate", min: 1.5, sum: 1.5, mean: 1.5 },
    { column: "day", min: "2025-01-01", sum: null, mean: null },
    { column: "fraction", min: "0.001", sum: "0.001" },
    { column: "large", min: big, sum: big },
    { column: "price", min: decimal, median: decimal, sum: decimal },
    { column: "unsigned", min: unsigned, sum: Number(unsigned) },
  ]);
  await sdb.close();
});

test("should summarize queued columns by group with requested statistic names", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table
    .loadArray([
      { region: "A", value: 2, label: "a" },
      { region: "A", value: 4, label: "b" },
      { region: "B", value: 8, label: "c" },
    ])
    .renameColumns({ value: 'price"CAD' })
    .summarize({ columns: "all", by: "region", stats: { rows: "count", average: "mean" } })
    .filter("rows = 2");
  expect(await table.getData()).toStrictEqual([
    { column: "label", region: "A", rows: 2, average: null },
    { column: 'price"CAD', region: "A", rows: 2, average: 3 },
  ]);
  await sdb.close();
});

test("should distinguish all columns, a column named all, and omitted columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable().loadArray([{ all: 2, other: 6 }]);
  const allColumns = table.summarize({ columns: "all", stats: "sum", outputTable: true });
  const literal = table.summarize({ columns: ["all"], stats: "sum", outputTable: true });
  const omitted = table.summarize({ outputTable: true });
  expect(await allColumns.getData()).toStrictEqual([
    { column: "all", sum: 2 },
    { column: "other", sum: 6 },
  ]);
  expect(await literal.getData()).toStrictEqual([{ sum: 2 }]);
  expect(await omitted.getData()).toStrictEqual([{ count: 1 }]);
  await sdb.close();
});

test("should convert dates to milliseconds alongside numbers when requested", async () => {
  const sdb = new SimpleDB();
  const date = new Date("2025-01-01");
  const table = sdb
    .newTable()
    .loadArray([{ date, value: 2.5 }])
    .summarize({ columns: "all", datesToMs: true, stats: ["min", "mean"] });
  expect(await table.getData()).toStrictEqual([
    { column: "date", min: date.getTime(), mean: date.getTime() },
    { column: "value", min: 2.5, mean: 2.5 },
  ]);
  await sdb.close();
});

test("should join grouped statistics to every original row including duplicates and null keys", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  const rows = [
    { department: "A", salary: 10 },
    { department: "A", salary: 10 },
    { department: "A", salary: 20 },
    { department: null, salary: 30 },
    { department: null, salary: null },
  ];
  table.loadArray(rows);
  const result = table.summarize({
    columns: "salary",
    by: "department",
    stats: { departmentMean: "mean", departmentTotal: "sum", rows: "count", missing: "countNull" },
    decimals: 2,
    keepRows: true,
  });
  expect(result).toBe(table);
  expect(await result.sort({ salary: "asc" }).getData()).toStrictEqual([
    ...rows
      .slice(0, 3)
      .map((row) => ({ ...row, departmentMean: 13.33, departmentTotal: 40, rows: 3, missing: 0 })),
    ...rows
      .slice(3)
      .map((row) => ({ ...row, departmentMean: 30, departmentTotal: 30, rows: 2, missing: 1 })),
  ]);
  expect(sdb.getTables()).toHaveLength(1);
  await sdb.close();
});

test.each([true, "enriched"])(
  "should join statistics into outputTable %s and preserve source rows",
  async (outputTable) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable();
    const rows = [{ salary: 10 }, { salary: 20 }];
    table.loadArray(rows);
    const result = table.summarize({
      columns: "salary",
      stats: { average: "mean" },
      keepRows: true,
      outputTable,
    });
    expect(result).not.toBe(table);
    if (typeof outputTable === "string") expect(result.name).toBe(outputTable);
    expect(await result.filter("salary > average").getData()).toStrictEqual([
      { salary: 20, average: 15 },
    ]);
    expect(await table.getData()).toStrictEqual(rows);
    expect(sdb.getTables()).toHaveLength(2);
    await sdb.close();
  },
);

test("should join counts using multiple quoted grouping columns and null combinations", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  const rows = [
    { 'group"name': "A", region: null },
    { 'group"name': "A", region: null },
    { 'group"name': "A", region: "B" },
    { 'group"name': null, region: null },
  ];
  table
    .loadArray(rows)
    .summarize({ by: ['group"name', "region"], stats: { 'group"count': "count" }, keepRows: true });
  const data = await table.getData();
  expect(data).toHaveLength(4);
  expect(data).toEqual(
    expect.arrayContaining(rows.map((row, i) => ({ ...row, 'group"count': i < 2 ? 2 : 1 }))),
  );
  await sdb.close();
});

test("should join whole-table counts by default without changing original columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ value: 1 }, { value: 2 }]).summarize({ keepRows: true });
  expect(await table.getData()).toStrictEqual([
    { value: 1, count: 2 },
    { value: 2, count: 2 },
  ]);
  await sdb.close();
});

test.each([undefined, []] as const)(
  "should join the same default statistics as a standalone summary (%s)",
  async (stats) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable();
    const rows = [{ value: 1 }, { value: 2 }, { value: 4 }, { value: null }];
    table.loadArray(rows);
    const summary = table.summarize({
      columns: "value",
      stats: stats === undefined ? undefined : [...stats],
      outputTable: true,
    });
    const [expected] = await summary.getData();
    table.summarize({
      columns: "value",
      stats: stats === undefined ? undefined : [...stats],
      keepRows: true,
    });
    expect(await table.getData()).toStrictEqual(rows.map((row) => ({ ...row, ...expected })));
    await sdb.close();
  },
);

test("should join unsupported statistics as null without dropping rows", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table
    .loadArray([{ label: "a" }, { label: "b" }])
    .summarize({ columns: "label", stats: "mean", keepRows: true });
  expect(await table.getData()).toStrictEqual([
    { label: "a", mean: null },
    { label: "b", mean: null },
  ]);
  await sdb.close();
});

test("should convert dates only inside joined statistics", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  const rows = [
    { timestamp: new Date("2020-01-01T00:00:00Z") },
    { timestamp: new Date("2020-01-03T00:00:00Z") },
  ];
  table
    .loadArray(rows)
    .summarize({ columns: "timestamp", datesToMs: true, stats: "mean", keepRows: true });
  expect(await table.getData()).toStrictEqual(
    rows.map((row) => ({ ...row, mean: Date.parse("2020-01-02T00:00:00Z") })),
  );
  await sdb.close();
});

test.each([undefined, "group"])(
  "should retain zero rows for an empty input grouped by %s",
  async (by) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable();
    table
      .loadArray([{ group: "A", value: 1 }])
      .filter("FALSE")
      .summarize({ columns: "value", by, stats: "sum", keepRows: true });
    expect(await table.getData()).toStrictEqual([]);
    expect(await table.getColumns()).toStrictEqual(["group", "value", "sum"]);
    await sdb.close();
  },
);

test("should compose joined summaries with preceding and following operations", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table
    .loadArray([{ value: 1 }, { value: 2 }, { value: 3 }])
    .filter("value > 1")
    .summarize({ columns: "value", stats: { average: "mean" }, keepRows: true })
    .summarize({ columns: "value", stats: { total: "sum" }, keepRows: true })
    .filter("value > average");
  expect(await table.getData()).toStrictEqual([{ value: 3, average: 2.5, total: 5 }]);
  await sdb.close();
});

test("should capture source rows before subsequent mutations when joining into a new table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ value: 1 }, { value: 3 }]);
  const output = table.summarize({
    columns: "value",
    stats: "mean",
    keepRows: true,
    outputTable: true,
  });
  table.filter("value > 1");
  expect(await output.sort({ value: "asc" }).getData()).toStrictEqual([
    { value: 1, mean: 2 },
    { value: 3, mean: 2 },
  ]);
  expect(await table.getData()).toStrictEqual([{ value: 3 }]);
  await sdb.close();
});

test("should reject joining more than one summarized column before creating an output table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ value: 1, other: 2 }]);
  expect(() =>
    table.summarize({ columns: ["value", "other"], keepRows: true, outputTable: true }),
  ).toThrow("at most one summarized column");
  expect(sdb.getTables()).toHaveLength(1);
  await sdb.close();
});

test.each(["value", "VALUE"])(
  "should reject joined column names colliding with input column %s",
  async (name) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable();
    table
      .loadArray([{ value: 1 }])
      .summarize({ columns: "value", stats: { [name]: "sum" }, keepRows: true });
    await expect(table.getData()).rejects.toThrow(/already exists/);
    await sdb.close();
  },
);

test.each<{ [key: string]: "sum" | "mean" } | ("sum" | "mean")[]>([
  { total: "sum", TOTAL: "mean" },
  ["mean", "mean"],
  {},
])("should reject duplicate or empty joined statistics (%j)", async (stats) => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ value: 1 }]).summarize({
    columns: "value",
    stats,
    keepRows: true,
  });
  await expect(table.getData()).rejects.toThrow(/refer to the same column|at least one statistic/);
  await sdb.close();
});

test("should quote statistic aliases and bind column labels", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { "sales'net": 2, cost: 1 },
    { "sales'net": 4, cost: 3 },
  ]);
  const result = table.summarize({
    columns: ["sales'net", "cost"],
    stats: { "average's": "mean" },
    outputTable: true,
  });

  expect(await result.getData()).toStrictEqual([
    { column: "cost", "average's": 2 },
    { column: "sales'net", "average's": 3 },
  ]);
  await sdb.close();
});

test("should summarize all rows (no option columns)", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize();
  const data = await table.getData();
  expect(data).toStrictEqual([{ count: 6 }]);
  await sdb.close();
});
test("should summarize all rows into a new table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  const summaryAllRows = table.summarize({
    by: "key1",
    outputTable: "summaryAllRows",
  });
  const data = await summaryAllRows.getData();
  expect(data).toStrictEqual([
    { key1: "Banane", count: 2 },
    { key1: "Fraise", count: 2 },
    { key1: "Rubarbe", count: 2 },
  ]);
  await sdb.close();
});
test("should summarize all rows into a new table, even if column names have spaces", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.renameColumns({
    key1: "key 1",
    key2: "key 2",
    key3: "key 3",
  });

  const summaryAllRows = table.summarize({
    columns: "key 2",
    by: "key 1",
    outputTable: "summaryAllRows",
  });

  const data = await summaryAllRows.getData();
  expect(data).toStrictEqual([
    {
      "key 1": "Banane",
      count: 2,
      countDistinct: 0,
      countNull: 2,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      "key 1": "Fraise",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 11,
      max: 22,
      mean: 16.5,
      median: 16.5,
      sum: 33,
      skew: null,
      stdDev: 7.7781745930520225,
      variance: 60.5,
    },
    {
      "key 1": "Rubarbe",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 1,
      max: 2,
      mean: 1.5,
      median: 1.5,
      sum: 3,
      skew: null,
      stdDev: 0.7071067811865476,
      variance: 0.5,
    },
  ]);
  await sdb.close();
});
test("should summarize all rows into a new table and the original table shouldn't be modified", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  const beforeData = await table.getData();
  table.summarize({
    by: "key1",
    outputTable: "summaryAllRows",
  });
  const afterData = await table.getData();
  expect(beforeData).toStrictEqual(afterData);
  await sdb.close();
});

test("should summarize all columns in a table and overwrite the table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({ columns: await table.getColumns() });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      column: "key1",
      count: 6,
      countDistinct: 3,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key2",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.9668861556278396,
      stdDev: 9.763879010584539,
      variance: 95.33333333333333,
    },
    {
      column: "key3",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 2.345,
      max: 12.3434,
      mean: 7.438525,
      median: 7.53285,
      sum: 29.7541,
      skew: expect.closeTo(-0.057065942564767755, 12) as unknown,
      stdDev: 4.747895967250477,
      variance: 22.542516115833337,
    },
  ]);
  await sdb.close();
});

test("should summarize with 2 decimals all columns in a table and overwrite the table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({ columns: await table.getColumns(), decimals: 2 });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      column: "key1",
      count: 6,
      countDistinct: 3,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key2",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.97,
      stdDev: 9.76,
      variance: 95.33,
    },
    {
      column: "key3",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 2.35,
      max: 12.34,
      mean: 7.44,
      median: 7.53,
      sum: 29.75,
      skew: -0.06,
      stdDev: 4.75,
      variance: 22.54,
    },
  ]);
  await sdb.close();
});

test("should summarize all columns in a table and output the results in another table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  const newTable = table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    outputTable: true,
  });
  const data = await newTable.getData();

  expect(data).toStrictEqual([
    {
      column: "key1",
      count: 6,
      countDistinct: 3,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key2",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.97,
      stdDev: 9.76,
      variance: 95.33,
    },
    {
      column: "key3",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 2.35,
      max: 12.34,
      mean: 7.44,
      median: 7.53,
      sum: 29.75,
      skew: -0.06,
      stdDev: 4.75,
      variance: 22.54,
    },
  ]);
  await sdb.close();
});

test("should summarize all columns in a table and output the results in another table with a specific name in the DB", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    outputTable: "newTable",
  });
  const data = await sdb.customQuery("select * from newTable", {
    returnData: true,
  });

  expect(data).toStrictEqual([
    {
      column: "key1",
      count: 6,
      countDistinct: 3,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key2",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.97,
      stdDev: 9.76,
      variance: 95.33,
    },
    {
      column: "key3",
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 2.35,
      max: 12.34,
      mean: 7.44,
      median: 7.53,
      sum: 29.75,
      skew: -0.06,
      stdDev: 4.75,
      variance: 22.54,
    },
  ]);
  await sdb.close();
});

test("should summarize specific columns in a table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    decimals: 2,
    columns: "key2",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.97,
      stdDev: 9.76,
      variance: 95.33,
    },
  ]);
  await sdb.close();
});

test("should summarize specific columns in a table with a specific number of decimals", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: "key2",
    decimals: 4,
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      count: 6,
      countDistinct: 4,
      countNull: 2,
      min: 1,
      max: 22,
      mean: 9,
      median: 6.5,
      sum: 36,
      skew: 0.9669,
      stdDev: 9.7639,
      variance: 95.3333,
    },
  ]);
  await sdb.close();
});
test("should summarize a grouped single column without adding a `column` output column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: "key2",
    by: "key1",
    decimals: 4,
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      key1: "Banane",
      count: 2,
      countDistinct: 0,
      countNull: 2,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      key1: "Fraise",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 11,
      max: 22,
      mean: 16.5,
      median: 16.5,
      sum: 33,
      skew: null,
      stdDev: 7.7782,
      variance: 60.5,
    },
    {
      key1: "Rubarbe",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 1,
      max: 2,
      mean: 1.5,
      median: 1.5,
      sum: 3,
      skew: null,
      stdDev: 0.7071,
      variance: 0.5,
    },
  ]);
  await sdb.close();
});
test("should not add a `column` output column when summarizing a single column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: "key2",
    stats: ["count", "mean"],
  });
  const columns = await table.getColumns();

  expect(columns).toStrictEqual(["count", "mean"]);
  await sdb.close();
});
test("should add a `column` output column when summarizing multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: ["key2", "key3"],
    stats: ["count", "mean"],
  });
  const columns = await table.getColumns();

  expect(columns).toStrictEqual(["column", "count", "mean"]);
  await sdb.close();
});
test("should deduplicate input columns and omit the `column` output column when one remains", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: ["key2", "key2"],
    stats: ["count", "mean"],
  });
  const data = await table.getData();

  expect(data).toStrictEqual([{ count: 6, mean: 9 }]);
  await sdb.close();
});
test("should count rows when all selected columns are also grouping columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: "key1",
    by: "key1",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: "Banane", count: 2 },
    { key1: "Fraise", count: 2 },
    { key1: "Rubarbe", count: 2 },
  ]);
  await sdb.close();
});

test("should summarize all columns in a table with a non numeric category", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    by: "key1",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      column: "key2",
      key1: "Banane",
      count: 2,
      countDistinct: 0,
      countNull: 2,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key2",
      key1: "Fraise",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 11,
      max: 22,
      mean: 16.5,
      median: 16.5,
      sum: 33,
      skew: null,
      stdDev: 7.78,
      variance: 60.5,
    },
    {
      column: "key2",
      key1: "Rubarbe",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 1,
      max: 2,
      mean: 1.5,
      median: 1.5,
      sum: 3,
      skew: null,
      stdDev: 0.71,
      variance: 0.5,
    },
    {
      column: "key3",
      key1: "Banane",
      count: 2,
      countDistinct: 0,
      countNull: 2,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key1: "Fraise",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 2.35,
      max: 12.34,
      mean: 7.34,
      median: 7.34,
      sum: 14.69,
      skew: null,
      stdDev: 7.07,
      variance: 49.98,
    },
    {
      column: "key3",
      key1: "Rubarbe",
      count: 2,
      countDistinct: 2,
      countNull: 0,
      min: 4.57,
      max: 10.5,
      mean: 7.53,
      median: 7.53,
      sum: 15.07,
      skew: null,
      stdDev: 4.2,
      variance: 17.61,
    },
  ]);
  await sdb.close();
});
test("should summarize all columns in a table with a numeric category", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    by: "key2",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      column: "key1",
      key2: 1,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key1",
      key2: 2,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key1",
      key2: 11,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key1",
      key2: 22,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key1",
      key2: null,
      count: 2,
      countDistinct: 1,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key2: 1,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: 10.5,
      max: 10.5,
      mean: 10.5,
      median: 10.5,
      sum: 10.5,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key2: 2,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: 4.57,
      max: 4.57,
      mean: 4.57,
      median: 4.57,
      sum: 4.57,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key2: 11,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: 2.35,
      max: 2.35,
      mean: 2.35,
      median: 2.35,
      sum: 2.35,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key2: 22,
      count: 1,
      countDistinct: 1,
      countNull: 0,
      min: 12.34,
      max: 12.34,
      mean: 12.34,
      median: 12.34,
      sum: 12.34,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "key3",
      key2: null,
      count: 2,
      countDistinct: 0,
      countNull: 2,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
  ]);
  await sdb.close();
});

test("should summarize all columns in a table with specific stats", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    stats: ["mean", "count"],
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { column: "key1", mean: null, count: 6 },
    { column: "key2", mean: 9, count: 6 },
    { column: "key3", mean: 7.44, count: 6 },
  ]);
  await sdb.close();
});
test("should summarize all columns in a table with specific stats in specific new columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    stats: { average: "mean", total: "count" },
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { column: "key1", average: null, total: 6 },
    { column: "key2", average: 9, total: 6 },
    { column: "key3", average: 7.44, total: 6 },
  ]);
  await sdb.close();
});
test("should summarize all columns in a table with specific stats and grouping", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    by: "key1",
    stats: ["mean", "count"],
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { column: "key2", key1: "Banane", mean: null, count: 2 },
    { column: "key2", key1: "Fraise", mean: 16.5, count: 2 },
    { column: "key2", key1: "Rubarbe", mean: 1.5, count: 2 },
    { column: "key3", key1: "Banane", mean: null, count: 2 },
    { column: "key3", key1: "Fraise", mean: 7.34, count: 2 },
    { column: "key3", key1: "Rubarbe", mean: 7.53, count: 2 },
  ]);
  await sdb.close();
});
test("should summarize all columns in a table with specific named stats and grouping", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: await table.getColumns(),
    decimals: 2,
    by: "key1",
    stats: { average: "mean", total: "count" },
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { column: "key2", key1: "Banane", average: null, total: 2 },
    { column: "key2", key1: "Fraise", average: 16.5, total: 2 },
    { column: "key2", key1: "Rubarbe", average: 1.5, total: 2 },
    { column: "key3", key1: "Banane", average: null, total: 2 },
    { column: "key3", key1: "Fraise", average: 7.34, total: 2 },
    { column: "key3", key1: "Rubarbe", average: 7.53, total: 2 },
  ]);
  await sdb.close();
});
test("should summarize specific columns in a table with specific stats and grouping", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    columns: "key2",
    by: "key1",
    stats: ["mean", "count"],
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: "Banane", mean: null, count: 2 },
    { key1: "Fraise", mean: 16.5, count: 2 },
    { key1: "Rubarbe", mean: 1.5, count: 2 },
  ]);
  await sdb.close();
});
test("should summarize by multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/dataSummarize.json");
  table.summarize({
    decimals: 2,
    columns: "key3",
    by: ["key1", "key2"],
    stats: ["mean", "count"],
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: "Banane", key2: null, mean: null, count: 2 },
    { key1: "Fraise", key2: 11, mean: 2.35, count: 1 },
    { key1: "Fraise", key2: 22, mean: 12.34, count: 1 },
    { key1: "Rubarbe", key2: 1, mean: 10.5, count: 1 },
    { key1: "Rubarbe", key2: 2, mean: 4.57, count: 1 },
  ]);
  await sdb.close();
});

test("should summarize with dates", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { keyA: new Date("2023-01-01") },
    { keyA: new Date("2022-01-01") },
    { keyA: new Date("2022-01-01") },
    { keyA: new Date("2021-01-01") },
    { keyA: null },
  ]);

  table.summarize({ columns: "keyA" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      count: 5,
      countDistinct: 3,
      countNull: 1,
      min: new Date("2021-01-01"),
      max: new Date("2023-01-01"),
      mean: null,
      median: new Date("2022-01-01"),
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
  ]);
  await sdb.close();
});

test("should summarize with dates converted to milliseconds", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { keyA: new Date("2023-01-01") },
    { keyA: new Date("2022-01-01") },
    { keyA: new Date("2022-01-01") },
    { keyA: new Date("2021-01-01") },
    { keyA: null },
  ]);

  table.summarize({ columns: "keyA", datesToMs: true });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      count: 5,
      countDistinct: 3,
      countNull: 1,
      min: 1609459200000,
      max: 1672531200000,
      mean: 1640995200000,
      median: 1640995200000,
      sum: 6563980800000,
      skew: expect.closeTo(0, 9) as unknown,
      stdDev: 25749036176.13677,
      variance: 663012864000000000000,
    },
  ]);
  await sdb.close();
});

test("should summarize even with geometries", async () => {
  const sdb = new SimpleDB();
  const provinces = sdb.newTable();
  provinces.loadGeoData("test/geodata/files/CanadianProvincesAndTerritories.json");
  provinces.summarize({ columns: await provinces.getColumns() });

  const data = await provinces.getData();

  expect(data).toStrictEqual([
    {
      column: "geom",
      count: null,
      countDistinct: null,
      countNull: null,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "nameEnglish",
      count: 13,
      countDistinct: 13,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
    {
      column: "nameFrench",
      count: 13,
      countDistinct: 13,
      countNull: 0,
      min: null,
      max: null,
      mean: null,
      median: null,
      sum: null,
      skew: null,
      stdDev: null,
      variance: null,
    },
  ]);
  await sdb.close();
});

test.each<Parameters<SimpleTable["summarize"]>[0]>([
  { by: "team", stats: { TEAM: "sum" } },
  { by: ["team", "Team"], stats: "sum" },
  { columns: ["a", "b"], stats: { COLUMN: "sum" }, outputTable: true },
  { stats: ["count", "count"] },
])("rejects overlapping summary outputs (%j)", async (options) => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ a: 3, b: 1, team: "A" }]);
    await expect(table.summarize(options).run()).rejects.toThrow(
      /summarize\(\) output columns .* refer to the same column/,
    );
  } finally {
    await sdb.close();
  }
});

test("allows distinct non-ASCII statistic names with keepRows", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ value: 3, é: "source" }]);
    expect(
      await table.summarize({ columns: "value", stats: { É: "sum" }, keepRows: true }).getData(),
    ).toEqual([{ value: 3, é: "source", É: 3 }]);
  } finally {
    await sdb.close();
  }
});

test("ignores grouping columns regardless of case before reserving the column label", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ id: 1, amount: 2 }]);
    const summary = table.summarize({
      columns: ["amount", "ID"],
      by: "id",
      stats: { column: "sum" },
    });
    expect(await summary.getData()).toStrictEqual([{ id: 1, column: 2 }]);
  } finally {
    await sdb.close();
  }
});

test("deduplicates selected names before checking keepRows and resolves their input types", async () => {
  const sdb = new SimpleDB();
  try {
    const when = new Date("2025-01-01");
    const table = sdb.newTable().loadArray([{ id: 1, when }]);
    const summary = table.summarize({
      columns: ["ID", "WHEN", "when"],
      by: "id",
      stats: { first: "min" },
      datesToMs: true,
      keepRows: true,
      outputTable: true,
    });
    expect(await summary.getData()).toStrictEqual([{ id: 1, when, first: when.getTime() }]);
  } finally {
    await sdb.close();
  }
});

test("preserves source spelling in labels and keeps non-ASCII names distinct", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ État: 1, état: 2 }]);
    const summary = table.summarize({ columns: ["ÉTAT", "état", "État"], stats: "sum" });
    expect(await summary.getData()).toStrictEqual([
      { column: "État", sum: 1 },
      { column: "état", sum: 2 },
    ]);
  } finally {
    await sdb.close();
  }
});
