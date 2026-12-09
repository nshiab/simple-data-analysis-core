import { test, expect, vi } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should bind datetime formats containing apostrophes", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ date: "2010'-01-02" }]);
  table.convert({ date: "date" }, { datetimeFormat: "%Y'-%m-%d" });

  expect(await table.getData()).toStrictEqual([
    {
      date: new Date("2010-01-02T00:00:00.000Z"),
    },
  ]);
  await sdb.close();
});

test("should convert numbers to string", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData(["test/data/files/dataJustNumbers.csv"]);

  table.convert({ key1: "string" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: "1.3", key2: 2 },
    { key1: "3.0", key2: 15 },
    { key1: "8.5", key2: 10 },
    { key1: "1.0", key2: 154 },
  ]);
  await sdb.close();
});
test("should convert strings with comma as thousand separator to number", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([
    { key1: "1,000.3", key2: 2 },
    { key1: "3,000,000", key2: 15 },
    { key1: "8.5", key2: 10 },
    { key1: "1.0", key2: 154 },
  ]);

  table.convert({ key1: "number" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1000.3, key2: 2 },
    { key1: 3000000, key2: 15 },
    { key1: 8.5, key2: 10 },
    { key1: 1.0, key2: 154 },
  ]);
  await sdb.close();
});
test("should try to convert string to number", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData(["test/data/files/data.csv"], {
    allText: true,
  });

  table.convert({ key1: "integer" }, { strict: false });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1, key2: "2" },
    { key1: 3, key2: "coucou" },
    { key1: 8, key2: "10" },
    { key1: null, key2: "croissant" },
  ]);
  await sdb.close();
});

test("should convert string to float", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData(["test/data/files/dataJustNumbers.csv"]);
  table.convert({ key1: "string" }); // tested above

  table.convert({ key1: "float" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1.3, key2: 2 },
    { key1: 3, key2: 15 },
    { key1: 8.5, key2: 10 },
    { key1: 1, key2: 154 },
  ]);
  await sdb.close();
});

test("should convert string to integer", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData(["test/data/files/dataJustNumbers.csv"]);
  table.convert({ key2: "string" }); // tested above

  table.convert({ key2: "integer" });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1.3, key2: 2 },
    { key1: 3, key2: 15 },
    { key1: 8.5, key2: 10 },
    { key1: 1, key2: 154 },
  ]);
  await sdb.close();
});

test("should convert multiple columns in multiple types", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData(["test/data/files/dataJustNumbers.csv"]);
  table.convert({ key1: "string" });

  table.convert({
    key1: "float",
    key2: "string",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    { key1: 1.3, key2: "2" },
    { key1: 3, key2: "15" },
    { key1: 8.5, key2: "10" },
    { key1: 1, key2: "154" },
  ]);
  await sdb.close();
});

test("should convert date string to date", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv", {
    allText: true,
  });

  table.convert({
    date: "date",
    datetime: "datetime",
    datetimeWithMs: "datetime",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      date: new Date("2010-01-01T00:00:00.000Z"),
      datetime: new Date("2010-01-01T14:01:12.000Z"),
      datetimeWithMs: new Date("2010-01-01T14:12:12.014Z"),
      time: "14:12:12",
      timeMs: "14:12:12.014",
      weirdDatetime: "2010/01/01_14h_01min_12sec",
    },
    {
      date: new Date("2010-01-02T00:00:00.000Z"),
      datetime: new Date("2010-01-02T01:12:54.000Z"),
      datetimeWithMs: new Date("2010-01-02T01:12:54.955Z"),
      time: "01:12:54",
      timeMs: "01:12:54.955",
      weirdDatetime: "2010/01/02_01h_12min_54sec",
    },
    {
      date: new Date("2010-01-03T00:00:00.000Z"),
      datetime: new Date("2010-01-03T02:25:01.000Z"),
      datetimeWithMs: new Date("2010-01-03T02:25:01.111Z"),
      time: "02:25:01",
      timeMs: "02:25:01.111",
      weirdDatetime: "2010/01/03_02h_25min_54sec",
    },
    {
      date: new Date("2010-01-04T00:00:00.000Z"),
      datetime: new Date("2010-01-04T23:25:15.000Z"),
      datetimeWithMs: new Date("2010-01-04T12:01:15.123Z"),
      time: "12:01:15",
      timeMs: "12:01:15.123",
      weirdDatetime: "2010/01/04_23h_25min_15sec",
    },
  ]);
  await sdb.close();
});

