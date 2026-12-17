import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import getColumnNameMap from "../helpers/getColumnNameMap.ts";
import parseValue from "../helpers/parseValue.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import stringToArray from "../helpers/stringToArray.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function selectColumns(simpleTable: SimpleTable, columns: string | string[]) {
  columns = Array.isArray(columns) ? [...columns] : columns;
  const selectedColumns = stringToArray(columns);
  queueOp(simpleTable, {
    kind: "fusable",
    columnChanges: { keep: selectedColumns },
    method: "selectColumns()",
    parameters: { columns },
    needsSchema: false,
    outputSchema: (types) => {
      const names = getColumnNameMap(types);
      const selected: [string, string][] = [];
      for (const column of selectedColumns) {
        const name = names.get(foldIdentifier(column));
        if (name === undefined) {
          throw new Error(`selectColumns() the column ${quoteIdentifier(column)} does not exist.`);
        }
        selected.push([name, types[name]]);
      }
      return Object.fromEntries(selected);
    },
    buildSelect: (input, types) => {
      assertNewColumns({}, selectedColumns, "selectColumns()");
      const projection = selectedColumns.map(quoteIdentifier).join(", ");
      if (Object.keys(types).length) return `SELECT ${projection} FROM ${input}`;

      // Without a cached schema, COLUMNS binds only top-level names in the
      // same query, excluding relation aliases and nested JSON or STRUCT fields.
      if (selectedColumns.length === 1) {
        return `SELECT COLUMNS([${parseValue(selectedColumns[0])}]) FROM ${input}`;
      }
      // Use one literal for wide lists. COLUMNS uses source order, so the
      // outer projection restores the order requested by the caller.
      const names = parseValue(JSON.stringify(selectedColumns));
      return `SELECT ${projection} FROM (SELECT COLUMNS(${names}::JSON::VARCHAR[]) FROM ${input})`;
    },
  });
}
