import foldIdentifier from "./foldIdentifier.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

/**
 * Checks proposed output names against the input schema and each other.
 * DuckDB treats ASCII letters as case insensitive even in quoted identifiers.
 * Run this check with the schema at the point the operation executes.
 *
 * @example
 * ```ts
 * assertNewColumns({ id: "INTEGER" }, ["label", "score"], "classify()");
 * ```
 *
 * @param schema - The columns that must remain available under their current names.
 * @param newColumns - Names to add in this operation.
 * @param method - Calling method name, including parentheses.
 * @returns Nothing. Throws on the first conflicting name.
 */
export default function assertNewColumns(
  schema: { [column: string]: string },
  newColumns: string[],
  method: string,
): void {
  const used = new Set(Object.keys(schema).map(foldIdentifier));
  for (const column of newColumns) {
    if (column.length === 0 || column.includes("\0")) {
      throw new Error(
        `${method} invalid column name ${JSON.stringify(column)}. Choose a nonempty name without null characters.`,
      );
    }
    const name = foldIdentifier(column);
    if (used.has(name)) {
      throw new Error(
        `${method} the column ${quoteIdentifier(column)} already exists. Choose a different name or remove the existing column first with removeColumns().`,
      );
    }
    used.add(name);
  }
}
