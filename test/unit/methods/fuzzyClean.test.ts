import { test, expect } from "vite-plus/test";

import { DuckDBListValue } from "@duckdb/node-api";
import SimpleDB from "../../../src/class/SimpleDB.ts";

test("should load RapidFuzz once before computing fuzzy pairs", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable("fuzzyNames");
    const queries: string[] = [];
    const originalRunQuery = table.runQuery;
    table.runQuery = (query, connection, returnData, options) => {
      queries.push(query);
      return originalRunQuery(query, connection, returnData, options);
    };

    const data = await table
      .insertRows([{ name: "Alice" }, { name: "Alicee" }])
      .fuzzyClean("name", "name", 80, { strategy: "shortestString" })
      .fuzzyClean("name", "name", 80)
      .getData();
    expect(data).toStrictEqual([{ name: "Alice" }, { name: "Alice" }]);

    const isSetup = (query: string) => /INSTALL (?:AND LOAD )?rapidfuzz/.test(query);
    const isScoring = (query: string) => query.includes("WITH uniques AS");
    expect(queries.filter(isSetup)).toHaveLength(1);
    expect(queries.filter(isScoring)).toHaveLength(2);
    expect(queries.findIndex(isSetup)).toBeLessThan(queries.findIndex(isScoring));
  } finally {
    await sdb.close();
  }
});

test("should preserve canonical choices across disconnected clusters for every strategy", async () => {
  const sdb = new SimpleDB();
  try {
    for (const strategy of [
      "mostCommon",
      "longestString",
      "shortestString",
      "mostCentral",
      "maxScore",
    ] as const) {
      const table = sdb.newTable();
      const rows = Array.from({ length: 30 }, (_, i) => {
        const prefix = `${String(i).padStart(3, "0")}:`;
        return [{ name: prefix + "Paris" }, { name: prefix + "Pariss" }];
      }).flat();
      await table
        .loadArray([...rows, { name: null }])
        .fuzzyClean("name", "canonical", 90, {
          strategy,
          prefilterPrefixLength: 4,
        })
        .run();
      expect(await table.getData()).toStrictEqual([
        ...rows.map(({ name }) => ({
          name,
          canonical: name.slice(0, 4) + (strategy === "longestString" ? "Pariss" : "Paris"),
        })),
        { name: null, canonical: null },
      ]);
    }
  } finally {
    await sdb.close();
  }
});

test("should bind replacement mapping values", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("boundFuzzyClean");
  const marker = "O'Connor";
  let mappingSQL = "";
  let mappingValues: unknown[] = [];
  const originalRunQuery = table.runQuery;
  table.runQuery = (query, connection, returnData, options) => {
    if (query.includes("WITH mapping")) {
      mappingSQL = query;
      mappingValues = options.values ?? [];
    }
    return originalRunQuery(query, connection, returnData, options);
  };

  table.insertRows([{ name: marker }, { name: marker }, { name: "OConnor" }]);
  table.fuzzyClean("name", "name", 80);
  await table.getData();

  expect(mappingSQL.includes(marker)).toStrictEqual(false);
  expect(mappingValues).toStrictEqual([
    new DuckDBListValue(["OConnor"]),
    new DuckDBListValue([marker]),
  ]);

  await sdb.close();
});

test("should normalize strings in-place with mostCommon strategy", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([
    { city: "New York" },
    { city: "New York" },
    { city: "New York" },
    { city: "New Yorkk" },
    { city: "Paris" },
    { city: "Paris" },
    { city: "Pariss" },
  ]);

  table.fuzzyClean("city", "city", 80);

  const data = await table.getData();

  expect(data).toStrictEqual([
    { city: "New York" },
    { city: "New York" },
    { city: "New York" },
    { city: "New York" },
    { city: "Paris" },
    { city: "Paris" },
    { city: "Paris" },
  ]);

  await sdb.close();
});

test("should keep the longest string in each cluster when strategy is 'longestString'", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([
    { city: "New York" },
    { city: "New Yorkk" },
    { city: "Paris" },
    { city: "Pariss" },
  ]);

  table.fuzzyClean("city", "city", 80, { strategy: "longestString" });

  const data = await table.getData();

  expect(data).toStrictEqual([
    { city: "New Yorkk" },
    { city: "New Yorkk" },
    { city: "Pariss" },
    { city: "Pariss" },
  ]);

  await sdb.close();
});

