import { runInNewContext } from "node:vm";
import { ok as assert } from "node:assert/strict";
import parseJson from "../../helpers/parseJson.ts";
import { test, expect, vi } from "vite-plus/test";
import { assertRejects, assertThrows } from "../../helpers/assertions.ts";

import SimpleDB from "../../../src/class/SimpleDB.ts";
import type SimpleTable from "../../../src/class/SimpleTable.ts";
import queueAsyncBarrier from "../../../src/helpers/queueAsyncBarrier.ts";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

if (existsSync("./.sda-cache")) {
  rmSync("./.sda-cache", { recursive: true });
}

test("should reuse cache after callback whitespace and comment changes", async () => {
  let computationRuns = 0;
  const sources = [
    "run(); table.loadArray([{ value: 1 }]);",
    "run();  table.loadArray([{ value: 1 }]);",
    `// A formatter can wrap and indent the callback.
    run();
    table.loadArray([
      /* The data is unchanged. */ { value: 1 },
    ]);`,
    "run()\ntable.loadArray([{value:1}])",
  ];
  for (const source of sources) {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable("cacheCallbackFormatting");
      // Construct source explicitly so transpilation cannot erase the changes.
      const compute = runInNewContext(`(table) => {${source}}`, {
        run: () => computationRuns++,
      }) as (table: SimpleTable) => void;
      await table.cache(compute);
      expect(await table.getData()).toStrictEqual([{ value: 1 }]);
    } finally {
      await sdb.close();
    }
  }
  expect(computationRuns).toStrictEqual(1);
});

test("should invalidate cache for meaningful whitespace and literal changes", async () => {
  const cases = [
    ['"a b"', '"a  b"', "a b", "a  b"],
    ["`a b`", "`a  b`", "a b", "a  b"],
    ['String(/a b/.test("a b"))', 'String(/a  b/.test("a b"))', "true", "false"],
    ['(() => { return "yes"; })() ?? "no"', '(() => { return\n"yes"; })() ?? "no"', "yes", "no"],
    [
      '"https://host/* first */"',
      '"https://host/* second */"',
      "https://host/* first */",
      "https://host/* second */",
    ],
  ];
  for (const [index, [before, after, firstValue, secondValue]] of cases.entries()) {
    let computationRuns = 0;
    for (const [expression, expected] of [
      [before, firstValue],
      [after, secondValue],
    ]) {
      const sdb = new SimpleDB();
      try {
        const table = sdb.newTable(`cacheMeaningfulWhitespace${index}`);
        const compute = runInNewContext(
          `(table) => { run(); table.loadArray([{ value: ${expression} }]); }`,
          { run: () => computationRuns++ },
        ) as (table: SimpleTable) => void;
        await table.cache(compute);
        expect(await table.getData()).toStrictEqual([{ value: expected }]);
      } finally {
        await sdb.close();
      }
    }
    expect(computationRuns).toStrictEqual(2);
  }
});

test("should reuse cache after function and class input formatting changes", async () => {
  let computationRuns = 0;
  const compute = (table: SimpleTable) => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };
  for (const source of [
    "return [value => value + 1, class Strategy { run() { return 1; } }];",
    `return [(value) => /* comment */ value+1,
      class Strategy { run () { return 1 } }];`,
  ]) {
    const sdb = new SimpleDB();
    try {
      await sdb.newTable("cacheFormattedCodeInputs").cache(compute, {
        inputs: runInNewContext(`(() => {${source}})()`) as unknown[],
      });
    } finally {
      await sdb.close();
    }
  }
  expect(computationRuns).toStrictEqual(1);
});

test("should report empty cache results and flush pending work on a cache hit", async () => {
  let computationRuns = 0;
  const compute = () => {
    computationRuns++;
  };
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    for (const cacheHit of [false, true]) {
      const sdb = new SimpleDB({ cacheVerbose: true });
      try {
        const table = sdb.newTable("emptyCache");
        const pending = sdb.newTable("pendingBeforeEmptyCache");
        pending.loadArray([{ value: 1 }]);
        log.mockClear();
        await table.cache(compute);
        expect(log).toHaveBeenCalledWith(
          cacheHit
            ? "No data in cache. Nothing to load."
            : "No data in table emptyCache. Nothing stored in cache.",
        );
        expect(computationRuns).toStrictEqual(1);
        expect(pending.pendingOps.length).toStrictEqual(0);
        expect(sdb.pendingCount).toStrictEqual(0);
        expect(await pending.getData()).toStrictEqual([{ value: 1 }]);
      } finally {
        await sdb.close();
      }
    }
  } finally {
    log.mockRestore();
  }
});

test("should cache tabular results without repeating computations", async () => {
  let computationRuns = 0;
  const compute = (table: SimpleTable) => {
    computationRuns++;
    table.loadData("test/data/files/dataSummarize.json");
    table.summarize({ columns: "key2", decimals: 4 });
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable("cachedSummary");
      await table.cache(compute);
      const data = await table.getData();
      expect(data).toStrictEqual([
        {
          count: 6,
          countDistinct: 4,
          countNull: 2,
          min: 1,
          max: 22,
          mean: 9,
          median: 6.5,
          sum: 36,
          skew: 0.9669,
          stdDev: 9.7639,
          variance: 95.3333,
        },
      ]);
      expect(computationRuns).toStrictEqual(1);
    } finally {
      await sdb.close();
    }
  }
});

