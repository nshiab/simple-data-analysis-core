import freshIdentifier from "../helpers/freshIdentifier.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function repeatRows(
  simpleTable: SimpleTable,
  column: string,
  options: { index?: string } = {},
) {
  options = { ...options };
  queueOp(simpleTable, {
    kind: "fusable",
    method: "repeatRows()",
    parameters: { column, options },
    needsSchema: true,
    buildSelect: (input, schema) => {
      if (options.index !== undefined) {
        assertNewColumns(schema, [options.index], "repeatRows()");
      }
      const index = quoteIdentifier(
        options.index ?? freshIdentifier(Object.keys(schema), "_index"),
      );
      const expanded = `SELECT *, UNNEST(range(CAST(${quoteIdentifier(column)} AS BIGINT))) AS ${index} FROM ${input}`;
      return options.index === undefined
        ? `SELECT * EXCLUDE (${index}) FROM (${expanded})`
        : expanded;
    },
  });
}
