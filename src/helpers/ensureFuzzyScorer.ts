import { BLOB, DOUBLE, DuckDBScalarFunction, type DuckDBBlobVector } from "@duckdb/node-api";
import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import { fuzzyMethods, type FuzzyMethod } from "./buildFuzzyMatchSql.ts";
import createFuzzyScorer from "./createFuzzyScorer.ts";
import ensureRapidFuzz from "./ensureRapidFuzz.ts";
import type queryDB from "./queryDB.ts";

const registered = new WeakMap<SimpleDB, Set<FuzzyMethod>>();
// The default VARCHAR decoder drops leading U+FEFF, which counts towards similarity.
const decoder = new TextDecoder("utf-8", { ignoreBOM: true });

export default async function ensureFuzzyScorer(
  table: SimpleTable,
  method: FuzzyMethod,
  backend: "native" | "portable" = "native",
  options: Parameters<typeof queryDB>[2],
): Promise<void> {
  if (!fuzzyMethods.includes(method))
    throw new Error(`Fuzzy matching method must be one of ${fuzzyMethods.join(", ")}.`);
  if (backend === "native") return ensureRapidFuzz(table, options);
  if (backend !== "portable") throw new Error("Fuzzy matching backend must be native or portable.");

  const sdb = await table.sdb.start();
  const methods = registered.get(sdb) ?? new Set<FuzzyMethod>();
  if (methods.has(method)) return;

  sdb.connection!.registerScalarFunction(
    DuckDBScalarFunction.create({
      name: `__sda_${method}`,
      parameterTypes: [BLOB, BLOB],
      returnType: DOUBLE,
      mainFunction(_info, input, output) {
        const left = input.getColumnVector(0) as DuckDBBlobVector;
        const right = input.getColumnVector(1) as DuckDBBlobVector;
        // Cache prepared strings only for the current DuckDB vector.
        const score = createFuzzyScorer(method);
        const count = input.rowCount;
        for (let i = 0; i < count; i++) {
          const a = left.getItemBytes(i);
          const b = right.getItemBytes(i);
          output.setItem(
            i,
            a === null || b === null ? null : score(decoder.decode(a), decoder.decode(b)),
          );
        }
        output.flush();
      },
    }),
  );
  methods.add(method);
  registered.set(sdb, methods);
}
