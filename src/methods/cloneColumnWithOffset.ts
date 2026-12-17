import orderedTableSource from "../helpers/orderedTableSource.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function cloneColumnWithOffset(
  simpleTable: SimpleTable,
  column: string,
  newColumn: string,
  options: {
    offset?: number;
    by?: string | string[];
  } = {},
) {
  // Materialize prior steps before reading the input row order.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "cloneColumnWithOffset()",
    parameters: { column, newColumn, options },
    execute: async () => {
      const types = await simpleTable.getTypes();
      assertNewColumns(types, [newColumn], "cloneColumnWithOffset()");

      const offset = options.offset ?? 1;
      const by = options.by ? stringToArray(options.by) : [];
      const { from, order, projection } = orderedTableSource(simpleTable.name, [
        ...Object.keys(types),
        column,
        newColumn,
        ...by,
      ]);
      const groups = by.map(quoteIdentifier);
      const partition = groups.length ? `PARTITION BY ${groups.join(", ")}` : "";

      await queryDB(
        simpleTable,
        `CREATE OR REPLACE TABLE ${quoteIdentifier(simpleTable.name)} AS
         SELECT ${projection}, LEAD(${quoteIdentifier(column)}, ${offset})
           OVER (${partition} ORDER BY ${order}) AS ${quoteIdentifier(newColumn)}
         FROM ${from}
         ORDER BY ${[...groups, order].join(", ")};`,
        mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "cloneColumnWithOffset()",
          parameters: { column, newColumn },
        }),
      );
    },
  });
}