test("should convert date and time strings to dates", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv", {
    allText: true,
  });

  table.convert({
    date: "date",
    datetime: "datetime",
    datetimeWithMs: "datetime",
    time: "time",
    timeMs: "time",
  });

  const types = await table.getTypes();

  expect(types).toStrictEqual({
    date: "DATE",
    datetime: "TIMESTAMP",
    datetimeWithMs: "TIMESTAMP",
    time: "TIME",
    timeMs: "TIME",
    weirdDatetime: "VARCHAR",
  });
  await sdb.close();
});

test("should convert date and time from string to date with a specific format", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv", {
    allText: true,
  });

  table.convert(
    { weirdDatetime: "time" },
    {
      datetimeFormat: "%Y/%m/%d_%Hh_%Mmin_%Ssec",
    },
  );
  table.selectColumns("weirdDatetime");
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      weirdDatetime: new Date("2010-01-01T14:01:12.000Z"),
    },
    {
      weirdDatetime: new Date("2010-01-02T01:12:54.000Z"),
    },
    {
      weirdDatetime: new Date("2010-01-03T02:25:54.000Z"),
    },
    {
      weirdDatetime: new Date("2010-01-04T23:25:15.000Z"),
    },
  ]);
  await sdb.close();
});

test("should convert dates to strings", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv", {
    allText: true,
  });

  table.convert({
    date: "date",
    datetime: "datetime",
    datetimeWithMs: "datetime",
    time: "time",
    timeMs: "time",
  });
  table.convert(
    { weirdDatetime: "time" },
    {
      datetimeFormat: "%Y/%m/%d_%Hh_%Mmin_%Ssec",
    },
  ); // tested above

  table.convert({
    date: "string",
    datetime: "string",
    datetimeWithMs: "string",
    time: "string",
    timeMs: "string",
    weirdDatetime: "string",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      date: "2010-01-01",
      datetime: "2010-01-01 14:01:12",
      datetimeWithMs: "2010-01-01 14:12:12.014",
      time: "14:12:12",
      timeMs: "14:12:12.014",
      weirdDatetime: "2010-01-01 14:01:12",
    },
    {
      date: "2010-01-02",
      datetime: "2010-01-02 01:12:54",
      datetimeWithMs: "2010-01-02 01:12:54.955",
      time: "01:12:54",
      timeMs: "01:12:54.955",
      weirdDatetime: "2010-01-02 01:12:54",
    },
    {
      date: "2010-01-03",
      datetime: "2010-01-03 02:25:01",
      datetimeWithMs: "2010-01-03 02:25:01.111",
      time: "02:25:01",
      timeMs: "02:25:01.111",
      weirdDatetime: "2010-01-03 02:25:54",
    },
    {
      date: "2010-01-04",
      datetime: "2010-01-04 23:25:15",
      datetimeWithMs: "2010-01-04 12:01:15.123",
      time: "12:01:15",
      timeMs: "12:01:15.123",
      weirdDatetime: "2010-01-04 23:25:15",
    },
  ]);
  await sdb.close();
});