test("should pass the table to the compute callback for chaining", async () => {
  const sdb = new SimpleDB();
  let callbackTable: SimpleTable | undefined;

  const items = await sdb.newTable("chainedCacheCallback").cache((table) => {
    callbackTable = table;
    table.loadArray([{ value: 1 }, { value: 2 }]).filter("value > 1");
  });

  expect(callbackTable).toStrictEqual(items);
  expect(await items.getData()).toStrictEqual([{ value: 2 }]);
  await sdb.close();
});
test("should execute a cached load before cache resolves", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheHitExecution");
  await firstTable.cache(createCompute(firstTable));
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheHitExecution");
  await secondTable.cache(createCompute(secondTable));

  expect(computationRuns).toStrictEqual(1);
  expect(secondTable.pendingOps.map((op) => op.method)).toStrictEqual([]);

  await secondSdb.close();
});
test("should execute a cached geospatial load before cache resolves", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadGeoData("test/geodata/files/pointsInside.json");
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("geoCacheHitExecution");
  await firstTable.cache(createCompute(firstTable));
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("geoCacheHitExecution");
  await secondTable.cache(createCompute(secondTable));

  expect(computationRuns).toStrictEqual(1);
  expect(secondTable.pendingOps.map((op) => op.method)).toStrictEqual([]);

  await secondSdb.close();
});
test("should preserve geometry projections when loading from cache", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadGeoData("test/geodata/files/pointsInside.json");
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheGeometryProjection");
  await firstTable.cache(createCompute(firstTable));
  expect((await firstTable.getTypes()).geom).toStrictEqual("GEOMETRY('EPSG:4326')");
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheGeometryProjection");
  await secondTable.cache(createCompute(secondTable));

  expect(computationRuns).toStrictEqual(1);
  expect((await secondTable.getTypes()).geom).toStrictEqual("GEOMETRY('EPSG:4326')");
  expect(await secondTable.getProjection("geom")).toStrictEqual("GEOMETRY('EPSG:4326')");

  await secondSdb.close();
});
test("should restore fixed array types and VSS indexes from cache", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray(
      [
        { id: 1, embedding: [0.1, 0.2, 0.3].map(Math.fround), title: [1, 0] },
        { id: 2, embedding: [0.4, 0.5, 0.6].map(Math.fround), title: [0, 1] },
      ],
      { columnTypes: { embedding: "FLOAT[3]", title: "FLOAT[2]" } },
    );
    table
      .createVssIndex("embedding", { efConstruction: 64, efSearch: 32, M: 8 })
      .createVssIndex("title", { efConstruction: 128, efSearch: 64, M: 16 });
  };
  const getIndexes = (sdb: SimpleDB) =>
    sdb.customQuery(
      "SELECT index_name, expressions, sql FROM duckdb_indexes() WHERE table_name = 'cacheVssIndex' ORDER BY expressions",
      { returnData: true },
    );

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheVssIndex");
  await firstTable.cache(createCompute(firstTable));
  const definitions = structuredClone(firstTable.indexes);
  expect(definitions).toMatchObject([
    { kind: "vss", column: "embedding", options: { efConstruction: 64, efSearch: 32, M: 8 } },
    { kind: "vss", column: "title", options: { efConstruction: 128, efSearch: 64, M: 16 } },
  ]);
  // Compare the full index SQL after every rebuild, including per-column settings.
  const physical = await getIndexes(firstSdb);
  expect(physical).toMatchObject([
    { index_name: definitions[0].name, expressions: "[embedding]" },
    { index_name: definitions[1].name, expressions: "[title]" },
  ]);
  const types = { embedding: "FLOAT[3]", title: "FLOAT[2]" };
  expect(await firstTable.getTypes()).toMatchObject(types);
  const cacheSources = parseJson(readFileSync(".sda-cache/sources.json", "utf-8")) as {
    [key: string]: { file: string | null; indexes?: SimpleTable["indexes"] };
  };
  const cacheSource = Object.values(cacheSources).find(({ indexes }) =>
    indexes?.some(({ kind }) => kind === "vss"),
  );
  expect(cacheSource?.indexes).toStrictEqual(definitions);
  if (cacheSource?.file === undefined || cacheSource.file === null) {
    throw new Error("The VSS cache test did not create an artifact.");
  }
  await firstSdb.customQuery(`ATTACH '${cacheSource.file}' AS cached_vss (READ_ONLY);`);
  const cachedIndexes = (await firstSdb.customQuery(
    "SELECT index_name FROM duckdb_indexes() WHERE database_name = 'cached_vss' AND table_name = 'cacheVssIndex'",
    { returnData: true },
  )) as { index_name: string }[];
  await firstSdb.customQuery("DETACH cached_vss;");
  expect(cachedIndexes.length).toStrictEqual(0);

  await firstTable.cache(createCompute(firstTable));
  expect(computationRuns).toStrictEqual(1);
  expect(await getIndexes(firstSdb)).toStrictEqual(physical);
  expect(firstTable.indexes).toStrictEqual(definitions);
  expect(await firstTable.getTypes()).toMatchObject(types);
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheVssIndex");
  await secondTable.cache(createCompute(secondTable));

  expect(computationRuns).toStrictEqual(1);
  expect(await getIndexes(secondSdb)).toStrictEqual(physical);
  expect(secondTable.indexes).toStrictEqual(definitions);
  expect(await secondTable.getTypes()).toMatchObject(types);
  await secondSdb.close();
});
test("should restore FTS indexes from cache", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([
      { id: 1, text: "fresh tomato pasta" },
      { id: 2, text: "chocolate cake" },
    ]);
    table.createFtsIndex("id", "text", {
      stemmer: "english",
      lower: true,
      stripAccents: true,
    });
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cache_Fts_Index");
  await firstTable.cache(createCompute(firstTable));
  const cacheSources = parseJson(readFileSync(".sda-cache/sources.json", "utf-8")) as {
    [key: string]: { file: string | null };
  };
  const cacheFile = Object.values(cacheSources).find(({ file }) =>
    file?.includes("cache_Fts_Index"),
  )?.file;
  if (cacheFile === undefined || cacheFile === null) {
    throw new Error("The FTS cache test did not create an artifact.");
  }
  await firstSdb.customQuery(`ATTACH '${cacheFile}' AS cached_fts (READ_ONLY);`);
  const cachedSchemas = (await firstSdb.customQuery(
    "SELECT schema_name FROM duckdb_schemas() WHERE database_name = 'cached_fts' AND schema_name = 'fts_main_cache_Fts_Index'",
    { returnData: true },
  )) as { schema_name: string }[];
  await firstSdb.customQuery("DETACH cached_fts;");
  expect(cachedSchemas.length).toStrictEqual(1);
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cache_Fts_Index");
  await secondTable.cache(createCompute(secondTable));
  const schemas = (await secondSdb.customQuery(
    "SELECT schema_name FROM duckdb_schemas() WHERE schema_name = 'fts_main_cache_Fts_Index'",
    { returnData: true },
  )) as { schema_name: string }[];

  expect(computationRuns).toStrictEqual(1);
  expect(schemas.length).toStrictEqual(1);
  expect(secondTable.indexes).toStrictEqual([
    {
      kind: "fts",
      name: "fts_index_cacheFtsIndex",
      idColumn: "id",
      textColumn: "text",
      options: {
        stemmer: "english",
        lower: true,
        stripAccents: true,
      },
    },
  ]);

  const results = secondTable.bm25("tomato", "id", "text", 1, {
    outputTable: "cacheFtsResults",
  });
  expect(await results.getValues("id")).toStrictEqual([1]);
  await secondSdb.close();
});
test("should recompute a corrupt DuckDB cache entry", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: computationRuns }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("corruptCacheEntry");
  await firstTable.cache(createCompute(firstTable));
  await firstSdb.close();

  const cacheSources = parseJson(readFileSync(".sda-cache/sources.json", "utf-8")) as {
    [key: string]: { file: string | null };
  };
  const cacheFile = Object.values(cacheSources).find(({ file }) =>
    file?.includes("corruptCacheEntry"),
  )?.file;
  if (cacheFile === undefined || cacheFile === null) {
    throw new Error("The corrupt cache test did not create an artifact.");
  }
  writeFileSync(cacheFile, "not a DuckDB database");

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("corruptCacheEntry");
  await secondTable.cache(createCompute(secondTable));

  expect(computationRuns).toStrictEqual(2);
  expect(await secondTable.getValues("value")).toStrictEqual([2]);
  await secondSdb.close();
});
test("should invalidate the cache when a captured input changes", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable, value: number) => () => {
    computationRuns++;
    table.loadArray([{ value }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheCapturedInput");
  await firstTable.cache(createCompute(firstTable, 1), {
    inputs: [1],
  });
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheCapturedInput");
  await secondTable.cache(createCompute(secondTable, 2), {
    inputs: [2],
  });

  expect(computationRuns).toStrictEqual(2);
  expect(await secondTable.getData()).toStrictEqual([{ value: 2 }]);

  await secondSdb.close();
});
test("should explain which cache input changed", async () => {
  const createCompute = (table: SimpleTable, value: number) => () => {
    table.loadArray([{ value }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheVerboseInputChange");
  await firstTable.cache(createCompute(firstTable, 1), {
    inputs: [1, "stable"],
    ttl: 60,
  });
  await firstSdb.close();

  const secondSdb = new SimpleDB({
    cacheVerbose: true,
  });
  const secondTable = secondSdb.newTable("cacheVerboseInputChange");
  const logs = await captureConsoleLogs(() =>
    secondTable.cache(createCompute(secondTable, 2), {
      inputs: [2, "stable"],
      ttl: 0,
    }),
  );

  expect(logs).toContain("Cache miss.");
  expect(logs).toContain("Compute function unchanged.");
  expect(logs).toContain("Inputs changed: inputs[0] changed.");
  expect(logs.includes("TTL")).toStrictEqual(false);

  await secondSdb.close();
});
test("should explain when the current table changed", async () => {
  const createSourceCompute = (rows: { value: number }[]) => {
    return (table: SimpleTable) => {
      table.loadArray(rows);
    };
  };
  const transform = (table: SimpleTable) => {
    table.filter("value > 1");
  };
  const run = async (rows: { value: number }[], captureLogs = false) => {
    const sdb = new SimpleDB({
      cacheVerbose: true,
    });
    const table = sdb.newTable("cacheVerboseCurrentTableChange");
    await table.cache(createSourceCompute(rows), { inputs: [rows] });
    let logs = "";
    if (captureLogs) {
      logs = await captureConsoleLogs(() => table.cache(transform));
    } else {
      await table.cache(transform);
    }
    await sdb.close();
    return logs;
  };

  await run([{ value: 1 }, { value: 2 }]);
  const logs = await run([{ value: 1 }, { value: 3 }], true);

  expect(logs).toContain("Cache miss.");
  expect(logs).toContain("Compute function unchanged.");
  expect(logs).toContain("The current table has changed.");
});
test("should not infer a code change from another cache call on the same table", async () => {
  const createFirstCompute = (table: SimpleTable) => () => {
    table.loadArray([{ value: 1 }]);
  };
  const createSecondCompute = (table: SimpleTable) => () => {
    table.loadArray([{ value: 2 }]);
  };

  const sdb = new SimpleDB({
    cacheVerbose: true,
  });
  const table = sdb.newTable("cacheVerboseMultipleCalls");
  const firstLogs = await captureConsoleLogs(() =>
    table.cache(createFirstCompute(table), { inputs: [1] }),
  );
  const secondLogs = await captureConsoleLogs(() =>
    table.cache(createSecondCompute(table), { inputs: [1] }),
  );

  expect(firstLogs).toContain("No matching cache entry exists for this computation.");
  expect(secondLogs).toContain("Cache miss.");
  expect(secondLogs).toContain("No matching cache entry exists for this computation.");
  expect(secondLogs.includes("Compute function changed.")).toStrictEqual(false);

  await sdb.close();
});
test("should confirm unchanged inputs before reporting ttl status", async () => {
  const createCompute = (table: SimpleTable) => () => {
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheVerboseHit");
  await firstTable.cache(createCompute(firstTable), {
    inputs: [1, "stable"],
    ttl: 60,
  });
  await firstSdb.close();

  const secondSdb = new SimpleDB({
    cacheVerbose: true,
  });
  const secondTable = secondSdb.newTable("cacheVerboseHit");
  const logs = await captureConsoleLogs(() =>
    secondTable.cache(createCompute(secondTable), {
      inputs: [1, "stable"],
      ttl: 60,
    }),
  );

  expect(logs).toContain("Cache hit.");
  expect(logs).toContain("Compute function unchanged.");
  expect(logs).toContain("Inputs unchanged (2 checked).");
  expect(logs).toContain("has not expired.");

  await secondSdb.close();
});
test("should omit input status when no explicit inputs were supplied", async () => {
  const createCompute = (table: SimpleTable) => () => {
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheVerboseNoInputs");
  await firstTable.cache(createCompute(firstTable));
  await firstSdb.close();

  const secondSdb = new SimpleDB({
    cacheVerbose: true,
  });
  const secondTable = secondSdb.newTable("cacheVerboseNoInputs");
  const logs = await captureConsoleLogs(() => secondTable.cache(createCompute(secondTable)));

  expect(logs).toContain("Cache hit.\nCompute function unchanged.");
  expect(logs.includes("No explicit inputs to check.")).toStrictEqual(false);

  await secondSdb.close();
});
test("should identify a changed SimpleTable dependency by name", async () => {
  const sdb = new SimpleDB({
    cacheVerbose: true,
  });
  const source = sdb.newTable("cacheVerboseTableInput");
  const output = sdb.newTable("cacheVerboseTableOutput");
  source.loadArray([{ value: 1 }, { value: 2 }]);
  const compute = async () => {
    output.loadArray(await source.getData());
  };

  await output.cache(compute);
  source.filter("value = 1");
  const logs = await captureConsoleLogs(() => output.cache(compute));

  expect(logs).toContain('Table dependencies changed: "cacheVerboseTableInput".');

  await sdb.close();
});
test("should identify changed and unchanged table dependencies", async () => {
  const sdb = new SimpleDB({
    cacheVerbose: true,
  });
  const changed = sdb.newTable("cacheVerboseChangedDependency");
  const unchanged = sdb.newTable("cacheVerboseUnchangedDependency");
  const output = sdb.newTable("cacheVerboseMixedDependenciesOutput");
  changed.loadArray([{ value: 1 }]);
  unchanged.loadArray([{ value: 2 }]);
  const compute = async () => {
    output.loadArray([...(await changed.getData()), ...(await unchanged.getData())]);
  };

  await output.cache(compute);
  changed.filter("value = 1");
  const logs = await captureConsoleLogs(() => output.cache(compute));

  expect(logs).toContain('Table dependencies changed: "cacheVerboseChangedDependency".');
  expect(logs).toContain('Table dependencies unchanged: "cacheVerboseUnchangedDependency".');

  const hitLogs = await captureConsoleLogs(() => output.cache(compute));
  expect(hitLogs).toContain(
    'Table dependencies unchanged: "cacheVerboseChangedDependency", "cacheVerboseUnchangedDependency".',
  );

  await sdb.close();
});
test("should compare cache inputs structurally", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheStructuralInputs");
  await firstTable.cache(createCompute(firstTable), {
    inputs: [{ threshold: 2, nested: { enabled: true } }],
  });
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheStructuralInputs");
  await secondTable.cache(createCompute(secondTable), {
    inputs: [{ nested: { enabled: true }, threshold: 2 }],
  });

  expect(computationRuns).toStrictEqual(1);

  await secondSdb.close();
});
test("should compare cache inputs by array position", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: computationRuns }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheInputPositions");
  await firstTable.cache(createCompute(firstTable), { inputs: [10, 20] });
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheInputPositions");
  await secondTable.cache(createCompute(secondTable), { inputs: [20, 10] });

  expect(computationRuns).toStrictEqual(2);

  await secondSdb.close();
});
test("should preserve legacy identity for empty inputs", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheEmptyInputs");
  await firstTable.cache(createCompute(firstTable));
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheEmptyInputs");
  await secondTable.cache(createCompute(secondTable), { inputs: [] });

  expect(computationRuns).toStrictEqual(1);

  await secondSdb.close();
});
test("should exclude ttl from cache identity with inputs", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };

  const firstSdb = new SimpleDB();
  const firstTable = firstSdb.newTable("cacheInputsTtl");
  await firstTable.cache(createCompute(firstTable), {
    inputs: [1],
    ttl: 10,
  });
  await firstSdb.close();

  const secondSdb = new SimpleDB();
  const secondTable = secondSdb.newTable("cacheInputsTtl");
  await secondTable.cache(createCompute(secondTable), {
    inputs: [1],
    ttl: 20,
  });

  expect(computationRuns).toStrictEqual(1);

  await secondSdb.close();
});
test("should hash function and class inputs by source", async () => {
  let computationRuns = 0;
  const createCompute = (table: SimpleTable) => () => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };
  const transformA = (value: number) => value + 1;
  const transformB = (value: number) => value + 2;
  class StrategyA {
    run(value: number) {
      return value + 1;
    }
  }
  class StrategyB {
    run(value: number) {
      return value + 2;
    }
  }

  const run = async (
    transform: (value: number) => number,
    Strategy: typeof StrategyA | typeof StrategyB,
  ) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable("cacheCodeInputs");
    await table.cache(createCompute(table), {
      inputs: [transform, Strategy],
    });
    await sdb.close();
  };

  await run(transformA, StrategyA);
  await run(transformA, StrategyA);
  await run(transformB, StrategyB);

  expect(computationRuns).toStrictEqual(2);
});
test("should automatically track SimpleTable dependencies by generation", async () => {
  let sourceRuns = 0;
  let outputRuns = 0;
  const createSourceCompute = (source: SimpleTable, rows: { value: number }[]) => () => {
    sourceRuns++;
    source.loadArray(rows);
  };
  const createCompute = (source: SimpleTable, output: SimpleTable) => async () => {
    outputRuns++;
    output.loadArray(await source.getData());
  };
  const run = async (rows: { value: number }[]) => {
    const sdb = new SimpleDB();
    const source = sdb.newTable("cacheTableInputSource");
    const output = sdb.newTable("cacheTableInputOutput");
    await source.cache(createSourceCompute(source, rows), { inputs: [rows] });
    await output.cache(createCompute(source, output));
    const data = await output.getData();
    await sdb.close();
    return data;
  };

  expect(await run([{ value: 1 }])).toStrictEqual([{ value: 1 }]);
  expect(await run([{ value: 1 }])).toStrictEqual([{ value: 1 }]);
  expect(await run([{ value: 2 }])).toStrictEqual([{ value: 2 }]);
  expect(sourceRuns).toStrictEqual(2);
  expect(outputRuns).toStrictEqual(2);
});
test("should cache computations that read without mutating table inputs", async () => {
  let computationRuns = 0;
  const sdb = new SimpleDB();
  const source = sdb.newTable("cacheReadOnlyInputSource");
  const output = sdb.newTable("cacheReadOnlyInputOutput");
  source.loadArray([{ year: 2025 }, { year: 2026 }]);
  const compute = async () => {
    computationRuns++;
    output.loadArray(await source.getData({ conditions: "year = 2026" }));
  };

  await output.cache(compute, { inputs: [2026] });
  await output.cache(compute, { inputs: [2026] });

  expect(computationRuns).toStrictEqual(1);
  expect(await output.getData()).toStrictEqual([{ year: 2026 }]);

  await sdb.close();
});
test("should not track tables created inside the computation", async () => {
  let computationRuns = 0;
  const sdb = new SimpleDB();
  const output = sdb.newTable("cacheLocalTableOutput");
  const compute = async () => {
    computationRuns++;
    const local = sdb.newTable(`cacheLocalTable${computationRuns}`);
    local.loadArray([{ value: 1 }]);
    output.loadArray(await local.getData());
    await local.removeTable();
  };

  await output.cache(compute);
  await output.cache(compute);

  expect(computationRuns).toStrictEqual(1);
  expect(await output.getData()).toStrictEqual([{ value: 1 }]);

  await sdb.close();
});
test("should reject tables created inside the computation that are not removed", async () => {
  const sdb = new SimpleDB();
  const output = sdb.newTable("cacheLeakedLocalTableOutput");

  await assertRejects(
    () =>
      output.cache(() => {
        sdb.newTable("cacheLeakedLocalTable").loadArray([{ value: 1 }]);
      }),
    Error,
    'Call removeTable() on "cacheLeakedLocalTable" before the callback finishes to avoid downstream errors',
  );

  expect(sdb.getTables().map((table) => table.name)).toStrictEqual([output.name]);
  expect(await sdb.getTableNames()).toStrictEqual([]);

  await sdb.close();
});
test("should reject mutations of tables that existed before the computation", async () => {
  const sdb = new SimpleDB();
  const source = sdb.newTable("cacheMutatedDependencySource");
  const output = sdb.newTable("cacheMutatedDependencyOutput");
  source.loadArray([{ value: 1 }, { value: 2 }]);
  await source.run();

  await assertRejects(
    () =>
      output.cache(async () => {
        output.loadArray(await source.getData());
        source.filter("value = 2");
      }),
    Error,
    'cache() called on "cacheMutatedDependencyOutput" cannot modify pre-existing table "cacheMutatedDependencySource"',
  );

  expect(await source.getData()).toStrictEqual([{ value: 1 }, { value: 2 }]);
  expect(sdb.pendingCount).toStrictEqual(0);

  await sdb.close();
});
test("should track SimpleTable dependencies in queued SQL", async () => {
  let computationRuns = 0;
  const sdb = new SimpleDB();
  const source = sdb.newTable("cacheQueuedSqlSource");
  const output = sdb.newTable("cacheQueuedSqlOutput");
  source.loadArray([{ value: 1 }, { value: 2 }]);
  const compute = () => {
    computationRuns++;
    output
      .loadArray([{ value: 1 }, { value: 2 }])
      .filter(`value IN (SELECT value FROM "${source.name}")`);
  };

  await output.cache(compute);
  source.filter("value = 2");
  await output.cache(compute);

  expect(computationRuns).toStrictEqual(2);
  expect(await output.getData()).toStrictEqual([{ value: 2 }]);

  await sdb.close();
});
test("should invalidate SimpleTable generations when removed", async () => {
  let computationRuns = 0;
  const sdb = new SimpleDB();
  const source = sdb.newTable("cacheRemovedInputSource");
  const output = sdb.newTable("cacheRemovedInputOutput");
  source.loadArray([{ value: 1 }]);
  const compute = () => {
    computationRuns++;
    output.loadArray([{ value: computationRuns }]);
  };

  await output.cache(compute, { inputs: [source] });
  await source.removeTable();
  await output.cache(compute, { inputs: [source] });

  expect(computationRuns).toStrictEqual(2);
  expect(await output.getData()).toStrictEqual([{ value: 2 }]);

  await sdb.close();
});
test("should allow the cached table as an explicit input", async () => {
  let sourceRuns = 0;
  let transformRuns = 0;
  const createSourceCompute = (table: SimpleTable) => () => {
    sourceRuns++;
    table.loadArray([{ value: 1 }, { value: 2 }]);
  };
  const createTransformCompute = (table: SimpleTable) => () => {
    transformRuns++;
    table.filter("value = 2");
  };
  const run = async () => {
    const sdb = new SimpleDB();
    const table = sdb.newTable("cacheResultTableInput");
    await table.cache(createSourceCompute(table), { inputs: ["source-v1"] });
    await table.cache(createTransformCompute(table), { inputs: [table] });
    const data = await table.getData();
    await sdb.close();
    return data;
  };

  expect(await run()).toStrictEqual([{ value: 2 }]);
  expect(await run()).toStrictEqual([{ value: 2 }]);
  expect(sourceRuns).toStrictEqual(1);
  expect(transformRuns).toStrictEqual(1);
});
test("should invalidate a cached pipeline stage when its entry generation changes", async () => {
  let sourceRuns = 0;
  let transformRuns = 0;
  const createSourceCompute = (rows: { value: number }[]) => {
    return (table: SimpleTable) => {
      sourceRuns++;
      table.loadArray(rows);
    };
  };
  const transform = (table: SimpleTable) => {
    transformRuns++;
    table.filter("value > 1");
  };
  const run = async (rows: { value: number }[]) => {
    const sdb = new SimpleDB();
    const table = sdb.newTable("cacheImplicitTableGeneration");
    await table.cache(createSourceCompute(rows), { inputs: [rows] });
    await table.cache(transform);
    const data = await table.getData();
    await sdb.close();
    return data;
  };

  expect(await run([{ value: 1 }, { value: 2 }])).toStrictEqual([{ value: 2 }]);
  expect(await run([{ value: 1 }, { value: 2 }])).toStrictEqual([{ value: 2 }]);
  expect(await run([{ value: 1 }, { value: 3 }])).toStrictEqual([{ value: 3 }]);
  expect(sourceRuns).toStrictEqual(2);
  expect(transformRuns).toStrictEqual(2);
});
test("should restore SimpleTable generations on cache hits", async () => {
  let sourceRuns = 0;
  let outputRuns = 0;
  const createSourceCompute = (source: SimpleTable) => () => {
    sourceRuns++;
    source.loadArray([{ value: 1 }]);
  };
  const createOutputCompute = (source: SimpleTable, output: SimpleTable) => async () => {
    outputRuns++;
    output.loadArray(await source.getData());
  };
  const run = async () => {
    const sdb = new SimpleDB();
    const source = sdb.newTable("cacheGenerationSource");
    const output = sdb.newTable("cacheGenerationOutput");
    await source.cache(createSourceCompute(source));
    await output.cache(createOutputCompute(source, output));
    await sdb.close();
  };

  await run();
  await run();

  expect(sourceRuns).toStrictEqual(1);
  expect(outputRuns).toStrictEqual(1);
});
test("should invalidate SimpleTable generations after a mutation", async () => {
  let outputRuns = 0;
  const sdb = new SimpleDB();
  const source = sdb.newTable("cacheGenerationMutationSource");
  const output = sdb.newTable("cacheGenerationMutationOutput");
  source.loadArray([{ value: 1 }, { value: 2 }]);
  const compute = async () => {
    outputRuns++;
    output.loadArray(await source.getData());
  };

  await output.cache(compute);
  source.filter("value = 1");
  await output.cache(compute);

  expect(outputRuns).toStrictEqual(2);

  await sdb.close();
});
test("should invalidate SimpleTable generations after a refresh", async () => {
  let sourceRuns = 0;
  let outputRuns = 0;
  const createSourceCompute = (source: SimpleTable) => () => {
    sourceRuns++;
    source.loadArray([{ value: 1 }]);
  };
  const createOutputCompute = (source: SimpleTable, output: SimpleTable) => async () => {
    outputRuns++;
    output.loadArray(await source.getData());
  };
  const run = async () => {
    const sdb = new SimpleDB();
    const source = sdb.newTable("cacheGenerationRefreshSource");
    const output = sdb.newTable("cacheGenerationRefreshOutput");
    await source.cache(createSourceCompute(source), { ttl: 0 });
    await output.cache(createOutputCompute(source, output));
    await sdb.close();
  };

  await run();
  await run();

  expect(sourceRuns).toStrictEqual(2);
  expect(outputRuns).toStrictEqual(2);
});
test("should reject cyclic cache inputs before computing", async () => {
  const sdb = new SimpleDB();
  const table = sdb.newTable("cacheCyclicInputs");
  const cyclic: { self?: unknown } = {};
  cyclic.self = cyclic;
  let computationRuns = 0;

  await assertRejects(
    () =>
      table.cache(
        () => {
          computationRuns++;
          table.loadArray([{ value: 1 }]);
        },
        { inputs: [cyclic] },
      ),
    TypeError,
    "cache() inputs[0].self is cyclic",
  );
  expect(computationRuns).toStrictEqual(0);

  await sdb.close();
});
test("should reuse tabular cache before the TTL expires and refresh at the boundary", async () => {
  const createdAt = Date.UTC(2026, 0, 1);
  const clock = vi.spyOn(Date, "now").mockReturnValue(createdAt);
  let computationRuns = 0;
  const compute = (table: SimpleTable) => {
    computationRuns++;
    table.loadData("test/data/files/dataSummarize.json");
    table.summarize({ columns: "key2", decimals: 4 });
  };
  const getSummary = async () => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable("cachedSummaryWithTtl");
      await table.cache(compute, { ttl: 10 });
      return await table.getData();
    } finally {
      await sdb.close();
    }
  };

  try {
    const summary = await getSummary();
    expect(summary).toStrictEqual([
      {
        count: 6,
        countDistinct: 4,
        countNull: 2,
        min: 1,
        max: 22,
        mean: 9,
        median: 6.5,
        sum: 36,
        skew: 0.9669,
        stdDev: 9.7639,
        variance: 95.3333,
      },
    ]);
    expect(computationRuns).toStrictEqual(1);

    clock.mockReturnValue(createdAt + 9_999);
    expect(await getSummary()).toStrictEqual(summary);
    expect(computationRuns).toStrictEqual(1);

    clock.mockReturnValue(createdAt + 10_000);
    expect(await getSummary()).toStrictEqual(summary);
    expect(computationRuns).toStrictEqual(2);
  } finally {
    clock.mockRestore();
  }
});

