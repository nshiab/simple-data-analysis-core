import type SimpleTable from "../class/SimpleTable.ts";
import queueOp from "../helpers/queueOp.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import requireColumn from "../helpers/requireColumn.ts";

export default function searchText(
  table: SimpleTable,
  text: string | string[],
  columns: string | string[],
  { caseSensitive = false }: { caseSensitive?: boolean } = {},
) {
  const searchTerms = requireStrings(text, "one or more non-empty search strings");
  const selectedColumns = requireStrings(columns, "one or more text column names");

  queueOp(table, {
    kind: "fusable",
    method: "searchText()",
    parameters: { text, columns, options: { caseSensitive } },
    needsSchema: true,
    preservesSchema: true,
    values: selectedColumns.flatMap(() => searchTerms),
    buildSelect: (input, schema) => {
      const search = caseSensitive ? "?::VARCHAR" : "LOWER(?)";
      // Honor the search option independently of the connection's default collation.
      const conditions = selectedColumns.flatMap((column) => {
        const { name, type } = requireColumn(schema, column, "searchText()");
        const identifier = quoteIdentifier(name);
        if (type !== "VARCHAR") {
          throw new Error(`searchText() column ${identifier} must be a text column.`);
        }
        const columnText = caseSensitive ? identifier : `LOWER(${identifier})`;
        return searchTerms.map(
          () => `CONTAINS(${columnText} COLLATE "binary", ${search} COLLATE "binary")`,
        );
      });
      return `SELECT * FROM ${input} WHERE ${conditions.join(" OR ")}`;
    },
  });
}

function requireStrings(input: string | string[], description: string): string[] {
  const values = Array.isArray(input) ? [...input] : [input];
  if (values.length === 0 || values.some((value) => typeof value !== "string" || value === "")) {
    throw new Error(`searchText() requires ${description}.`);
  }
  return values;
}
