import { expect, test } from "vite-plus/test";
import freshColumnName from "../../../src/helpers/freshColumnName.ts";

test("skips occupied suffixes using DuckDB identifier rules", () => {
  expect(freshColumnName(["score", "SCORE_1"], "score")).toBe("score_2");
  expect(freshColumnName(["É"], "é")).toBe("é");
});