test("should reuse cached geospatial values and refresh them with a zero TTL", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(Date.UTC(2026, 0, 1));
  let computationRuns = 0;
  const compute = (table: SimpleTable) => {
    computationRuns++;
    table.loadGeoData("test/geodata/files/pointsInside.json");
    table.renameColumns({ geom: "points" });
    table.extractLatLon("points", "lat", "lon");
  };
  const getPoints = async (ttl?: number) => {
    const sdb = new SimpleDB();
    try {
      const table = sdb.newTable("cachedGeospatialValues");
      await table.cache(compute, { ttl });
      table.removeColumns("points").sort();
      return await table.getData();
    } finally {
      await sdb.close();
    }
  };

  try {
    const points = await getPoints();
    expect(points).toStrictEqual([
      {
        name: "pointA",
        lat: 48.241182892559266,
        lon: -76.34553248992202,
      },
      {
        name: "pointB",
        lat: 50.15023361660323,
        lon: -73.18043031919933,
      },
      {
        name: "pointC",
        lat: 48.47150751404138,
        lon: -72.78960434234926,
      },
      {
        name: "pointD",
        lat: 47.43075362784262,
        lon: -72.2926406368759,
      },
    ]);
    expect(computationRuns).toStrictEqual(1);

    expect(await getPoints()).toStrictEqual(points);
    expect(computationRuns).toStrictEqual(1);

    expect(await getPoints(0)).toStrictEqual(points);
    expect(computationRuns).toStrictEqual(2);
  } finally {
    clock.mockRestore();
  }
});
test("should clean the cache and log cleanup after the duration when calling close", async () => {
  if (existsSync("./.sda-cache")) {
    rmSync("./.sda-cache", { recursive: true });
  }

  const sdb = new SimpleDB({ cacheVerbose: true });
  const table = sdb.newTable();
  await table.cache(() => {
    table.loadData("test/data/files/dataSummarize.json");
    table.summarize({
      columns: "key2",
      decimals: 4,
    });
  });

  // We create a fake cached file.

  const cacheSources = parseJson(readFileSync(".sda-cache/sources.json", "utf-8"));
  assert(typeof cacheSources === "object" && cacheSources !== null);
  const expectedIds = Object.keys(cacheSources);
  Object.defineProperty(cacheSources, "testForCache", {
    enumerable: true,
    value: {
      timestamp: 1720117189389,
      file: "./.sda-cache/testForCache.json",
      geo: false,
      geoColumnName: null,
    },
  });
  writeFileSync(".sda-cache/sources.json", JSON.stringify(cacheSources));
  writeFileSync(".sda-cache/testForCache.json", JSON.stringify("Hi!"));

  sdb.cacheTimeSaved = 1000;
  const logs = await captureConsoleLogs(() => sdb.close());
  const cleanupMessage = "Removing unused file from cache: ./.sda-cache/testForCache.json";
  const lines = logs.split("\n");
  expect(lines).toStrictEqual(["", "", lines[2], "", cleanupMessage, ""]);
  expect(lines[2]).toContain("SimpleDB ran for ");
  expect(lines[2]).toContain("saved by using the cache");
  expect(await captureConsoleLogs(() => sdb.close())).toStrictEqual("");

  const updatedSources = parseJson(readFileSync(".sda-cache/sources.json", "utf-8"));
  assert(typeof updatedSources === "object" && updatedSources !== null);
  const cacheSourcesIdsUpdated = Object.keys(updatedSources);
  const files = readdirSync(".sda-cache/").sort((a, b) => (a > b ? 1 : -1));

  expect({ cacheSourcesIdsUpdated, files }).toStrictEqual({
    cacheSourcesIdsUpdated: expectedIds,
    files: ["sources.json", ...expectedIds.map((id) => `${id}.db`)].sort(),
  });
});

