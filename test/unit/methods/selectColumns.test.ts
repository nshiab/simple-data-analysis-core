import { test, expect } from "vite-plus/test";
import { assertRejects } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should throw when a column to select does not exist", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/employees.csv"]);

  table.selectColumns(["Name", "nope"]);

  await assertRejects(() => table.getData());

  await sdb.close();
});

test("a missing column cannot resolve to the previous step's SQL alias", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ id: 3 }])
      .addColumn("amount", "integer", "2")
      .selectColumns("s1")
      .addColumn("s1", "integer", "3");
    await expect(table.run()).rejects.toThrow('selectColumns() the column "s1" does not exist');
  } finally {
    await sdb.close();
  }
});

test("a missing top-level column cannot read a JSON property through a query alias", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable("items")
      .loadArray([{ id: 2, s1: { missing: 42 } }], { columnTypes: { s1: "JSON" } })
      .addColumn("temp", "integer", "3")
      .selectColumns("missing")
      .addColumn("missing", "integer", "3");
    await expect(table.run()).rejects.toThrow(
      'selectColumns() the column "missing" does not exist',
    );
  } finally {
    await sdb.close();
  }
});

test("a missing column cannot read a struct field through the table name", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE items AS SELECT {missing: 42} AS items, 2 AS id");
    const table = sdb.newTable("items").selectColumns(["id", "missing"]);
    await expect(table.run()).rejects.toThrow(/"missing"/);
  } finally {
    await sdb.close();
  }
});

test("checks names in one query and preserves requested order on a materialized table", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("items").loadArray([{ id: 1, "it's": 2, 'a"b': 3 }]);
    await table.run();
    const queries: string[] = [];
    const original = table.runQuery;
    table.runQuery = (...args) => {
      queries.push(args[0]);
      return original(...args);
    };
    await table.selectColumns(['A"b', "IT'S", "id"]).run();
    expect(queries).toHaveLength(1);
    expect(await table.getColumns()).toStrictEqual(['a"b', "it's", "id"]);
  } finally {
    await sdb.close();
  }
});

test.each([true, false])(
  "keeps names with and without a leading byte order mark distinct (cached schema: %s)",
  async (cached) => {
    const sdb = new SimpleDB();
    try {
      await sdb.customQuery('CREATE TABLE input AS SELECT 42 AS "\uFEFFkey"');
      const table = sdb.newTable("input");
      if (cached) table.addColumn("n", "integer", "2");
      const data = await table
        .selectColumns("\uFEFFkey")
        .addColumn("key", "integer", "3")
        .getData();
      expect(data).toEqual([{ "\uFEFFkey": 42, key: 3 }]);
    } finally {
      await sdb.close();
    }
  },
);

test("does not confuse a leading byte order mark with the name of a query alias", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery('CREATE TABLE input AS SELECT 42 AS "\uFEFFs1"');
    const table = sdb.newTable("input").addColumn("n", "integer", "2").selectColumns("s1");
    await expect(table.run()).rejects.toThrow('selectColumns() the column "s1" does not exist');
  } finally {
    await sdb.close();
  }
});

test("selects real columns matching a SQL alias or containing quotes", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable('items"table')
      .loadArray([{ S1: 3, 'a"b': 4 }])
      .addColumn("amount", "integer", "2")
      .selectColumns(["s1", 'a"b']);
    expect(await table.getData()).toStrictEqual([{ S1: 3, 'a"b': 4 }]);
  } finally {
    await sdb.close();
  }
});

test("should return one column", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/employees.csv"]);

  table.selectColumns("Name");
  const data = await table.getData();

  expect(data).toStrictEqual([
    { Name: "OConnell, Donald" },
    { Name: "OConnell, Donald" },
    { Name: "Grant, Douglas" },
    { Name: null },
    { Name: "Hartstein, Michael" },
    { Name: "Fay, Pat" },
    { Name: "Mavris, Susan" },
    { Name: "NaN" },
    { Name: "Higgins, Shelley" },
    { Name: "null" },
    { Name: "King, Steven" },
    { Name: "Kochhar, Neena" },
    { Name: "De Haan, Lex" },
    { Name: "Hunold, Alexander" },
    { Name: "Ernst, Bruce" },
    { Name: "Austin, David" },
    { Name: "Pataballa, Valli" },
    { Name: "Lorentz, Diana" },
    { Name: "Greenberg, Nancy" },
    { Name: "Faviet, Daniel" },
    { Name: "Chen, John" },
    { Name: "Sciarra, Ismael" },
    { Name: "Urman, Jose Manuel" },
    { Name: "Popp, Luis" },
    { Name: "Raphaely, Den" },
    { Name: "Khoo, Alexander" },
    { Name: "Baida, Shelli" },
    { Name: "Tobias, Sigal" },
    { Name: "Himuro, Guy" },
    { Name: "Colmenares, Karen" },
    { Name: "Weiss, Matthew" },
    { Name: "Fripp, Adam" },
    { Name: "Kaufling, Payam" },
    { Name: "Vollman, Shanta" },
    { Name: "Mourgos, Kevin" },
    { Name: "Nayer, Julia" },
    { Name: "Mikkilineni, Irene" },
    { Name: "Landry, James" },
    { Name: "Markle, Steven" },
    { Name: "Bissot, Laura" },
    { Name: "Atkinson, Mozhe" },
    { Name: "Marlow, James" },
    { Name: "Olson, TJ" },
    { Name: "undefined" },
    { Name: "Rogers, Michael" },
    { Name: "Gee, Ki" },
    { Name: "Philtanker, Hazel" },
    { Name: "Ladwig, Renske" },
    { Name: "Stiles, Stephen" },
    { Name: "Seo, John" },
    { Name: "Patel, Joshua" },
  ]);

  await sdb.close();
});

