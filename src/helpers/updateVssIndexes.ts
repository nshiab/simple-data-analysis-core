import type SimpleTable from "../class/SimpleTable.ts";
import foldIdentifier from "./foldIdentifier.ts";

export type VssColumnChange =
  | "clear"
  | { keep: string | string[] }
  | { remove: string | string[] }
  | { rename: Record<string, string> }
  | ((column: string) => string | undefined);

// A definition tells cache() which index to rebuild. Even when DuckDB replaces
// the physical table, that definition follows the original vector column.
export default function updateVssIndexes(table: SimpleTable, change: VssColumnChange) {
  for (let i = table.indexes.length - 1; i >= 0; i--) {
    const index = table.indexes[i];
    if (index.kind !== "vss") continue;
    const column = mappedColumn(index.column, change);
    if (column === undefined) table.indexes.splice(i, 1);
    else if (column !== index.column) table.indexes[i] = { ...index, column };
  }
}

function mappedColumn(column: string, change: VssColumnChange): string | undefined {
  if (change === "clear") return undefined;
  if (typeof change === "function") return change(column);
  const folded = foldIdentifier(column);
  const matches = (name: string) => foldIdentifier(name) === folded;
  if ("rename" in change) {
    const source = Object.keys(change.rename).find(matches);
    return source === undefined ? column : change.rename[source];
  }
  const includes = (names: string | string[]) =>
    typeof names === "string" ? matches(names) : names.some(matches);
  if ("keep" in change) return includes(change.keep) ? column : undefined;
  return includes(change.remove) ? undefined : column;
}