test("should keep the shortest string in each cluster when strategy is 'shortestString'", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([
    { city: "New York" },
    { city: "New Yorkk" },
    { city: "Paris" },
    { city: "Pariss" },
  ]);

  table.fuzzyClean("city", "city", 80, { strategy: "shortestString" });

  const data = await table.getData();

  expect(data).toStrictEqual([
    { city: "New York" },
    { city: "New York" },
    { city: "Paris" },
    { city: "Paris" },
  ]);

  await sdb.close();
});

test("should keep the most central string when strategy is 'mostCentral'", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "Alice" has the highest *total* similarity to all other cluster members.
  table.insertRows([{ name: "Alice" }, { name: "Alicee" }, { name: "Alce" }]);

  table.fuzzyClean("name", "name", 70, {
    strategy: "mostCentral",
  });

  const data = await table.getData();

  // "Alice" has the highest combined similarity to "Alicee" and "Alce"
  expect(data).toStrictEqual([{ name: "Alice" }, { name: "Alice" }, { name: "Alice" }]);

  await sdb.close();
});

test("should keep the string with the highest single pairwise score when strategy is 'maxScore'", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "Alice" pairs with both "Alicee" (~91) and "Alce" (~89).
  // "Alicee" and "Alce" also pair with each other (~80).
  // max: Alice=91, Alicee=91, Alce=89 — Alice and Alicee tie.
  // sum tie-break: Alice=91+89=180 > Alicee=91+80=171 — Alice wins.
  table.insertRows([{ name: "Alice" }, { name: "Alicee" }, { name: "Alce" }]);

  table.fuzzyClean("name", "name", 70, {
    strategy: "maxScore",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ name: "Alice" }, { name: "Alice" }, { name: "Alice" }]);

  await sdb.close();
});

test("should write normalized values to a new column when newColumn is provided", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([
    { city: "New York" },
    { city: "New York" },
    { city: "New Yorkk" },
    { city: "Paris" },
  ]);

  table.fuzzyClean("city", "cityClean", 80);

  const data = await table.getData();

  expect(data).toStrictEqual([
    { city: "New York", cityClean: "New York" },
    { city: "New York", cityClean: "New York" },
    { city: "New Yorkk", cityClean: "New York" },
    { city: "Paris", cityClean: "Paris" },
  ]);

  await sdb.close();
});

test("should not change any values when all strings are already unique and below threshold", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([{ country: "Canada" }, { country: "Germany" }, { country: "Japan" }]);

  table.fuzzyClean("country", "country", 90);

  const data = await table.getData();

  expect(data).toStrictEqual([{ country: "Canada" }, { country: "Germany" }, { country: "Japan" }]);

  await sdb.close();
});

test("should ignore NULL values and leave them unchanged", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([{ city: "New York" }, { city: "New Yorkk" }, { city: null }]);

  table.fuzzyClean("city", "city", 80);

  const data = await table.getData();

  // Both counts are equal — alphabetical tie-break picks "New York" over "New Yorkk"
  expect(data).toStrictEqual([{ city: "New York" }, { city: "New York" }, { city: null }]);

  await sdb.close();
});

test("should normalize multiple clusters across a larger dataset", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.insertRows([
    { brand: "Apple" },
    { brand: "Apple" },
    { brand: "Applee" },
    { brand: "Aple" },
    { brand: "Samsung" },
    { brand: "Samsung" },
    { brand: "Samsungg" },
    { brand: "Samsng" },
    { brand: "Google" },
    { brand: "Google" },
    { brand: "Gogle" },
    { brand: "Gooogle" },
    { brand: "Microsoft" },
    { brand: "Microsoft" },
    { brand: "Microsft" },
    { brand: "Sony" },
    { brand: "Sony" },
    { brand: "Sonny" },
    { brand: "Soni" },
  ]);

  table.fuzzyClean("brand", "brand", 80);

  const data = await table.getData();

  // "Apple" (count=2) wins over "Applee" and "Aple"
  // "Samsung" (count=2) wins over "Samsungg" and "Samsng"
  // "Google" (count=2) wins over "Gogle" and "Gooogle"
  // "Microsoft" (count=2) wins over "Microsft"
  // "Sony" (count=2) wins over "Sonny"
  // "Soni" scores ~75% vs "Sony" — below threshold, stays unchanged
  expect(data).toStrictEqual([
    { brand: "Apple" },
    { brand: "Apple" },
    { brand: "Apple" },
    { brand: "Apple" },
    { brand: "Samsung" },
    { brand: "Samsung" },
    { brand: "Samsung" },
    { brand: "Samsung" },
    { brand: "Google" },
    { brand: "Google" },
    { brand: "Google" },
    { brand: "Google" },
    { brand: "Microsoft" },
    { brand: "Microsoft" },
    { brand: "Microsoft" },
    { brand: "Sony" },
    { brand: "Sony" },
    { brand: "Sony" },
    { brand: "Soni" },
  ]);

  await sdb.close();
});

