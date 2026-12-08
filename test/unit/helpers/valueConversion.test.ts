import { DuckDBTimestampTZValue } from "@duckdb/node-api";
import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

// Pins the conversion of DuckDB values to JS values on the read path
// for all the types SDA can emit, including NULLs, NaN, ±Infinity and
// the timezone behavior of dates.

const allTypesQuery = `SELECT
  true AS bool,
  1::TINYINT AS tiny,
  2::SMALLINT AS small,
  3::INTEGER AS integ,
  4::BIGINT AS big,
  9007199254740991::HUGEINT AS huge,
  5::UBIGINT AS ubig,
  1.5::FLOAT AS flt,
  2.5::DOUBLE AS dbl,
  'NaN'::DOUBLE AS nan,
  'Infinity'::DOUBLE AS inf,
  '-Infinity'::DOUBLE AS ninf,
  123.456::DECIMAL(18,3) AS dec,
  'hello' AS varch,
  '' AS emptyStr,
  DATE '2020-01-15' AS dt,
  TIMESTAMP '2020-01-15 14:30:45.123456' AS ts,
  TIME '14:30:45' AS tm,
  INTERVAL 2 MONTH + INTERVAL 3 DAY + INTERVAL 4 SECOND AS itv,
  '550e8400-e29b-41d4-a716-446655440000'::UUID AS uuid,
  'abc'::BLOB AS blob,
  [1, 2, 3] AS intList,
  ['a', 'b'] AS strList,
  [4::BIGINT, 5::BIGINT] AS bigList,
  {'a': 1, 'b': 'x'} AS strct,
  MAP {'k': 1} AS mp,
  [1.0, 2.0]::FLOAT[2] AS fltArr,
  [1.0, 2.0]::FLOAT[] AS fltList,
  [1.0, 2.0]::DOUBLE[] AS dblList,
  NULL::INTEGER AS nullInt,
  NULL::DATE AS nullDate,
  NULL::TIMESTAMP AS nullTs,
  NULL::BIGINT AS nullBig,
  NULL::DOUBLE AS nullDbl,
  NULL::VARCHAR AS nullStr,
  NULL::BOOLEAN AS nullBool`;

const expectedAllTypesRow = {
  bool: true,
  tiny: 1,
  small: 2,
  integ: 3,
  big: 4,
  huge: 9007199254740991,
  ubig: 5,
  flt: 1.5,
  dbl: 2.5,
  nan: "NaN",
  inf: "Infinity",
  ninf: "-Infinity",
  dec: "123.456",
  varch: "hello",
  emptyStr: "",
  dt: new Date("2020-01-15T00:00:00.000Z"),
  ts: new Date("2020-01-15T14:30:45.123Z"), // truncated to milliseconds
  tm: "14:30:45",
  itv: { months: 2, days: 3, micros: "4000000" },
  uuid: "550e8400-e29b-41d4-a716-446655440000",
  blob: "abc",
  intList: [1, 2, 3],
  strList: ["a", "b"],
  bigList: ["4", "5"],
  strct: { a: 1, b: "x" },
  mp: [{ key: "k", value: 1 }],
  fltArr: [1, 2],
  fltList: [1, 2],
  dblList: [1, 2],
  nullInt: null,
  nullDate: null,
  nullTs: null,
  nullBig: null,
  nullDbl: null,
  nullStr: null,
  nullBool: null,
};

test("should convert all DuckDB types read from a table", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("allTypes");
  await sdb.customQuery(`CREATE OR REPLACE TABLE "allTypes" AS ${allTypesQuery}`);
  const rows = await table.getData();
  expect(rows).toStrictEqual([expectedAllTypesRow]);
  await sdb.close();
});

test("should keep TIMESTAMP WITH TIME ZONE values as strings", async () => {
  const sdb = new SimpleDB();
  await sdb.customQuery(`SET TimeZone='UTC'`);
  const table = sdb.newTable("tstz");
  await sdb.customQuery(
    `CREATE OR REPLACE TABLE "tstz" AS SELECT TIMESTAMPTZ '2020-01-15 14:30:45' AS tstz`,
  );
  const rows = await table.getData();
  expect(rows).toStrictEqual([{ tstz: "2020-01-15 14:30:45+00" }]);
  await sdb.close();
});