test("should preserve cache entries from other instances when pruning is disabled", async () => {
  let computationRuns = 0;
  const compute = (table: SimpleTable) => {
    computationRuns++;
    table.loadArray([{ value: 1 }]);
  };

  const first = new SimpleDB();
  await first.newTable("sharedCacheEntry").cache(compute);
  await first.close();

  const second = new SimpleDB();
  await second.newTable("helperCacheEntry").cache((table) => {
    table.loadArray([{ value: 2 }]);
  });
  await second.close({ pruneCache: false });
  await assertRejects(() => second.connection.run("SELECT 1"));

  const third = new SimpleDB();
  try {
    const table = await third.newTable("sharedCacheEntry").cache(compute);
    expect(await table.getData()).toStrictEqual([{ value: 1 }]);
    expect(computationRuns).toBe(1);
  } finally {
    await third.close();
  }
});

test("should cache dates and retrieve dates", async () => {
  // Example from Code Like a Journalist lesson about tabular data

  const sdb = new SimpleDB({ cacheVerbose: true });
  const temperatures = sdb.newTable("temperatures");
  await temperatures.cache(async () => {
    temperatures.loadData("test/data/files/dailyTemperatures.csv");
    const cities = sdb.newTable("cities");
    cities.loadData("test/data/files/cities.csv");
    temperatures.join(cities);
    await cities.removeTable();
  });
  const firstPass = await temperatures.getTop(10);
  // await temperatures.log();

  await temperatures.cache(async () => {
    temperatures.loadData("test/data/files/dailyTemperatures.csv");
    const cities = sdb.newTable("cities");
    cities.loadData("test/data/files/cities.csv");
    temperatures.join(cities);
    await cities.removeTable();
  });
  const secondPass = await temperatures.getTop(10);
  // await temperatures.log();

  await sdb.close();

  expect(firstPass).toStrictEqual(secondPass);
});

