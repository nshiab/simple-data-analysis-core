import { test, expect } from "vite-plus/test";

import type { DuckDBConnection } from "@duckdb/node-api";
import runQuery from "../../../src/helpers/runQuery.ts";

test("runQuery omits the bindings argument when there are no values", async () => {
  const argumentCounts: number[] = [];
  let closedResults = 0;
  const connection = {
    run: (...args: unknown[]) => {
      argumentCounts.push(args.length);
      return Promise.resolve({
        closeSync: () => {
          closedResults++;
        },
      });
    },
  } as unknown as DuckDBConnection;
  const options = {
    method: null,
    parameters: null,
    logSQL: false,
    explainSQL: false,
  };

  await runQuery("CREATE TABLE empty_values(value INTEGER)", connection, false, {
    ...options,
    values: [],
  });
  await runQuery("INSERT INTO empty_values VALUES (?)", connection, false, {
    ...options,
    values: [1],
  });

  expect(argumentCounts).toStrictEqual([1, 2]);
  expect(closedResults).toStrictEqual(2);
});
