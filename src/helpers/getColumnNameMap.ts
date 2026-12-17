import foldIdentifier from "./foldIdentifier.ts";
import type { TableSchema } from "./pendingOps.ts";

/** Look up the original spelling of each column by its folded DuckDB identifier. */
export default function getColumnNameMap(schema: TableSchema): Map<string, string> {
  return new Map(Object.keys(schema).map((name) => [foldIdentifier(name), name]));
}