async function captureConsoleLogs(run: () => Promise<unknown>): Promise<string> {
  const logs: string[] = [];
  const originalLog = console.log;
  console.log = (...args: unknown[]) => logs.push(args.map(String).join(" "));
  try {
    await run();
  } finally {
    console.log = originalLog;
  }
  return logs.join("\n");
}

test("cache separates identical computations using different expression syntaxes", async () => {
  let runs = 0;
  const databases = [
    new SimpleDB({ expressionSyntax: "js" }),
    new SimpleDB({ expressionSyntax: "sql" }),
    new SimpleDB({ expressionSyntax: "js" }),
    new SimpleDB({ expressionSyntax: "sql" }),
  ];
  try {
    for (const sdb of databases) {
      const table = sdb.newTable("syntaxCacheIsolation");
      await table.cache(() => {
        runs++;
        table.loadArray([{ value: 1 }]).addColumn("missing", "boolean", "NULL = NULL");
      });
      expect(await table.getData()).toStrictEqual([
        {
          value: 1,
          missing: sdb.expressionSyntax === "js" ? true : null,
        },
      ]);
    }
    expect(runs).toStrictEqual(2);
  } finally {
    for (const sdb of databases) await sdb.close();
  }
});

test("escaped quoted SQL dependencies invalidate cached results", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable('cache"quotedSource');
    const output = sdb.newTable("cacheQuotedOutput");
    await source.loadArray([{ value: 1 }, { value: 2 }]).run();
    let runs = 0;
    const compute = () => {
      runs++;
      output
        .loadArray([{ value: 1 }, { value: 2 }])
        .filter('value IN (SELECT value FROM "cache""quotedSource")');
    };
    await output.cache(compute);
    await output.cache(compute);
    expect(runs).toStrictEqual(1);
    source.filter("value = 2");
    await output.cache(compute);
    expect(runs).toStrictEqual(2);
    expect(await output.getData()).toStrictEqual([{ value: 2 }]);
  } finally {
    await sdb.close();
  }
});