test("should break ties by score when strategy is 'mostCommon' and counts are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // All count=1 (primary tie). "mouse" scores highest (pairs with both others at threshold);
  // "moose" and "mause" only pair with "mouse", not with each other.
  // Alphabetically "mause" < "moose" < "mouse", so score must win over alphabetical.
  table.insertRows([{ word: "mouse" }, { word: "moose" }, { word: "mause" }]);

  table.fuzzyClean("word", "word", 60);

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "mouse" }, { word: "mouse" }, { word: "mouse" }]);

  await sdb.close();
});

test("should break ties by score when strategy is 'longestString' and lengths are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // All length=5 (primary tie). "mouse" scores highest; alphabetically it comes last,
  // so score must be checked before alphabetical.
  table.insertRows([{ word: "mouse" }, { word: "moose" }, { word: "mause" }]);

  table.fuzzyClean("word", "word", 60, {
    strategy: "longestString",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "mouse" }, { word: "mouse" }, { word: "mouse" }]);

  await sdb.close();
});

test("should break ties by score when strategy is 'shortestString' and lengths are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // All length=5 (primary tie). "mouse" scores highest; alphabetically it comes last,
  // so score must be checked before alphabetical.
  table.insertRows([{ word: "mouse" }, { word: "moose" }, { word: "mause" }]);

  table.fuzzyClean("word", "word", 60, {
    strategy: "shortestString",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "mouse" }, { word: "mouse" }, { word: "mouse" }]);

  await sdb.close();
});

test("should break ties alphabetically when strategy is 'mostCommon' and counts are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "color" and "colur" each appear once — equal counts, alphabetical picks "color"
  table.insertRows([{ word: "color" }, { word: "colur" }]);

  table.fuzzyClean("word", "word", 80);

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "color" }, { word: "color" }]);

  await sdb.close();
});

test("should restrict comparisons with prefilterPrefixLength", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  table.loadArray([{ word: "alpha" }, { word: "alphi" }]);

  const data = await table
    .fuzzyClean("word", "cleanWord", 70, { prefilterPrefixLength: 5 })
    .getData();

  expect(data).toStrictEqual([
    { word: "alpha", cleanWord: "alpha" },
    { word: "alphi", cleanWord: "alphi" },
  ]);

  await sdb.close();
});

test("should break ties alphabetically when strategy is 'longestString' and lengths are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "color" and "colur" are both 5 chars — equal lengths, alphabetical picks "color"
  table.insertRows([{ word: "color" }, { word: "colur" }]);

  table.fuzzyClean("word", "word", 80, {
    strategy: "longestString",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "color" }, { word: "color" }]);

  await sdb.close();
});

test("should break ties alphabetically when strategy is 'shortestString' and lengths are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "color" and "colur" are both 5 chars — equal lengths, alphabetical picks "color"
  table.insertRows([{ word: "color" }, { word: "colur" }]);

  table.fuzzyClean("word", "word", 80, {
    strategy: "shortestString",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "color" }, { word: "color" }]);

  await sdb.close();
});

test("should break ties alphabetically when strategy is 'mostCentral' and scores are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // In a 2-element cluster both members have the same total score (each scores against the other once).
  // Alphabetical tie-break picks "color" over "colur".
  table.insertRows([{ word: "color" }, { word: "colur" }]);

  table.fuzzyClean("word", "word", 80, {
    strategy: "mostCentral",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "color" }, { word: "color" }]);

  await sdb.close();
});

test("should break ties by sum when strategy is 'maxScore' and max scores are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "mouse" pairs with both "moose" and "mause"; the other two do not pair with each other.
  // All three have the same max score (mouse-moose and mouse-mause are both the unique pair for moose/mause,
  // and the higher of the two for mouse — but moose's max equals mouse-moose and mause's max equals mouse-mause).
  // Sum tie-break: mouse has the highest total (two scores vs. one each) — mouse wins.
  // Alphabetically "mause" < "moose" < "mouse", so sum must be checked before alphabetical.
  table.insertRows([{ word: "mouse" }, { word: "moose" }, { word: "mause" }]);

  table.fuzzyClean("word", "word", 60, { strategy: "maxScore" });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "mouse" }, { word: "mouse" }, { word: "mouse" }]);

  await sdb.close();
});

