import { expect, test } from "vite-plus/test";
import { foldIdentifier } from "../../../src/helpers/index.ts";

test("foldIdentifier matches DuckDB identifier comparisons", () => {
  expect(foldIdentifier("Vector_ID")).toBe("vector_id");
  expect(foldIdentifier("É")).not.toBe(foldIdentifier("é"));
});