test("table names in SQL literals and comments do not invalidate caches", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("cacheLiteralSource");
    const output = sdb.newTable("cacheLiteralOutput");
    await source.loadArray([{ value: 1 }, { value: 2 }]).run();
    let runs = 0;
    const compute = () => {
      runs++;
      output.loadArray([{ value: 1 }]).filter(`'cacheLiteralSource' = $$cacheLiteralSource$$
          /* cacheLiteralSource */ -- cacheLiteralSource
        `);
    };
    await output.cache(compute);
    source.filter("value = 2");
    await output.cache(compute);
    expect(runs).toStrictEqual(1);
    expect(await output.getData()).toStrictEqual([{ value: 1 }]);
  } finally {
    await sdb.close();
  }
});

test("cache rejects mutations before queuing work on multiple dependencies", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardOutput");
    const sources = ["guardSourceA", "guardSourceB"].map((name) =>
      sdb.newTable(name).loadArray([{ value: 1 }, { value: 2 }]),
    );
    await output.cache(async (table) => {
      for (const source of sources) {
        assertThrows(
          () => {
            source.filter("value = 2");
          },
          Error,
          "cannot modify pre-existing table",
        );
        expect(source.pendingOps.length).toStrictEqual(0);
        expect(await source.getData()).toStrictEqual([{ value: 1 }, { value: 2 }]);
      }
      table.loadArray([{ value: 3 }]).filter("value = 3");
    });
    expect(await output.getData()).toStrictEqual([{ value: 3 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache rejects async removal and rename before changing dependencies", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardAsyncSource").loadArray([{ value: 1 }]);
    const output = sdb.newTable("guardAsyncOutput").loadArray([{ value: 2 }]);
    const mutations = [
      () => source.removeTable(),
      () => source.renameTable("guardRenamedSource"),
      () => sdb.removeTables(source.name.toUpperCase()),
      () => sdb.removeTables([output, source]),
      () => sdb.removeTables("all"),
      () => sdb.selectTables(output),
    ];
    for (const mutation of mutations) {
      await assertRejects(
        () =>
          output.cache(async () => {
            // No part of a bulk removal may run before all targets are checked.
            await mutation();
          }),
        Error,
        "cannot modify pre-existing table",
      );
      expect(source.name).toStrictEqual("guardAsyncSource");
      expect(await source.getData()).toStrictEqual([{ value: 1 }]);
      expect(await output.getData()).toStrictEqual([{ value: 2 }]);
      expect(sdb.getTables()).toStrictEqual([source, output]);
    }
  } finally {
    await sdb.close();
  }
});

test("cache cleans up materialized and queued temporary tables after rejection", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardCleanupOutput").loadArray([{ value: 1 }]);
    await assertRejects(
      () =>
        output.cache(async (table) => {
          const local = sdb.newTable("guardMaterializedLocal").loadArray([
            {
              value: 2,
            },
          ]);
          await local.getData();
          await local.renameTable("guardRenamedLocal");
          sdb.newTable("guardQueuedLocal").loadArray([{ value: 3 }]);
          table.filter("value = 99");
        }),
      Error,
      "did not remove them",
    );
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(await sdb.getTableNames()).toStrictEqual([output.name]);
    expect(await output.getData()).toStrictEqual([{ value: 1 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache tracks dependencies opened with getTable", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE annual AS SELECT 2024 AS year");
    const output = sdb.newTable("discoveredDependencyOutput");
    let runs = 0;
    const compute = async (table: SimpleTable) => {
      runs++;
      const annual = await sdb.getTable("annual");
      assertThrows(() => annual.filter("year = 2024"), Error, "cannot modify pre-existing table");
      table.loadArray([{ count: (await annual.getData()).length }]);
    };

    await output.cache(compute);
    await output.cache(compute);
    expect(runs).toBe(1);

    const annual = await sdb.getTable("annual");
    await annual.loadArray([{ year: 2024 }, { year: 2025 }]).run();
    await output.cache(compute);
    expect(runs).toBe(2);
    expect(await output.getData()).toStrictEqual([{ count: 2 }]);
  } finally {
    await sdb.close();
  }
});

