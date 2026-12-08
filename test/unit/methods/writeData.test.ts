import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

import SimpleDB from "../../../src/class/SimpleDB.ts";

const output = "./test/output/";
if (!existsSync(output)) {
  mkdirSync(output);
}

const expectedData = [
  { key1: "1", key2: "2" },
  { key1: "3", key2: "coucou" },
  { key1: "8", key2: "10" },
  { key1: "brioche", key2: "croissant" },
];

test("should write a csv file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}test.csv`);

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}test.csv`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should preserve an existing csv file when writing its replacement fails", async () => {
  const sdb = new SimpleDB();
  try {
    const file = `${output}overwrite.csv`;
    await sdb
      .newTable()
      .loadArray([{ value: "previous export" }])
      .writeData(file);
    const previous = readFileSync(file);

    await sdb.customQuery(`
      CREATE VIEW broken_export AS
      SELECT CASE WHEN i = 9999 THEN error('intentional csv write failure') ELSE i::VARCHAR END AS value
      FROM range(10000) AS rows(i)
    `);
    const replacement = sdb.newTable("broken_export");
    await expect(replacement.writeData(file)).rejects.toThrow("intentional csv write failure");
    expect(readFileSync(file)).toStrictEqual(previous);
  } finally {
    await sdb.close();
  }
});

test("should distinguish null from numeric zero in csv output", async () => {
  const sdb = new SimpleDB();
  try {
    const file = `${output}missing.csv`;
    await sdb
      .newTable()
      .loadArray([
        { date: "2001-01-01", precipitation: null },
        { date: "2001-01-02", precipitation: 0 },
      ])
      .writeData(file);

    expect(readFileSync(file, "utf8")).toBe("date,precipitation\n2001-01-01,\n2001-01-02,0.0\n");
  } finally {
    await sdb.close();
  }
});

test("should write a csv file and create the path if it doesn't exist", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}subfolderData/test.csv`);

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}subfolderData/test.csv`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should write a compressed csv file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}test.csv`, {
    compression: true,
  });

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}test.csv.gz`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should write a json file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}test.json`);

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}test.json`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});
test("should write a json file with dates", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([
    { key1: new Date("2025-01-01T01:23:10.987Z") },
    {
      key1: new Date("2025-04-08T14:09:24.155Z"),
    },
  ]);

  await table.writeData(`${output}date-test.json`, { formatDates: true });

  // We test the content of the file
  const tableCheck: unknown = JSON.parse(readFileSync(`${output}date-test.json`, "utf-8"));

  expect(tableCheck).toStrictEqual([
    { key1: "2025-01-01T01:23:10.987Z" },
    { key1: "2025-04-08T14:09:24.155Z" },
  ]);
  await sdb.close();
});
test("should write a json file with dates and keep the original table unchanged", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  const originalData = [
    { key1: new Date("2025-01-01T01:23:10.987Z") },
    {
      key1: new Date("2025-04-08T14:09:24.155Z"),
    },
  ];
  table.loadArray(originalData);

  await table.writeData(`${output}date-test.json`);

  const tableData = await table.getData();

  expect(tableData).toStrictEqual(originalData);
  await sdb.close();
});
test("should write a compressed json file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}test.json`, {
    compression: true,
  });

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}test.json.gz`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should write a parquet file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}test.parquet`);

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}test.parquet`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should write a compressed parquet file", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}testCompressed.parquet`, {
    compression: true,
  });

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData([`${output}testCompressed.parquet`]);
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("writes Hive-partitioned Parquet with partition columns stored in each file", async () => {
  const sdb = new SimpleDB();
  try {
    const file = `${output}dotted.parent/orders's.parquet`;
    const rows = [
      { id: 1, year: 2025, 'region "code"': "a/b" },
      { id: 2, year: 2025, 'region "code"': "002" },
      { id: 3, year: 2026, 'region "code"': null },
    ];
    await sdb
      .newTable()
      .loadArray(rows, { columnTypes: { year: "INTEGER" } })
      .writeData(file, {
        partitionBy: ["year", 'region "code"'],
      });
    expect(readdirSync(join(file, "year=2025")).sort()).toEqual([
      "region%20%22code%22=002",
      "region%20%22code%22=a%2Fb",
    ]);
    expect(readdirSync(join(file, "year=2026"))).toEqual([
      "region%20%22code%22=__HIVE_DEFAULT_PARTITION__",
    ]);
    expect(
      await sdb.customQuery(
        `SELECT * FROM read_parquet('${file.replaceAll("'", "''")}/**/*.parquet', hive_partitioning=false) ORDER BY id`,
        { returnData: true },
      ),
    ).toStrictEqual(rows);
  } finally {
    await sdb.close();
  }
});

test.each(["csv", "json"] as const)(
  "writes compressed partitioned %s with formatted dates",
  async (format) => {
    const sdb = new SimpleDB();
    try {
      const file = `${output}partitioned.${format}`;
      const table = sdb.newTable().loadArray([{ day: new Date("2025-04-08T14:09:24.155Z") }]);
      await table.writeData(file, { compression: true, formatDates: true, partitionBy: ["day"] });
      const [partition] = readdirSync(file);
      const [dataFile] = readdirSync(join(file, partition));
      expect(dataFile.endsWith(`.${format}.gz`)).toBe(true);
      const text = gunzipSync(readFileSync(join(file, partition, dataFile))).toString("utf8");
      expect(text).toContain("2025-04-08T14:09:24.155Z");
    } finally {
      await sdb.close();
    }
  },
);