test("should convert dates to strings with a specific format", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv");

  table.convert(
    {
      date: "string",
      datetime: "string",
      datetimeWithMs: "string",
    },
    {
      datetimeFormat: "%Y/%m/%d_%Hh_%Mmin_%Ssec",
    },
  );
  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      date: "2010/01/01_00h_00min_00sec",
      datetime: "2010/01/01_14h_01min_12sec",
      datetimeWithMs: "2010/01/01_14h_12min_12sec",
      time: "14:12:12",
      timeMs: "14:12:12.014",
      weirdDatetime: "2010/01/01_14h_01min_12sec",
    },
    {
      date: "2010/01/02_00h_00min_00sec",
      datetime: "2010/01/02_01h_12min_54sec",
      datetimeWithMs: "2010/01/02_01h_12min_54sec",
      time: "01:12:54",
      timeMs: "01:12:54.955",
      weirdDatetime: "2010/01/02_01h_12min_54sec",
    },
    {
      date: "2010/01/03_00h_00min_00sec",
      datetime: "2010/01/03_02h_25min_01sec",
      datetimeWithMs: "2010/01/03_02h_25min_01sec",
      time: "02:25:01",
      timeMs: "02:25:01.111",
      weirdDatetime: "2010/01/03_02h_25min_54sec",
    },
    {
      date: "2010/01/04_00h_00min_00sec",
      datetime: "2010/01/04_23h_25min_15sec",
      datetimeWithMs: "2010/01/04_12h_01min_15sec",
      time: "12:01:15",
      timeMs: "12:01:15.123",
      weirdDatetime: "2010/01/04_23h_25min_15sec",
    },
  ]);
  await sdb.close();
});

test("should convert numbers to booleans", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([{ key1: 0 }, { key1: 1 }]);

  table.convert({ key1: "boolean" });
  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: false }, { key1: true }]);
  await sdb.close();
});

test("should convert booleans to numbers", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadArray([{ key1: false }, { key1: true }]);

  table.convert({ key1: "number" });
  const data = await table.getData();

  expect(data).toStrictEqual([{ key1: 0 }, { key1: 1 }]);
  await sdb.close();
});
test("should convert dates and times to numbers (ms)", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv");

  table.convert({
    time: "time",
    timeMs: "time",
  });

  table.convert({
    date: "number",
    datetime: "number",
    datetimeWithMs: "number",
    time: "number",
    timeMs: "number",
  });
  table.selectColumns(["date", "datetime", "datetimeWithMs", "time", "timeMs"]);

  const data = await table.getData();
  expect(data).toStrictEqual([
    {
      date: 1262304000000,
      datetime: 1262354472000,
      datetimeWithMs: 1262355132014,
      time: 51132000,
      timeMs: 51132014,
    },
    {
      date: 1262390400000,
      datetime: 1262394774000,
      datetimeWithMs: 1262394774955,
      time: 4374000,
      timeMs: 4374955,
    },
    {
      date: 1262476800000,
      datetime: 1262485501000,
      datetimeWithMs: 1262485501111,
      time: 8701000,
      timeMs: 8701111,
    },
    {
      date: 1262563200000,
      datetime: 1262647515000,
      datetimeWithMs: 1262606475123,
      time: 43275000,
      timeMs: 43275123,
    },
  ]);
  await sdb.close();
});
test("should convert numbers (ms) to dates and time", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/dataDates.csv");

  table.convert({
    time: "time",
    timeMs: "time",
  });
  table.convert({
    date: "number",
    datetime: "number",
    datetimeWithMs: "number",
    time: "number",
    timeMs: "number",
  });
  table.convert({
    date: "date",
    datetime: "datetime",
    datetimeWithMs: "datetime",
    time: "time",
    timeMs: "time",
  });

  table.selectColumns(["date", "datetime", "datetimeWithMs", "time", "timeMs"]);

  const data = await table.getData();

  expect(data).toStrictEqual([
    {
      date: new Date("2010-01-01T00:00:00.000Z"),
      datetime: new Date("2010-01-01T14:01:12.000Z"),
      datetimeWithMs: new Date("2010-01-01T14:12:12.014Z"),
      time: "14:12:12",
      timeMs: "14:12:12.014",
    },
    {
      date: new Date("2010-01-02T00:00:00.000Z"),
      datetime: new Date("2010-01-02T01:12:54.000Z"),
      datetimeWithMs: new Date("2010-01-02T01:12:54.955Z"),
      time: "01:12:54",
      timeMs: "01:12:54.955",
    },
    {
      date: new Date("2010-01-03T00:00:00.000Z"),
      datetime: new Date("2010-01-03T02:25:01.000Z"),
      datetimeWithMs: new Date("2010-01-03T02:25:01.111Z"),
      time: "02:25:01",
      timeMs: "02:25:01.111",
    },
    {
      date: new Date("2010-01-04T00:00:00.000Z"),
      datetime: new Date("2010-01-04T23:25:15.000Z"),
      datetimeWithMs: new Date("2010-01-04T12:01:15.123Z"),
      time: "12:01:15",
      timeMs: "12:01:15.123",
    },
  ]);
  await sdb.close();
});