test("cache cleanup preserves a discovered table and removes a leaked temporary table", async () => {
  const sdb = new SimpleDB();
  try {
    await sdb.customQuery("CREATE TABLE annual AS SELECT 2024 AS year");
    const output = sdb.newTable("discoveredDependencyCleanup");
    await assertRejects(
      () =>
        output.cache(async () => {
          const annual = await sdb.getTable("annual");
          expect(await annual.getData()).toStrictEqual([{ year: 2024 }]);
          const scratch = sdb.newTable("scratch").loadArray([{ year: 2025 }]);
          expect(await sdb.getTable("scratch")).toBe(scratch);
          await scratch.run();
        }),
      Error,
      'cache() created table "scratch" but did not remove it',
    );
    expect(await sdb.getTableNames()).toStrictEqual(["annual"]);
    const annual = await sdb.getTable("annual");
    expect(await annual.getData()).toStrictEqual([{ year: 2024 }]);
  } finally {
    await sdb.close();
  }
});

test("cache does not execute leaked temporary table builders", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardUnexecutedOutput");
    let executions = 0;
    await assertRejects(
      () =>
        output.cache(() => {
          sdb
            .newTable("guardUnexecutedLocal")
            .loadArray([{ value: 1 }])
            .updateWithJS((rows) => {
              executions++;
              return rows;
            });
        }),
      Error,
      "did not remove it",
    );
    expect(executions).toStrictEqual(0);
    expect(await sdb.getTableNames()).toStrictEqual([]);
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache cleans up temporary tables and pending work when compute throws", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardThrownOutput").loadArray([{ value: 1 }]);
    await assertRejects(
      () =>
        output.cache(async (table) => {
          await sdb
            .newTable("guardThrownLocal")
            .loadArray([{ value: 2 }])
            .run();
          table.filter("value = 99");
          throw new Error("callback failed");
        }),
      Error,
      "callback failed",
    );
    expect(await output.getData()).toStrictEqual([{ value: 1 }]);
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(await sdb.getTableNames()).toStrictEqual([output.name]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("nested cache callbacks respect both inner and outer mutation guards", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardNestedSource").loadArray([{ value: 1 }]);
    const output = sdb.newTable("guardNestedOutput").loadArray([{ value: 2 }]);
    await output.cache(async (table) => {
      const local = sdb.newTable("guardNestedLocal");
      await assertRejects(
        () =>
          local.cache(() => {
            source.filter("value = 99");
          }),
        Error,
        'cache() called on "guardNestedOutput"',
      );
      await assertRejects(
        () =>
          local.cache(() => {
            table.filter("value = 99");
          }),
        Error,
        'cache() called on "guardNestedLocal"',
      );
      await local.cache((inner) => {
        inner.loadArray([{ value: 3 }]);
      });
      table.loadArray(await local.getData());
      await local.removeTable();
    });
    expect(await source.getData()).toStrictEqual([{ value: 1 }]);
    expect(await output.getData()).toStrictEqual([{ value: 3 }]);
    expect(sdb.getTables()).toStrictEqual([source, output]);
  } finally {
    await sdb.close();
  }
});

test("nested cache cannot replace a dependency with a cache hit", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardNestedHitSource");
    const compute = (table: SimpleTable) => {
      table.loadArray([{ value: 1 }]);
    };
    await source.cache(compute);
    const output = sdb.newTable("guardNestedHitOutput");
    await assertRejects(
      () =>
        output.cache(async () => {
          await source.cache(compute);
        }),
      Error,
      "cannot modify pre-existing table",
    );
    expect(await source.getData()).toStrictEqual([{ value: 1 }]);
  } finally {
    await sdb.close();
  }
});

