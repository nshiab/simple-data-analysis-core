import foldIdentifier from "./foldIdentifier.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

/**
 * Checks proposed output names against the input schema and each other.
 * Column names are case-insensitive for A–Z only, even when quoted.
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
  const existing = new Set(Object.keys(schema).map(foldIdentifier));
  const outputs = new Map<string, string>();
  for (const column of newColumns) {
    if (column.length === 0 || column.includes("\0")) {
      throw new Error(
        `${method} invalid column name ${JSON.stringify(column)}. Choose a nonempty name without null characters.`,
      );
    }
    const name = foldIdentifier(column);
    if (existing.has(name)) {
      throw new Error(
        `${method} the column ${quoteIdentifier(column)} already exists. Choose a different name or remove the existing column first with removeColumns().`,
      );
    }
    const duplicate = outputs.get(name);
    if (duplicate !== undefined) {
      throw new Error(
        `${method} output columns ${quoteIdentifier(duplicate)} and ${quoteIdentifier(column)} refer to the same column. Choose distinct output names.`,
      );
    }
    outputs.set(name, column);
  }
}