test("should convert a column with $ in its name", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ "$ value": 10 }, { "$ value": 20 }]);

  table.convert({
    "$ value": "string",
  });
  const data = await table.getData();

  expect(data).toStrictEqual([{ "$ value": "10.0" }, { "$ value": "20.0" }]);

  await sdb.close();
});

for (const [json, vector, geometry] of [
  ["JSON", "FLOAT[3]", "GEOMETRY('EPSG:4326')"],
  ["json", "float[3]", "geometry('EPSG:4326')"],
] as const) {
  test(`convert parses JSON, vector and WKT geometry text (${json})`, async () => {
    const sdb = new SimpleDB();
    try {
      const table = sdb
        .newTable()
        .loadArray([
          {
            details: '{"count":3}',
            embedding: "[0.25,0.5,0.75]",
            geom: "POINT (-73 45)",
          },
          { details: null, embedding: null, geom: null },
        ])
        .convert({ details: json, embedding: vector, geom: geometry });
      expect(await table.getTypes()).toStrictEqual({
        details: "JSON",
        embedding: "FLOAT[3]",
        geom: "GEOMETRY('EPSG:4326')",
      });
      const geo = await table.getGeoData();
      expect(geo).toStrictEqual({
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-73, 45] },
            properties: {
              details: '{"count":3}',
              embedding: [0.25, 0.5, 0.75],
            },
          },
          {
            type: "Feature",
            geometry: null,
            properties: { details: null, embedding: null },
          },
        ],
      });
      await table.convert({ embedding: "JSON" }).getTypes();
      table.convert({ details: "string", embedding: "FLOAT[3]" });
      expect(await table.getGeoData()).toStrictEqual(geo);
      expect((await table.getTypes()).details).toStrictEqual("VARCHAR");
    } finally {
      await sdb.close();
    }
  });
}

test("convert replaces invalid JSON, vector and geometry text with null in non-strict mode", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ details: "invalid", embedding: "[1,2]", geom: "invalid" }])
      .convert(
        {
          details: "JSON",
          embedding: "FLOAT[3]",
          geom: "GEOMETRY('EPSG:4326')",
        },
        { strict: false },
      );
    expect(await table.getGeoData()).toStrictEqual({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: null,
          properties: { details: null, embedding: null },
        },
      ],
    });
    expect(await table.getTypes()).toStrictEqual({
      details: "JSON",
      embedding: "FLOAT[3]",
      geom: "GEOMETRY('EPSG:4326')",
    });
  } finally {
    await sdb.close();
  }
});

for (const [type, value] of [
  ["JSON", "invalid"],
  ["FLOAT[3]", "[1,2]"],
  ["FLOAT[3]", "[1,bad,3]"],
  ["GEOMETRY('EPSG:4326')", "invalid"],
] as const) {
  test(`convert rejects invalid ${type} values and preserves existing data (${value})`, async () => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable().loadArray([{ value }]);
      await table.getData();
      table.convert({ value: type });
      await assertRejects(() => table.getTypes());
      expect(await table.getData()).toStrictEqual([{ value }]);
      expect(await table.getTypes()).toStrictEqual({ value: "VARCHAR" });
    } finally {
      await sdb.close();
    }
  });
}