test("should break ties alphabetically when strategy is 'maxScore' and max and sum scores are equal", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // In a 2-element cluster both members have the same max score AND the same sum score.
  // Alphabetical tie-break picks "color" over "colur".
  table.insertRows([{ word: "color" }, { word: "colur" }]);

  table.fuzzyClean("word", "word", 80, {
    strategy: "maxScore",
  });

  const data = await table.getData();

  expect(data).toStrictEqual([{ word: "color" }, { word: "color" }]);

  await sdb.close();
});

test("should respect a custom threshold and only normalize strings above it", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable();
  // "New York" (count=2) vs "New Yorkk" (count=1) ratio ~94 — should be normalized at threshold 90
  // "Paris" vs "Bonjour" ratio is low — should NOT be normalized
  table.insertRows([
    { text: "New York" },
    { text: "New York" },
    { text: "New Yorkk" },
    { text: "Paris" },
    { text: "Bonjour" },
  ]);

  table.fuzzyClean("text", "text", 80);

  const data = await table.getData();

  // "New York" (count=2) wins over "New Yorkk" (count=1)
  // "Paris" and "Bonjour" are unrelated — unchanged

  expect(data).toStrictEqual([
    { text: "New York" },
    { text: "New York" },
    { text: "New York" },
    { text: "Paris" },
    { text: "Bonjour" },
  ]);

  await sdb.close();
});

test("should be lossless for all methods with justNames.csv", async () => {
  const sdb = new SimpleDB();
  const methods = ["ratio", "token_sort_ratio"] as const;

  for (const method of methods) {
    const table = sdb.newTable(`table_${method.replace(/_/g, "")}`);
    table.loadData("test/data/files/justNames.csv");

    // Every unique row should match itself at threshold 100.
    // In fuzzyClean, this means unique values shouldn't be lost/misidentified.
    const originalUniques = (await table.getUniques("landlordNames")) as string[];

    table.fuzzyClean("landlordNames", "landlordNames", 100, {
      method,
    });

    const cleanUniques = (await table.getUniques("landlordNames")) as string[];

    expect(
      cleanUniques.length,
      `Method ${method} changed unique counts at threshold 100`,
    ).toStrictEqual(originalUniques.length);

    // Also verify no value was changed to something that wasn't there before
    const data = (await table.getData()) as { landlordNames: string }[];
    for (const row of data) {
      if (row.landlordNames !== null) {
        expect(
          originalUniques.includes(row.landlordNames),
          `Method ${method} produced a value "${row.landlordNames}" not present in original data`,
        ).toStrictEqual(true);
      }
    }
  }

  await sdb.close();
});

test("portable cleaning preserves native representatives for all scorers and strategies", async () => {
  const sdb = new SimpleDB();
  try {
    const rows = [
      "New York",
      "York New",
      "New York",
      "New Yorke",
      "New",
      "Café",
      "Caffé",
      "Cat",
      "Car",
      "",
      null,
    ].map((name) => ({ name }));
    for (const method of [
      "ratio",
      "partial_ratio",
      "token_sort_ratio",
      "token_set_ratio",
    ] as const) {
      for (const strategy of [
        "mostCommon",
        "longestString",
        "shortestString",
        "mostCentral",
        "maxScore",
      ] as const) {
        const options = {
          method,
          strategy,
          prefilterPrefixLength: strategy === "mostCommon" ? 1 : undefined,
        };
        const table = sdb.newTable().loadArray(rows);
        const data = await table
          .fuzzyClean("name", "native", 65, options)
          .fuzzyClean("name", "portable", 65, { ...options, backend: "portable" })
          .getData();
        expect(
          data.map((row) => row.portable),
          method + " " + strategy,
        ).toStrictEqual(data.map((row) => row.native));
      }
    }
  } finally {
    await sdb.close();
  }
});

test("rejects unsupported portable methods from JavaScript before registering a callback", async () => {
  const sdb = new SimpleDB();
  try {
    const table = sdb.newTable().loadArray([{ name: "A" }]);
    await expect(
      table
        .fuzzyClean("name", "clean", 90, { backend: "portable", method: "unknown" as "ratio" })
        .run(),
    ).rejects.toThrow(/Fuzzy matching method/);
  } finally {
    await sdb.close();
  }
});
