import { expect, test } from "vite-plus/test";
import getColumnNameMap from "../../../src/helpers/getColumnNameMap.ts";

test("preserves original column spelling for distinct DuckDB identifiers", () => {
  const names = getColumnNameMap({ ID: "INTEGER", État: "VARCHAR", état: "VARCHAR" });
  expect([...names]).toStrictEqual([
    ["id", "ID"],
    ["État", "État"],
    ["état", "état"],
  ]);
});