test("should return one column with spaces in its name", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/employees.csv"]);

  table.selectColumns("Department or unit");
  const data = await table.getData();

  expect(data).toStrictEqual([
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "10" },
    { "Department or unit": "20" },
    { "Department or unit": "20" },
    { "Department or unit": "40" },
    { "Department or unit": "xyz" },
    { "Department or unit": "110" },
    { "Department or unit": "110" },
    { "Department or unit": "90" },
    { "Department or unit": "90" },
    { "Department or unit": "90" },
    { "Department or unit": "60" },
    { "Department or unit": "60" },
    { "Department or unit": "null" },
    { "Department or unit": "60" },
    { "Department or unit": "60" },
    { "Department or unit": "100" },
    { "Department or unit": "100" },
    { "Department or unit": "100" },
    { "Department or unit": "100" },
    { "Department or unit": "100" },
    { "Department or unit": "100" },
    { "Department or unit": "30" },
    { "Department or unit": "30" },
    { "Department or unit": "30" },
    { "Department or unit": null },
    { "Department or unit": "30" },
    { "Department or unit": "30" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "undefined" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "null" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "NaN" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
    { "Department or unit": "50" },
  ]);

  await sdb.close();
});

test("should return multiple columns", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadData(["test/data/files/employees.csv"]);

  table.selectColumns(["Name", "Salary"]);
  const data = await table.getData();

  expect(data).toStrictEqual([
    { Name: "OConnell, Donald", Salary: "2600" },
    { Name: "OConnell, Donald", Salary: "2600" },
    { Name: "Grant, Douglas", Salary: "NaN" },
    { Name: null, Salary: "4400" },
    { Name: "Hartstein, Michael", Salary: "13000" },
    { Name: "Fay, Pat", Salary: "6000" },
    { Name: "Mavris, Susan", Salary: "6500" },
    { Name: "NaN", Salary: "10000" },
    { Name: "Higgins, Shelley", Salary: "12008" },
    { Name: "null", Salary: "8300" },
    { Name: "King, Steven", Salary: "24000" },
    { Name: "Kochhar, Neena", Salary: "&6%" },
    { Name: "De Haan, Lex", Salary: "17000" },
    { Name: "Hunold, Alexander", Salary: "9000" },
    { Name: "Ernst, Bruce", Salary: "6000" },
    { Name: "Austin, David", Salary: "4800" },
    { Name: "Pataballa, Valli", Salary: null },
    { Name: "Lorentz, Diana", Salary: "4200" },
    { Name: "Greenberg, Nancy", Salary: "12008" },
    { Name: "Faviet, Daniel", Salary: "9000" },
    { Name: "Chen, John", Salary: "8200" },
    { Name: "Sciarra, Ismael", Salary: "7700" },
    { Name: "Urman, Jose Manuel", Salary: "7800" },
    { Name: "Popp, Luis", Salary: "6900" },
    { Name: "Raphaely, Den", Salary: "11000" },
    { Name: "Khoo, Alexander", Salary: "3100" },
    { Name: "Baida, Shelli", Salary: "2900" },
    { Name: "Tobias, Sigal", Salary: "2800" },
    { Name: "Himuro, Guy", Salary: "2600" },
    { Name: "Colmenares, Karen", Salary: "2500" },
    { Name: "Weiss, Matthew", Salary: "8000" },
    { Name: "Fripp, Adam", Salary: "8200" },
    { Name: "Kaufling, Payam", Salary: "7900" },
    { Name: "Vollman, Shanta", Salary: "6500" },
    { Name: "Mourgos, Kevin", Salary: "5800" },
    { Name: "Nayer, Julia", Salary: "3200" },
    { Name: "Mikkilineni, Irene", Salary: "2700" },
    { Name: "Landry, James", Salary: "2400" },
    { Name: "Markle, Steven", Salary: "2200" },
    { Name: "Bissot, Laura", Salary: "3300" },
    { Name: "Atkinson, Mozhe", Salary: "undefined" },
    { Name: "Marlow, James", Salary: "2500" },
    { Name: "Olson, TJ", Salary: "2100" },
    { Name: "undefined", Salary: "3300" },
    { Name: "Rogers, Michael", Salary: "2900" },
    { Name: "Gee, Ki", Salary: "2400" },
    { Name: "Philtanker, Hazel", Salary: "2200" },
    { Name: "Ladwig, Renske", Salary: "3600" },
    { Name: "Stiles, Stephen", Salary: "3200" },
    { Name: "Seo, John", Salary: "2700" },
    { Name: "Patel, Joshua", Salary: "2500" },
  ]);

  await sdb.close();
});

test("rejects duplicate projections even if casing differs", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ id: 1 }]);
    await expect(table.selectColumns(["id", "ID"]).run()).rejects.toThrow(
      'selectColumns() output columns "id" and "ID" refer to the same column',
    );
  } finally {
    await sdb.close();
  }
});

test("case-insensitive selection keeps the original name in a queued schema", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ id: 1 }])
      .addColumn("amount", "integer", "2")
      .selectColumns("ID")
      .addColumn("id", "integer", "3");
    await expect(table.run()).rejects.toThrow('addColumn() the column "id" already exists');
  } finally {
    await sdb.close();
  }
});
