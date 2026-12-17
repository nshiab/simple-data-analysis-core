import { test, expect } from "vite-plus/test";

import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should return the bottom 3", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/employees.csv");
  const data = await table.getBottom(3);
  expect(data).toStrictEqual([
    {
      Name: "Patel, Joshua",
      "Hire date": "06-APR-06",
      Job: "Clerk",
      Salary: "2500",
      "Department or unit": "50",
      "End-of_year-BONUS?": "16,19%",
    },
    {
      Name: "Seo, John",
      "Hire date": "12-FEB-06",
      Job: "Clerk",
      Salary: "2700",
      "Department or unit": "50",
      "End-of_year-BONUS?": "0,16%",
    },
    {
      Name: "Stiles, Stephen",
      "Hire date": "26-OCT-05",
      Job: "Clerk",
      Salary: "3200",
      "Department or unit": "50",
      "End-of_year-BONUS?": null,
    },
  ]);
  await sdb.close();
});

test("should return the bottom 3 with the original order", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/employees.csv");
  const data = await table.getBottom(3, {
    originalOrder: true,
  });
  expect(data).toStrictEqual([
    {
      Name: "Stiles, Stephen",
      "Hire date": "26-OCT-05",
      Job: "Clerk",
      Salary: "3200",
      "Department or unit": "50",
      "End-of_year-BONUS?": null,
    },
    {
      Name: "Seo, John",
      "Hire date": "12-FEB-06",
      Job: "Clerk",
      Salary: "2700",
      "Department or unit": "50",
      "End-of_year-BONUS?": "0,16%",
    },
    {
      Name: "Patel, Joshua",
      "Hire date": "06-APR-06",
      Job: "Clerk",
      Salary: "2500",
      "Department or unit": "50",
      "End-of_year-BONUS?": "16,19%",
    },
  ]);
  await sdb.close();
});

test("should return the bottom 3 with a condition", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/employees.csv");
  const data = await table.getBottom(3, {
    conditions: `Job = 'Programmer'`,
  });
  expect(data).toStrictEqual([
    {
      Name: "Lorentz, Diana",
      "Hire date": "07-ARB-07",
      Job: "Programmer",
      Salary: "4200",
      "Department or unit": "60",
      "End-of_year-BONUS?": "13,17%",
    },
    {
      Name: "Pataballa, Valli",
      "Hire date": "abc",
      Job: "Programmer",
      Salary: null,
      "Department or unit": "60",
      "End-of_year-BONUS?": "1,62%",
    },
    {
      Name: "Austin, David",
      "Hire date": "NaN",
      Job: "Programmer",
      Salary: "4800",
      "Department or unit": "null",
      "End-of_year-BONUS?": "6,89%",
    },
  ]);
  await sdb.close();
});

test("should return the bottom 3 with a condition with original order", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("data");
  table.loadData("test/data/files/employees.csv");
  const data = await table.getBottom(3, {
    conditions: `Job = 'Programmer'`,
    originalOrder: true,
  });

  expect(data).toStrictEqual([
    {
      Name: "Austin, David",
      "Hire date": "NaN",
      Job: "Programmer",
      Salary: "4800",
      "Department or unit": "null",
      "End-of_year-BONUS?": "6,89%",
    },
    {
      Name: "Pataballa, Valli",
      "Hire date": "abc",
      Job: "Programmer",
      Salary: null,
      "Department or unit": "60",
      "End-of_year-BONUS?": "1,62%",
    },
    {
      Name: "Lorentz, Diana",
      "Hire date": "07-ARB-07",
      Job: "Programmer",
      Salary: "4200",
      "Department or unit": "60",
      "End-of_year-BONUS?": "13,17%",
    },
  ]);
  await sdb.close();
});

test("getBottom preserves user row numbers", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [
      { rowNumberForGetBottom: 9, rowNumberForGetLastRow: 8 },
      { rowNumberForGetBottom: 1, rowNumberForGetLastRow: 2 },
    ];
    const table = sdb.newTable().loadArray(rows);
    expect(await table.getBottom(1)).toStrictEqual([rows[1]]);
  } finally {
    await sdb.close();
  }
});