test("convert casts numeric sources to decimals and uses the new types in a chain", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray(
        [
          { id: 1, cost: "9,007,199,254,740,993.015", units: 7, rate: 12.125 },
          { id: 2, cost: "-12.345", units: -7, rate: -12.125 },
          { id: 3, cost: "0", units: 0, rate: 0 },
          { id: 4, cost: null, units: null, rate: null },
        ],
        { columnTypes: { units: "INTEGER", rate: "DOUBLE" } },
      )
      .convert({ cost: "DECIMAL(19,3)", units: "decimal(8, 0)", rate: "decimal(8, 2)" })
      .convert({ cost: "DECIMAL(18,2)" })
      .sort({ id: "asc" });

    expect(await table.getTypes()).toMatchObject({
      cost: "DECIMAL(18,2)",
      units: "DECIMAL(8,0)",
      rate: "DECIMAL(8,2)",
    });
    expect(await table.getData()).toStrictEqual([
      { id: 1, cost: "9007199254740993.02", units: "7", rate: "12.13" },
      { id: 2, cost: "-12.35", units: "-7", rate: "-12.13" },
      { id: 3, cost: "0.00", units: "0", rate: "0.00" },
      { id: 4, cost: null, units: null, rate: null },
    ]);
  } finally {
    await sdb.close();
  }
});

test("convert keeps decimal arithmetic and exports exact", async () => {
  const sdb = new SimpleDB();
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const fraction = "0.1234567890123456789012345678901234567";
    const table = sdb
      .newTable("exact_costs")
      .loadArray([
        { cost: "0.1", fraction },
        { cost: "0.2", fraction: null },
      ])
      .convert({ cost: "DECIMAL(18,2)", fraction: "DECIMAL(38,37)" });

    expect(
      await sdb.customQuery(
        "SELECT SUM(cost) = 0.30::DECIMAL(18,2) AS exact, typeof(MAX(cost)) AS type FROM exact_costs",
        { returnData: true },
      ),
    ).toStrictEqual([{ exact: true, type: "DECIMAL(18,2)" }]);
    expect(await table.getDataAsCSV()).toContain(fraction);
    await table.log();
    expect(log.mock.calls.flat().join("\n")).toContain(fraction);

    const file = "test/output/converted-decimals.parquet";
    await table.writeData(file);
    const reloaded = sdb.newTable().loadData(file);
    expect(await reloaded.getTypes()).toStrictEqual({
      cost: "DECIMAL(18,2)",
      fraction: "DECIMAL(38,37)",
    });
    expect(await reloaded.getData()).toStrictEqual(await table.getData());
  } finally {
    log.mockRestore();
    await sdb.close();
  }
});

test("convert returns null for invalid or overflowing decimals in non-strict mode", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([
        { id: 1, cost: "bad" },
        { id: 2, cost: "999.995" },
        { id: 3, cost: "1.235" },
      ])
      .convert({ cost: "DECIMAL(5,2)" }, { strict: false })
      .sort({ id: "asc" });

    expect(await table.getData()).toStrictEqual([
      { id: 1, cost: null },
      { id: 2, cost: null },
      { id: 3, cost: "1.24" },
    ]);
  } finally {
    await sdb.close();
  }
});

test.each(["bad", "999.995"])(
  "convert rejects the invalid decimal value %s by default",
  async (cost) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable().loadArray([{ cost }]).convert({ cost: "DECIMAL(5,2)" });
      await expect(table.run()).rejects.toThrow("DECIMAL(5,2)");
    } finally {
      await sdb.close();
    }
  },
);

test.each([
  "DECIMAL",
  "DECIMAL(18)",
  "DECIMAL(0,0)",
  "DECIMAL(39,2)",
  "DECIMAL(5,6)",
  "DECIMAL(5,-1)",
  "DECIMAL(5.5,2)",
  "DECIMAL(5,2.0)",
  "DECIMAL(5,2)[]",
  "DECIMAL(5,2) GEOMETRY('EPSG:4326')",
])("convert rejects the decimal type %s even in non-strict mode", async (type) => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ cost: "1" }]);
    const target = type as Parameters<typeof table.convert>[0][string];
    table.convert({ cost: target }, { strict: false });
    await expect(table.getTypes()).rejects.toThrow("Invalid decimal type");
  } finally {
    await sdb.close();
  }
});
