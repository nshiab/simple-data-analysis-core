import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import getColumnNameMap from "../helpers/getColumnNameMap.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import stringToArray from "../helpers/stringToArray.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function selectColumns(simpleTable: SimpleTable, columns: string | string[]) {
  columns = Array.isArray(columns) ? [...columns] : columns;
  const selectedColumns = stringToArray(columns);
  queueOp(simpleTable, {
    kind: "fusable",
    method: "selectColumns()",
    parameters: { columns },
    needsSchema: false,
    outputSchema: (types) => {
      const names = getColumnNameMap(types);
      return Object.fromEntries(
        selectedColumns.flatMap((column) => {
          const name = names.get(foldIdentifier(column));
          return name === undefined ? [] : [[name, types[name]]];
        }),
      );
    },
    buildSelect: (input) => {
      assertNewColumns({}, selectedColumns, "selectColumns()");
      // An unqualified name matching the input relation can select the whole row.
      const projection = selectedColumns.map((column) => `${input}.${quoteIdentifier(column)}`);
      return `SELECT ${projection.join(", ")} FROM ${input}`;
    },
  });
}
