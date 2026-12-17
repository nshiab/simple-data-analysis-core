import assertNewColumns from "../helpers/assertNewColumns.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import getCombinations from "../helpers/getCombinations.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import resolveOutputTable from "../helpers/resolveOutputTable.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import type { TableSchema } from "../helpers/pendingOps.ts";
import validateNumericalAnalysis from "../helpers/validateNumericalAnalysis.ts";

export default function linearRegressions(
  simpleTable: SimpleTable,
  options: {
    x?: string;
    y?: string;
    by?: string | string[];
    decimals?: number;
    outputTable?: string | boolean;
  } = {},
): SimpleTable {
  options = structuredClone(options);
  options.outputTable = resolveOutputTable(simpleTable, options.outputTable);

  if (typeof options.outputTable === "string") {
    const outputTable = simpleTable.sdb.newTable(options.outputTable);
    queueOp(outputTable, {
      kind: "barrier",
      method: "linearRegressions()",
      parameters: { options },
      execute: async () => {
        const permutations = getLinearRegressionsPermutations(
          await simpleTable.getTypes(),
          options,
          simpleTable.name,
        );
        await queryDB(
          simpleTable,
          `CREATE OR REPLACE TABLE ${quoteIdentifier(outputTable.name)} AS ${linearRegressionsSelect(
            `${quoteIdentifier(simpleTable.name)}`,
            permutations,
            options,
          )}`,
          mergeOptions(simpleTable, {
            table: outputTable.name,
            method: "linearRegressions()",
            parameters: {
              options,
              "permutations (computed)": permutations,
            },
            values: linearRegressionsValues(permutations),
          }),
        );
      },
    });
    return outputTable;
  }

  queueOp(simpleTable, {
    kind: "fusable",
    columnChanges: { keep: options.by ?? [] },
    method: "linearRegressions()",
    parameters: { options },
    needsSchema: true,
    values: (types) =>
      linearRegressionsValues(getLinearRegressionsPermutations(types, options, simpleTable.name)),
    buildSelect: (input, types) =>
      linearRegressionsSelect(
        input,
        getLinearRegressionsPermutations(types, options, simpleTable.name),
        options,
      ),
  });
  return simpleTable;
}

function linearRegressionsValues(permutations: [string, string][]): string[] {
  return permutations.flatMap(([x, y]) => [x, y]);
}

function getLinearRegressionsPermutations(
  types: TableSchema,
  options: { x?: string; y?: string; by?: string | string[] },
  tableName: string,
): [string, string][] {
  const by = options.by ? stringToArray(options.by) : [];
  assertNewColumns({}, [...by, "x", "y", "slope", "yIntercept", "r2"], "linearRegressions()");
  const columns = validateNumericalAnalysis(types, options, "linearRegressions()", tableName);
  const permutations: [string, string][] = [];
  if (options.x === undefined) {
    const combinations = getCombinations(columns, 2);
    for (const c of combinations) {
      permutations.push(c);
      permutations.push([c[1], c[0]]);
    }
  } else if (options.y === undefined) {
    for (const col of columns) {
      if (col !== options.x) {
        permutations.push([options.x, col]);
      }
    }
  } else {
    permutations.push([options.x, options.y]);
  }
  return permutations;
}

function linearRegressionsSelect(
  input: string,
  permutations: [string, string][],
  options: {
    by?: string | string[];
    decimals?: number;
  },
) {
  const by = options.by ? stringToArray(options.by) : [];

  const groupBy =
    by.length === 0 ? "" : ` GROUP BY ${by.map((d) => `${quoteIdentifier(d)}`).join(",")}`;

  const catSelect = by.length > 0 ? `${by.map((d) => `${quoteIdentifier(d)}`).join(",")}, ` : "";

  // One UNION ALL branch per permutation (each with a distinct pair of
  // literals, so deduplication would never remove anything). DuckDB runs the
  // branches as concurrent pipelines, which parallelizes the aggregates
  // better than computing them all in one scan.
  const branches = permutations.map((perm) => {
    const expressions = [
      ["slope", "REGR_SLOPE"],
      ["yIntercept", "REGR_INTERCEPT"],
      ["r2", "REGR_R2"],
    ].map(([alias, fn]) => {
      const expression =
        typeof options.decimals === "number"
          ? `ROUND(${fn}(${quoteIdentifier(perm[1])}, ${quoteIdentifier(
              perm[0],
            )}), ${options.decimals})`
          : `${fn}(${quoteIdentifier(perm[1])}, ${quoteIdentifier(perm[0])})`;
      return `${expression} AS ${quoteIdentifier(alias)}`;
    });
    return `SELECT ${catSelect}? AS ${quoteIdentifier("x")}, ? AS ${quoteIdentifier(
      "y",
    )}, ${expressions.join(", ")}
        FROM ${input}${groupBy}`;
  });

  return branches.join("\nUNION ALL\n");
}
