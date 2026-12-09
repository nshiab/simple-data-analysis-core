import { expect, test } from "vite-plus/test";
import SimpleDB from "../../../src/class/SimpleDB.ts";

test("searchText keeps rows with a phrase in any text column", async () => {
  const sdb = new SimpleDB();
  try {
    const records = [
      { id: 1, title: "City Council votes", details: null, total: 10 },
      { id: 2, title: null, details: "notes from city council", total: 20 },
      { id: 3, title: "council", details: "city", total: 30 },
      { id: 4, title: "city planning council", details: null, total: 40 },
      { id: 5, title: null, details: null, total: 50 },
    ];
    const rows = await sdb
      .newTable()
      .loadArray(records)
      .searchText("city council")
      .sort({ id: "asc" })
      .getData();

    expect(rows).toStrictEqual(records.slice(0, 2));
  } finally {
    await sdb.close();
  }
});

test("searchText uses only the requested columns and can match case", async () => {
  const sdb = new SimpleDB();
  try {
    const records = [
      { id: 1, title: "Welcome to l'ÉCOLE", description: "Opening" },
      { id: 2, title: "L'école opens", description: "ÉCOLE" },
      { id: 3, title: "Opening", description: "école" },
    ];
    const columns = ["TITLE"];
    const first = sdb.newTable().loadArray(records).searchText("école", { columns });
    columns[0] = "description";
    expect(await first.sort({ id: "asc" }).getValues("id")).toStrictEqual([1, 2]);

    const either = sdb
      .newTable()
      .loadArray(records)
      .searchText("école", {
        columns: ["title", "description"],
      });
    expect(await either.sort({ id: "asc" }).getValues("id")).toStrictEqual([1, 2, 3]);

    await sdb.customQuery("SET default_collation = 'NOCASE'");
    const exact = sdb
      .newTable()
      .loadArray(records)
      .renameColumns({ title: 'Heading "FR"' })
      .searchText("école", { columns: 'Heading "FR"', caseSensitive: true });
    expect(await exact.getValues("id")).toStrictEqual([2]);
  } finally {
    await sdb.close();
  }
});

test("searchText treats punctuation, quotes and backslashes as literal text", async () => {
  const sdb = new SimpleDB();
  try {
    const text = "50%_off\\today's";
    const rows = await sdb
      .newTable()
      .loadArray([
        { id: 1, title: `Sale ${text} deals` },
        { id: 2, title: "Sale 50XXoff\\today's deals" },
        { id: 3, title: "Sale 50%Xoff\\today's deals" },
        { id: 4, title: "Sale 50%_off/today's deals" },
      ])
      .searchText(text)
      .getValues("id");

    expect(rows).toStrictEqual([1]);
  } finally {
    await sdb.close();
  }
});

test("searchText on a table without text columns returns no rows and keeps the schema", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb
      .newTable()
      .loadArray([{ lat: 45.5, lon: -73.6, active: true }])
      .createPoints("lat", "lon", "geom");
    const originalTypes = await table.getTypes();

    expect(await table.searchText("45").getRowCount()).toBe(0);
    expect(await table.getTypes()).toStrictEqual(originalTypes);
  } finally {
    await sdb.close();
  }
});

test("searchText rejects an empty phrase or list of columns", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable();
    expect(() => table.searchText("")).toThrow("non-empty search string");
    expect(() => table.searchText("word", { columns: [] })).toThrow("at least one text column");
  } finally {
    await sdb.close();
  }
});

test.each([
  { column: "missing", message: 'column "missing" does not exist' },
  { column: "id", message: 'column "id" must be a text column' },
])("searchText reports an invalid column $column", async ({ column, message }) => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ id: 1, name: "word" }]);
    await expect(table.searchText("word", { columns: column }).getData()).rejects.toThrow(message);
  } finally {
    await sdb.close();
  }
});
