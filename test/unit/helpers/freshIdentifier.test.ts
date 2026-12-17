import { expect, test } from "vite-plus/test";
import freshIdentifier from "../../../src/helpers/freshIdentifier.ts";

test("skips occupied suffixes using DuckDB identifier rules", () => {
  expect(freshIdentifier(["score", "SCORE_1"], "score")).toBe("score_2");
  expect(freshIdentifier(["É"], "é")).toBe("é");
});
