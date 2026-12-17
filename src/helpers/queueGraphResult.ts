import roundExpression, { validateDecimals } from "./roundExpression.ts";
import type { DuckDBValue } from "@duckdb/node-api";
import type SimpleTable from "../class/SimpleTable.ts";
import type { TableSchema } from "./pendingOps.ts";
import queueOp from "./queueOp.ts";
import quoteIdentifier from "./quoteIdentifier.ts";
import resolveOutputTable from "./resolveOutputTable.ts";

type GraphResult = {
  decimals?: number;
  roundedColumns?: string[];
  buildSelect: (input: string, schema: TableSchema) => string;
  method: string;
  outputSchema: (schema: TableSchema) => TableSchema;
  outputTable?: string | boolean;
  parameters: { [key: string]: unknown };
  preflight?: (input: SimpleTable) => Promise<void>;
  values: (schema: TableSchema) => DuckDBValue[];
};

/** Queues a graph SELECT for overwrite or a source-preserving output table. */
export default function queueGraphResult(
  simpleTable: SimpleTable,
  result: GraphResult,
): SimpleTable {
  validateDecimals(result.decimals);
  const resolvedOutput = resolveOutputTable(simpleTable, result.outputTable);
  const outputTable =
    typeof resolvedOutput === "string" ? simpleTable.sdb.newTable(resolvedOutput) : simpleTable;

  if (outputTable !== simpleTable) {
    queueOp(outputTable, {
      kind: "source",
      method: result.method,
      parameters: result.parameters,
      rawSQL: [quoteIdentifier(simpleTable.name)],
      buildSelect: () => `SELECT * FROM ${quoteIdentifier(simpleTable.name)}`,
    });
  }

  // A separate barrier keeps invalid-event checks observable after LIMIT 0.
  const preflight = result.preflight;
  if (preflight !== undefined) {
    queueOp(outputTable, {
      kind: "barrier",
      method: result.method,
      parameters: result.parameters,
      execute: () => preflight(outputTable),
    });
  }

  queueOp(outputTable, {
    kind: "fusable",
    columnChanges: "clear",
    method: result.method,
    parameters: result.parameters,
    needsSchema: true,
    values: result.values,
    buildSelect: (input, schema) => {
      const select = result.buildSelect(input, schema);
      if (result.decimals === undefined || !result.roundedColumns?.length) return select;
      const outputSchema = result.outputSchema(schema);
      const replacements = result.roundedColumns.map(
        (column) =>
          `${roundExpression(quoteIdentifier(column), result.decimals, outputSchema[column])} AS ${quoteIdentifier(column)}`,
      );
      return `SELECT * REPLACE (${replacements.join(", ")}) FROM (${select})`;
    },
    outputSchema: result.decimals === undefined ? result.outputSchema : undefined,
  });
  return outputTable;
}
