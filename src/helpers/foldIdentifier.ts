/**
 * Normalizes a column or table name for case-insensitive comparison in DuckDB.
 * DuckDB treats A–Z and a–z as equivalent and leaves other characters unchanged.
 *
 * @example
 * ```ts
 * import { foldIdentifier } from "@nshiab/simple-data-analysis-core/helpers";
 *
 * foldIdentifier("ID") === foldIdentifier("id"); // true
 * ```
 *
 * @param identifier - The column or table name to compare.
 * @returns The normalized identifier.
 */
export default function foldIdentifier(identifier: string): string {
  return identifier.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}
