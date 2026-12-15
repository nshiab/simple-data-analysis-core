import ensureRapidFuzz from "../../../src/helpers/ensureRapidFuzz.ts";
import mergeOptions from "../../../src/helpers/mergeOptions.ts";
import { test, expect } from "vite-plus/test";
import SimpleDB from "../../../src/class/SimpleDB.ts";
import createFuzzyScorer from "../../../src/helpers/createFuzzyScorer.ts";
import { fuzzyMethods } from "../../../src/helpers/buildFuzzyMatchSql.ts";

test("portable scores match unrounded RapidFuzz doubles including multi-block and Unicode inputs", async () => {
  const sdb = new SimpleDB();
  try {
    const words = [
      "",
      " ",
      "a",
      "ab",
      "AA",
      " abc",
      "abcd",
      "bc",
      "bbba",
      "a b",
      "a b a",
      "b\ta",
      "a\u001cb",
      "b a c",
      "a d e",
      "café",
      "cafe\u0301",
      "😀",
      "😀😀",
      "😀 \uFFFD",
      "\uFFFD 😀",
      "é\u00a0𐀀",
      "x".repeat(32),
      "x".repeat(33),
      "a😀bc".repeat(20),
      "bca😀".repeat(19),
      "a😀bc".repeat(17) + "Z",
      "École de Montréal",
      "Montréal",
    ];
    const table = await sdb
      .newTable("words")
      .loadArray(words.map((word, id) => ({ word, id })))
      .run();
    await ensureRapidFuzz(
      table,
      mergeOptions(table, { table: table.name, method: "score comparison", parameters: null }),
    );
    for (const method of fuzzyMethods) {
      const score = createFuzzyScorer(method);
      const result = await sdb.connection!.runAndReadAll(
        `SELECT rapidfuzz_${method}(a.word, b.word) FROM words a, words b ORDER BY a.id, b.id`,
      );
      expect(
        words.flatMap((a) => words.map((b) => [score(a, b)])),
        method,
      ).toStrictEqual(result.getRows());
    }
  } finally {
    await sdb.close();
  }
});
