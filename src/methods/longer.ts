import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function longer(
  simpleTable: SimpleTable,
  columns: string[],
  namesTo: string,
  valuesTo: string,
) {
  columns = [...columns];
  queueOp(simpleTable, {
    kind: "fusable",
    columnChanges: { remove: columns },
    method: "longer()",
    parameters: { columns, namesTo, valuesTo },
    needsSchema: true,
    buildSelect: (input, schema) => {
      assertNewColumns(schema, [namesTo, valuesTo], "longer()");

      return `SELECT * FROM (
            FROM ${input} UNPIVOT INCLUDE NULLS (
            ${quoteIdentifier(valuesTo)}
            for ${quoteIdentifier(namesTo)} in (${columns
              .map((d) => `${quoteIdentifier(d)}`)
              .join(", ")})
            )
        )`;
    },
  });
}