test("should use UTC for TIMESTAMPTZ values", async () => {
  const sdb = new SimpleDB();
  const rows = await sdb.customQuery(
    `SELECT
      current_setting('TimeZone') AS timezone,
      TIMESTAMPTZ '2024-04-07 13:14:15.123456+00' AS timestamp,
      [TIMESTAMPTZ '2024-04-07 13:14:15.123456+00'] AS timestamps`,
    { returnData: true },
  );
  expect(rows).toStrictEqual([
    {
      timezone: "UTC",
      timestamp: "2024-04-07 13:14:15.123456+00",
      timestamps: ["2024-04-07 13:14:15.123456+00"],
    },
  ]);

  const stringTable = sdb.newTable();
  stringTable.loadArray([{ timestamp: "2024-04-07 13:14:15.123456" }]);
  stringTable.convert({ timestamp: "datetimeTz" });
  expect(await stringTable.getData()).toStrictEqual([
    {
      timestamp: "2024-04-07 13:14:15.123456+00",
    },
  ]);

  const date = new Date("2024-04-07T13:14:15.123Z");
  const dateTable = sdb.newTable();
  dateTable.loadArray([{ timestamp: date }]);
  expect(await dateTable.getData()).toStrictEqual([{ timestamp: date }]);
  await sdb.close();
});

test("should preserve UTC and nanosecond precision for TIMESTAMPTZ_NS values", async () => {
  const sdb = new SimpleDB();
  const previousOffset = DuckDBTimestampTZValue.timezoneOffsetInMinutes;
  try {
    DuckDBTimestampTZValue.timezoneOffsetInMinutes = -300;
    const rows = await sdb.customQuery(
      `SELECT
        TIMESTAMPTZ_NS '2024-04-07 13:14:15.123456789+00' AS timestamp,
        {'timestamps': [timestamp, TIMESTAMPTZ_NS '1969-12-31 23:59:59.999999999+00', NULL]} AS nested,
        TIMESTAMPTZ_NS 'infinity' AS infinity,
        TIMESTAMPTZ_NS '-infinity' AS negativeInfinity,
        NULL::TIMESTAMPTZ_NS AS missing`,
      { returnData: true },
    );
    expect(rows).toStrictEqual([
      {
        timestamp: "2024-04-07 13:14:15.123456789+00",
        nested: {
          timestamps: [
            "2024-04-07 13:14:15.123456789+00",
            "1969-12-31 23:59:59.999999999+00",
            null,
          ],
        },
        infinity: "infinity",
        negativeInfinity: "-infinity",
        missing: null,
      },
    ]);
  } finally {
    DuckDBTimestampTZValue.timezoneOffsetInMinutes = previousOffset;
    await sdb.close();
  }
});

test("should convert dates and timestamps as UTC", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("dates");
  await sdb.customQuery(
    `CREATE OR REPLACE TABLE "dates" AS SELECT
      DATE '2020-01-15' AS dt,
      DATE '1969-12-31' AS dtBeforeEpoch,
      TIMESTAMP '2020-01-15 14:30:45' AS ts,
      TIMESTAMP '1969-12-31 23:59:59.999999' AS tsBeforeEpoch`,
  );
  const rows = await table.getData();
  expect(rows[0].dt).toStrictEqual(new Date(Date.UTC(2020, 0, 15)));
  expect(rows[0].dtBeforeEpoch).toStrictEqual(new Date(Date.UTC(1969, 11, 31)));
  expect(rows[0].ts).toStrictEqual(new Date(Date.UTC(2020, 0, 15, 14, 30, 45)));
  // Sub-millisecond precision is truncated toward the past
  expect(rows[0].tsBeforeEpoch).toStrictEqual(new Date(Date.UTC(1969, 11, 31, 23, 59, 59, 999)));
  await sdb.close();
});

test("should return an empty array for an empty result", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("empty");
  await sdb.customQuery(`CREATE OR REPLACE TABLE "empty" AS SELECT 1 AS a WHERE false`);
  const rows = await table.getData();
  expect(rows).toStrictEqual([]);
  await sdb.close();
});

