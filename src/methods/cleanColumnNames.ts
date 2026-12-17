import assertNewColumns from "../helpers/assertNewColumns.ts";
import camelCase from "../helpers/camelCase.ts";
import queueOp from "../helpers/queueOp.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function cleanColumnNames(simpleTable: SimpleTable) {
  queueOp(simpleTable, {
    kind: "fusable",
    columnChanges: camelCase,
    method: "cleanColumnNames()",
    parameters: {},
    needsSchema: true,
    buildSelect: (input, schema) => {
      const columns = Object.keys(schema);
      const cleaned = columns.map(camelCase);
      assertNewColumns({}, cleaned, "cleanColumnNames()");
      return `SELECT * RENAME (${columns
        .map((col, i) => `${quoteIdentifier(col)} AS ${quoteIdentifier(cleaned[i])}`)
        .join(", ")}) FROM ${input}`;
    },
  });
}
