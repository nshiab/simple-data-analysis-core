import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import scanSQL from "./scanSQL.ts";
import foldIdentifier from "./foldIdentifier.ts";
import { getRegisteredTables } from "./tableRegistry.ts";

/**
 * Finds registered table identifiers in SQL, excluding literals and comments.
 * Matching is conservative: column names and aliases also count as references.
 * DuckDB folds ASCII letters in both quoted and unquoted identifiers.
 */
export default function referencedTables(sql: readonly string[], sdb: SimpleDB): SimpleTable[] {
  const identifiers = new Set<string>();
  for (const fragment of sql) {
    let previousIdentifier: string | undefined;
    for (const token of scanSQL(fragment)) {
      if (token.kind === "trivia") continue;
      if (
        token.text === "(" &&
        (previousIdentifier === "query" || previousIdentifier === "query_table")
      ) {
        // DuckDB can compute the SQL or table name from expressions. Any
        // registered table may be needed for execution and cache invalidation.
        return [...getRegisteredTables(sdb)];
      }
      if (token.kind === "quoted" && token.text.startsWith('"')) {
        previousIdentifier = foldIdentifier(token.text.slice(1, -1).replaceAll('""', '"'));
      } else if (token.kind === "sql" && /^[\p{L}_][\p{L}\p{N}_$]*$/u.test(token.text)) {
        previousIdentifier = foldIdentifier(token.text);
      } else {
        previousIdentifier = undefined;
      }
      if (previousIdentifier !== undefined) identifiers.add(previousIdentifier);
    }
  }
  return getRegisteredTables(sdb).filter((table) => identifiers.has(foldIdentifier(table.name)));
}