test("should convert computed values from a SimpleDB custom query", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("computedSource");
  table.loadArray([
    { category: "a", value: 10 },
    { category: "b", value: 20 },
    { category: "b", value: 30 },
  ]);
  await sdb.customQuery(
    `CREATE OR REPLACE TABLE "computedSource2" AS SELECT category, value, DATE '2020-01-15' AS dt FROM "computedSource"`,
  );

  // Computed columns are not part of any table schema: their types now
  // come from the query result itself, so counts are numbers and
  // dates are Date objects even here.
  const data = await sdb.customQuery(
    `SELECT count(*) AS cnt, max(dt) AS maxDate, sum(value)::BIGINT AS sumValue FROM "computedSource2"`,
    { returnData: true },
  );
  expect(data).toStrictEqual([
    {
      cnt: 3,
      maxDate: new Date("2020-01-15T00:00:00.000Z"),
      sumValue: 60,
    },
  ]);
  await sdb.close();
});

test("should convert computed columns not present in any table schema", async () => {
  const sdb = new SimpleDB({ expressionSyntax: "sql" });
  const table = sdb.newTable("computedCols");
  table.loadArray([
    { category: "a", value: 10 },
    { category: "b", value: 20 },
  ]);
  const data = await sdb.customQuery(
    `SELECT category || '!' AS exclaimed, count(*)::BIGINT AS cnt FROM "computedCols" GROUP BY category ORDER BY category`,
    { returnData: true, table: "computedCols" },
  );
  expect(data).toStrictEqual([
    { exclaimed: "a!", cnt: 1 },
    { exclaimed: "b!", cnt: 1 },
  ]);
  await sdb.close();
});

test("should keep duplicate column names in results by suffixing them", async () => {
  const sdb = new SimpleDB();
  // The old JSON-based read path silently kept only one of the duplicated
  // columns. The typed read path deduplicates the names instead.
  const data = await sdb.customQuery(`SELECT 1 AS a, 2 AS a, 3 AS b`, { returnData: true });
  expect(data).toStrictEqual([{ a: 1, "a:1": 2, b: 3 }]);
  await sdb.close();
});

for (const type of ["BIGINT", "UBIGINT", "HUGEINT", "UHUGEINT"]) {
  test(`${type}: safe numbers, unsafe errors, exact nested strings`, async () => {
    const sdb = new SimpleDB();
    try {
      const minimum = type.startsWith("U") ? 0 : Number.MIN_SAFE_INTEGER;
      const table = sdb.newTable("integers");
      await sdb.customQuery(`CREATE TABLE integers AS SELECT
        ${minimum}::${type} AS minimum, 9007199254740991::${type} AS maximum,
        NULL::${type} AS missing,
        [42::${type}, 9007199254740993::${type}, NULL] AS items,
        {'id': 9007199254740993::${type}, 'count': 2::INTEGER} AS nested`);
      expect(await table.getData()).toStrictEqual([
        {
          minimum,
          maximum: Number.MAX_SAFE_INTEGER,
          missing: null,
          items: ["42", "9007199254740993", null],
          nested: { id: "9007199254740993", count: 2 },
        },
      ]);
      const unsafe = type.startsWith("U")
        ? ["9007199254740992", "9007199254740993"]
        : ["9007199254740992", "9007199254740993", "-9007199254740992", "-9007199254740993"];
      for (const value of unsafe) {
        await sdb.customQuery(`CREATE OR REPLACE TABLE integers AS SELECT ${value}::${type} AS id`);
        for (const read of [() => table.getData(), () => table.log(), () => table.logBottom()]) {
          await assertRejects(read, Error, 'Column "id" of table "integers"');
        }
        await assertRejects(() => table.getData(), Error, "safe integer range");
        expect(
          await sdb.customQuery("SELECT id::VARCHAR AS id FROM integers", {
            returnData: true,
          }),
        ).toStrictEqual([{ id: value }]);
      }
    } finally {
      await sdb.close();
    }
  });
}
