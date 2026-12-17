import type SimpleTable from "../class/SimpleTable.ts";
import type { IndexDefinition } from "./indexDefinitions.ts";
import type { ColumnChanges } from "./pendingOps.ts";
import foldIdentifier from "./foldIdentifier.ts";
import mergeOptions from "./mergeOptions.ts";
import queryDB from "./queryDB.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

export default async function updateIndexes(table: SimpleTable, changes: ColumnChanges[]) {
  for (let i = table.indexes.length - 1; i >= 0; i--) {
    const index = table.indexes[i];
    if (index.kind === "vss") {
      // DuckDB drops the physical index on replacement. Keep its definition
      // for cache restoration only while the original vector survives.
      const column = mappedColumn(index.column, changes, index.kind);
      if (column === undefined) table.indexes.splice(i, 1);
      else if (column !== index.column) table.indexes[i] = { ...index, column };
      continue;
    }

    // The FTS schema survives table replacement. Its documents store ID
    // values, while its fields table also stores the name of the text column.
    const idColumn = mappedColumn(index.idColumn, changes, index.kind);
    const textColumn = mappedColumn(index.textColumn, changes, index.kind);
    // Rebuilding an index on a column renamed to "*" would index every text field.
    if (idColumn === undefined || textColumn === undefined || textColumn === "*") {
      await table.sdb.customQuery(`PRAGMA drop_fts_index(${quoteIdentifier(table.name)});`);
      table.indexes.splice(i, 1);
      continue;
    }
    if (textColumn !== index.textColumn) {
      await queryDB(
        table,
        `UPDATE ${quoteIdentifier(`fts_main_${table.name}`)}.fields SET field = ? WHERE field = ?`,
        mergeOptions(table, {
          table: table.name,
          method: "updateIndexes()",
          parameters: { textColumn },
          values: [textColumn, index.textColumn],
        }),
      );
    }
    if (idColumn !== index.idColumn || textColumn !== index.textColumn) {
      table.indexes[i] = { ...index, idColumn, textColumn };
    }
  }
}

function mappedColumn(
  column: string,
  changes: ColumnChanges[],
  kind: IndexDefinition["kind"],
): string | undefined {
  for (const change of changes) {
    if (change === "clear") return undefined;
    if (typeof change === "function") {
      column = change(column);
      continue;
    }
    const folded = foldIdentifier(column);
    const matches = (name: string) => foldIdentifier(name) === folded;
    if ("rename" in change) {
      const source = Object.keys(change.rename).find(matches);
      if (source !== undefined) column = change.rename[source];
    } else if ("convert" in change) {
      const source = Object.keys(change.convert).find(matches);
      if (
        source !== undefined &&
        (kind === "fts" || !/^FLOAT\[\d+\]$/i.test(change.convert[source]))
      ) {
        return undefined;
      }
    } else {
      const names = "keep" in change ? change.keep : change.remove;
      const included = typeof names === "string" ? matches(names) : names.some(matches);
      if ("keep" in change ? !included : included) return undefined;
    }
  }
  return column;
}
