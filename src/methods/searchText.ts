import type SimpleTable from "../class/SimpleTable.ts";
import type { TableSchema } from "../helpers/pendingOps.ts";
import queueOp from "../helpers/queueOp.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import requireColumn from "../helpers/requireColumn.ts";
import stringToArray from "../helpers/stringToArray.ts";

export default function searchText(
  table: SimpleTable,
  text: string,
  { columns, caseSensitive = false }: { columns?: string | string[]; caseSensitive?: boolean } = {},
) {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("searchText() requires a non-empty search string.");
  }

  const selectedColumns = columns === undefined ? undefined : stringToArray(columns);
  if (
    selectedColumns !== undefined &&
    (selectedColumns.length === 0 ||
      selectedColumns.some((column) => typeof column !== "string" || column.length === 0))
  ) {
    throw new Error("searchText() options.columns must contain at least one text column name.");
  }

  queueOp(table, {
    kind: "fusable",
    method: "searchText()",
    parameters: { text, options: { columns, caseSensitive } },
    needsSchema: true,
    preservesSchema: true,
    values: (schema) => (selectedColumns ?? textColumns(schema)).map(() => text),
    buildSelect: (input, schema) => {
      const names =
        selectedColumns?.map((column) => {
          const { name, type } = requireColumn(schema, column, "searchText()");
          if (type !== "VARCHAR") {
            throw new Error(`searchText() column ${quoteIdentifier(name)} must be a text column.`);
          }
          return name;
        }) ?? textColumns(schema);
      const search = caseSensitive ? "?::VARCHAR" : "LOWER(?)";
      // Honor the search option independently of the connection's default collation.
      const conditions = names.map((column) => {
        const name = quoteIdentifier(column);
        const columnText = caseSensitive ? name : `LOWER(${name})`;
        return `CONTAINS(${columnText} COLLATE "binary", ${search} COLLATE "binary")`;
      });
      return `SELECT * FROM ${input} WHERE ${conditions.join(" OR ") || "FALSE"}`;
    },
  });
}

function textColumns(schema: TableSchema) {
  return Object.keys(schema).filter((column) => schema[column] === "VARCHAR");
}