test("rejects an existing partitioned destination and incompatible options", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ year: 2025 }]);
    const directory = `${output}existing.parquet`;
    mkdirSync(directory);
    writeFileSync(join(directory, "keep.txt"), "previous data");
    await expect(table.writeData(directory, { partitionBy: ["year"] })).rejects.toThrow(
      "already exists",
    );
    expect(readdirSync(directory)).toEqual(["keep.txt"]);
    expect(readFileSync(join(directory, "keep.txt"), "utf8")).toBe("previous data");

    await expect(
      table.writeData(`${output}invalid.sqlite`, { partitionBy: ["year"] }),
    ).rejects.toThrow("requires a local .csv, .json, or .parquet path");
    await expect(
      table.writeData(`${output}invalid.json`, { partitionBy: ["year"], dataAsArrays: true }),
    ).rejects.toThrow("cannot combine partitionBy with dataAsArrays");
    await expect(
      table.writeData(`${output}invalid.parquet`, { partitionBy: ["year", "YEAR"] }),
    ).rejects.toThrow("distinct column names");
    await expect(table.writeData(`${output}invalid.parquet`, { partitionBy: [] })).rejects.toThrow(
      "nonempty list",
    );
  } finally {
    await sdb.close();
  }
});

test("cleans up partitioned exports that fail or have no rows", async () => {
  const sdb = new SimpleDB();
  try {
    const parent = `${output}failed-partitions`;
    await sdb.customQuery(`
      CREATE VIEW broken_partitions AS
      SELECT i % 3 AS part, CASE WHEN i = 9999 THEN error('intentional partition write failure') ELSE i END AS value
      FROM range(10000) AS rows(i)
    `);
    const broken = sdb.newTable("broken_partitions");
    await expect(
      broken.writeData(`${parent}/broken.parquet`, { partitionBy: ["part"] }),
    ).rejects.toThrow("intentional partition write failure");
    const empty = sdb
      .newTable()
      .loadArray([{ part: 1 }])
      .filter("FALSE");
    await expect(
      empty.writeData(`${parent}/empty.parquet`, { partitionBy: ["part"] }),
    ).rejects.toThrow("empty table");
    expect(readdirSync(parent)).toEqual([]);
  } finally {
    await sdb.close();
  }
});

test("publishes only one complete dataset when writes race for a new path", async () => {
  const first = new SimpleDB();
  const second = new SimpleDB();
  try {
    const parent = `${output}racing-partitions`;
    const file = `${parent}/result.parquet`;
    const outcomes = await Promise.allSettled([
      first
        .newTable()
        .loadArray([{ part: "a" }, { part: "b" }])
        .writeData(file, { partitionBy: ["part"] }),
      second
        .newTable()
        .loadArray([{ part: "c" }, { part: "d" }])
        .writeData(file, { partitionBy: ["part"] }),
    ]);
    expect(outcomes.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
    const reason: unknown = outcomes.find((outcome) => outcome.status === "rejected")?.reason;
    expect(reason).toBeInstanceOf(Error);
    expect((reason as Error).message).toContain("already exists");
    expect(readdirSync(parent)).toEqual(["result.parquet"]);
    expect(readdirSync(file).sort()).toEqual(
      outcomes[0].status === "fulfilled" ? ["part=a", "part=b"] : ["part=c", "part=d"],
    );
  } finally {
    await Promise.all([first.close(), second.close()]);
  }
});

test("should write a file at the root", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`testRoot.csv`);

  // We test the content of the file
  const tableCheck = sdb.newTable();
  tableCheck.loadData("testRoot.csv");
  const data = await tableCheck.getData();

  expect(data).toStrictEqual(expectedData);
  await sdb.close();
});

test("should write data as arrays", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData("test/data/files/data.csv");
  await table.writeData(`${output}testRootArrays.json`, {
    dataAsArrays: true,
  });

  // We test the content of the file
  const data: unknown = JSON.parse(readFileSync(`${output}testRootArrays.json`, "utf-8"));

  expect(data).toStrictEqual({
    key1: ["1", "3", "8", "brioche"],
    key2: ["2", "coucou", "10", "croissant"],
  });
  await sdb.close();
});
for (const extension of ["db", "sqlite"]) {
  test(`should round-trip exported ${extension} data`, async () => {
    const source = new SimpleDB();
    const destination = new SimpleDB();
    try {
      const rows = [
        { id: 1, name: "Alice" },
        { id: 2, name: null },
      ];
      await source.newTable("exported").loadArray(rows).writeData(`${output}data.${extension}`);
      await source.close();
      await destination.loadDB(`${output}data.${extension}`);
      const table = await destination.getTable("exported");
      expect(await table.sort({ id: "asc" }).getData()).toStrictEqual(rows);
    } finally {
      await source.close();
      await destination.close();
    }
  });
}

test("writeData should throw an error when there is a geometry column and suggest using writeGeoData", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadGeoData("test/geodata/files/polygons.geojson");

  await assertRejects(
    async () => {
      await table.writeData("${output}test.csv");
    },
    Error,
    "Table contains geometry columns. Use writeGeoData() instead.",
  );

  await sdb.close();
});