test("cache guards mutations issued while flushing an async barrier", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardBarrierSource").loadArray([{ value: 1 }]);
    const output = sdb.newTable("guardBarrierOutput").loadArray([{ value: 2 }]);
    await assertRejects(
      () =>
        output.cache((table) => {
          queueAsyncBarrier(table, {
            method: "guardBarrier()",
            parameters: null,
            execute: async () => {
              await Promise.resolve();
              source.filter("value = 99");
            },
          });
        }),
      Error,
      "cannot modify pre-existing table",
    );
    expect(await source.getData()).toStrictEqual([{ value: 1 }]);
    expect(await output.getData()).toStrictEqual([{ value: 2 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache cleans up temporary tables created during the final flush", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardFinalFlushOutput");
    await assertRejects(
      () =>
        output.cache((table) => {
          queueAsyncBarrier(table, {
            method: "guardFinalFlush()",
            parameters: null,
            execute: async () => {
              await sdb
                .newTable("guardFinalFlushLocal")
                .loadArray([
                  {
                    value: 1,
                  },
                ])
                .run();
            },
          });
        }),
      Error,
      "did not remove it",
    );
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(await sdb.getTableNames()).toStrictEqual([]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache failure inside an async barrier discards captured work", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardEnclosingBarrierOutput").loadArray([
      {
        value: 1,
      },
    ]);
    queueAsyncBarrier(output, {
      method: "guardEnclosingBarrier()",
      parameters: null,
      execute: async () => {
        await assertRejects(
          () =>
            output.cache((table) => {
              table.filter("value = 99");
              sdb.newTable("guardEnclosingBarrierLocal").loadArray([
                {
                  value: 2,
                },
              ]);
            }),
          Error,
          "did not remove it",
        );
        expect(await output.getData()).toStrictEqual([{ value: 1 }]);
      },
    });
    await output.run();
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(await sdb.getTableNames()).toStrictEqual([output.name]);
    expect(await output.getData()).toStrictEqual([{ value: 1 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache cleanup does not drain unrelated work in an enclosing async barrier", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardIndependentOutput");
    const other = sdb.newTable("guardIndependentOther");
    let executions = 0;
    queueAsyncBarrier(output, {
      method: "guardIndependent()",
      parameters: null,
      execute: async () => {
        const entered = Promise.withResolvers<void>();
        const resume = Promise.withResolvers<void>();
        const computation = output.cache(async () => {
          sdb.newTable("guardIndependentLocal").loadArray([{ value: 1 }]);
          entered.resolve();
          await resume.promise;
        });
        await entered.promise;
        queueAsyncBarrier(other, {
          method: "independentWork()",
          parameters: null,
          execute: async () => {
            executions++;
            await Promise.resolve();
          },
        });
        resume.resolve();
        await assertRejects(() => computation, Error, "did not remove it");
        expect(executions).toStrictEqual(0);
        await other.run();
        expect(executions).toStrictEqual(1);
      },
    });
    await output.run();
    expect(sdb.getTables()).toStrictEqual([output, other]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache cleanup preserves existing tables with case-conflicting handles", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardCaseSource").loadArray([{ value: 1 }]);
    const output = sdb.newTable("guardCaseOutput");
    await source.run();
    await assertRejects(() =>
      output.cache(() => {
        sdb.newTable(source.name.toUpperCase());
      }),
    );
    expect(await source.getData()).toStrictEqual([{ value: 1 }]);
    expect(sdb.getTables()).toStrictEqual([source, output]);
    expect(await sdb.getTableNames()).toStrictEqual([source.name]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

for (const kind of ["asyncBarrier", "updateWithJS"] as const) {
  test(`cache guards ${kind} mutations flushed by a concurrent observer`, async () => {
    const sdb = new SimpleDB();
    try {
      const source = sdb.newTable(`guardConcurrentSource_${kind}`).loadArray([{ value: 1 }]);
      const output = sdb.newTable(`guardConcurrentOutput_${kind}`).loadArray([{ value: 2 }]);
      const entered = Promise.withResolvers<void>();
      const resume = Promise.withResolvers<void>();
      const computation = output.cache(async (table) => {
        if (kind === "asyncBarrier") {
          queueAsyncBarrier(table, {
            method: "concurrentMutation()",
            parameters: null,
            execute: async () => {
              await Promise.resolve();
              source.filter("value = 99");
            },
          });
        } else {
          table.updateWithJS((rows) => {
            source.filter("value = 99");
            return rows;
          });
        }
        entered.resolve();
        await resume.promise;
      });
      await entered.promise;
      try {
        await assertRejects(() => output.getData(), Error, "cannot modify pre-existing table");
      } finally {
        resume.resolve();
        await computation;
      }
      expect(await source.getData()).toStrictEqual([{ value: 1 }]);
      expect(await output.getData()).toStrictEqual([{ value: 2 }]);
      expect(sdb.getTables()).toStrictEqual([source, output]);
      expect(sdb.pendingCount).toStrictEqual(0);
    } finally {
      await sdb.close();
    }
  });
}

test("cache tracks dependencies read by a concurrent observer's async barrier", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardConcurrentReadSource").loadArray([{ value: 1 }]);
    const output = sdb.newTable("guardConcurrentReadOutput");
    const entered = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    let executions = 0;
    const compute = async (table: SimpleTable) => {
      queueAsyncBarrier(table, {
        method: "concurrentRead()",
        parameters: null,
        execute: async () => {
          executions++;
          table.loadArray(await source.getData());
        },
      });
      entered.resolve();
      await resume.promise;
    };
    const computation = output.cache(compute);
    await entered.promise;
    try {
      expect(await output.getData()).toStrictEqual([{ value: 1 }]);
    } finally {
      resume.resolve();
      await computation;
    }
    await output.cache(compute);
    expect(executions).toStrictEqual(1);
    source.loadArray([{ value: 3 }]);
    await output.cache(compute);
    expect(executions).toStrictEqual(2);
    expect(await output.getData()).toStrictEqual([{ value: 3 }]);
  } finally {
    await sdb.close();
  }
});

test("cache cleans up temporary tables created by a concurrent observer's barrier", async () => {
  const sdb = new SimpleDB();
  try {
    const output = sdb.newTable("guardConcurrentCleanupOutput").loadArray([{ value: 1 }]);
    const entered = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    const computation = output.cache(async (table) => {
      queueAsyncBarrier(table, {
        method: "concurrentTemporaryTable()",
        parameters: null,
        execute: async () => {
          await sdb
            .newTable("guardConcurrentCleanupLocal")
            .loadArray([{ value: 2 }])
            .run();
        },
      });
      entered.resolve();
      await resume.promise;
    });
    await entered.promise;
    try {
      await output.run();
    } finally {
      resume.resolve();
      await assertRejects(() => computation, Error, "did not remove it");
    }
    expect(sdb.getTables()).toStrictEqual([output]);
    expect(await sdb.getTableNames()).toStrictEqual([output.name]);
    expect(await output.getData()).toStrictEqual([{ value: 1 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache does not guard unrelated barriers queued outside its callback", async () => {
  const sdb = new SimpleDB();
  try {
    const source = sdb.newTable("guardUnrelatedSource").loadArray([
      {
        value: 1,
      },
    ]);
    const output = sdb.newTable("guardUnrelatedOutput").loadArray([
      {
        value: 2,
      },
    ]);
    const entered = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    const computation = output.cache(async () => {
      entered.resolve();
      await resume.promise;
    });
    await entered.promise;
    queueAsyncBarrier(source, {
      method: "unrelatedMutation()",
      parameters: null,
      execute: async () => {
        await Promise.resolve();
        source.loadArray([{ value: 3 }]);
      },
    });
    resume.resolve();
    await computation;
    expect(await source.getData()).toStrictEqual([{ value: 3 }]);
    expect(await output.getData()).toStrictEqual([{ value: 2 }]);
    expect(sdb.pendingCount).toStrictEqual(0);
  } finally {
    await sdb.close();
  }
});

test("cache excludes unrelated JSON unnest queued outside its callback", async () => {
  const sdb = new SimpleDB();
  try {
    const unrelated = sdb.newTable("guardUnrelatedUnnestSource");
    await unrelated.loadArray([{ items: [1, 2] }], { columnTypes: { items: "JSON" } }).run();
    const output = sdb.newTable("guardUnrelatedUnnestOutput");
    const entered = Promise.withResolvers<void>();
    const resume = Promise.withResolvers<void>();
    let calls = 0;
    const compute = async (table: SimpleTable) => {
      calls++;
      entered.resolve();
      await resume.promise;
      table.loadArray([{ value: 42 }]);
    };
    const computation = output.cache(compute);
    await entered.promise;
    try {
      unrelated.unnest("items");
    } finally {
      resume.resolve();
      await computation;
    }
    expect(await unrelated.getData()).toStrictEqual([{ items: "1" }, { items: "2" }]);
    await unrelated.filter("items::INTEGER = 1").run();
    await output.cache(compute);
    expect(calls).toBe(1);
    expect(await output.getData()).toStrictEqual([{ value: 42 }]);
  } finally {
    await sdb.close();
  }
});

for (const change of ["remove", "replace", "rename", "retain"]) {
  test(`cache restores VSS definitions after a column change (${change}) without recomputing`, async () => {
    let runs = 0;
    const compute = (table: SimpleTable) => {
      runs++;
      table
        .loadArray([{ id: 1, vector: [1, 2] }], { columnTypes: { vector: "FLOAT[2]" } })
        .createVssIndex("VECTOR", { M: 8 });
      if (change === "remove") table.removeColumns("vector");
      if (change === "replace")
        table.removeColumns("vector").addColumn("vector", "FLOAT[2]", "[2, 3]");
      if (change === "rename") table.renameColumns({ Vector: "embedding" });
      if (change === "retain") table.addColumn("label", "string", "'test'");
    };
    const indexed = change === "rename" || change === "retain";
    for (const restored of [false, true]) {
      const sdb = new SimpleDB();
      try {
        const table = sdb.newTable(`cachedVectors_${change}`);
        await table.cache(compute);
        expect(runs).toBe(1);
        if (indexed) {
          expect(table.indexes).toMatchObject([
            {
              column: change === "rename" ? "embedding" : "VECTOR",
              options: { M: 8 },
            },
          ]);
        } else {
          expect(table.indexes).toStrictEqual([]);
        }
        const indexes = await sdb.customQuery("SELECT index_name FROM duckdb_indexes()", {
          returnData: true,
        });
        expect(indexes).toHaveLength(restored && indexed ? 1 : 0);
      } finally {
        await sdb.close();
      }
    }
  });
}

for (const change of ["rename", "remove", "wildcard"]) {
  test(`cache restores mixed indexes after an FTS column change (${change})`, async () => {
    let runs = 0;
    const compute = (table: SimpleTable) => {
      runs++;
      table
        .loadArray(
          [
            { id: 1, title: "zebra", notes: "election", vector: [1, 2] },
            { id: 2, title: "tree", notes: "budget", vector: [3, 4] },
          ],
          { columnTypes: { vector: "FLOAT[2]" } },
        )
        .createFtsIndex("id", "title")
        .createVssIndex("vector");
      if (change === "rename")
        table.renameColumns({ id: "key", title: "body", vector: "embedding" });
      else if (change === "wildcard") table.renameColumns({ title: "*" });
      else table.selectColumns(["id", "vector"]);
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      const sdb = new SimpleDB();
      try {
        const table = sdb.newTable(`cachedMixed_${change}`);
        await table.cache(compute);
        expect(runs).toBe(1);
        if (change === "rename") {
          expect(table.indexes).toMatchObject([
            { kind: "fts", idColumn: "key", textColumn: "body" },
            { kind: "vss", column: "embedding" },
          ]);
          expect(
            await table
              .bm25("zebra", "key", "body", 1, { outputTable: "results" })
              .getValues("key"),
          ).toStrictEqual([1]);
        } else {
          expect(table.indexes).toMatchObject([{ kind: "vss", column: "vector" }]);
          expect(
            await sdb.customQuery(
              "SELECT schema_name FROM duckdb_schemas() WHERE starts_with(schema_name, 'fts_main_')",
              { returnData: true },
            ),
          ).toStrictEqual([]);
        }
      } finally {
        await sdb.close();
      }
    }
  });
}
