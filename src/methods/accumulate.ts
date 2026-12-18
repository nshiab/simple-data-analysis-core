import orderedTableSource from "../helpers/orderedTableSource.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import stringToArray from "../helpers/stringToArray.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function accumulate(
  simpleTable: SimpleTable,
  column: string,
  newColumn: string,
  options: {
    by?: string | string[];
    decimals?: number;
  } = {},
) {
  // Materialize prior steps before reading the input row order.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "accumulate()",
    parameters: { column, newColumn, options },
    execute: async () => {
      const types = await simpleTable.getTypes();
      assertNewColumns(types, [newColumn], "accumulate()");

      await queryDB(
        simpleTable,
        accumulateQuery(simpleTable.name, Object.keys(types), column, newColumn, options),
        mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "accumulate()",
          parameters: { column, newColumn, options },
        }),
      );
    },
  });
}

function accumulateQuery(
  table: string,
  columns: string[],
  column: string,
  newColumn: string,
  options: {
    by?: string | string[];
    decimals?: number;
  } = {},
) {
  const by = options.by ? stringToArray(options.by) : [];
  const { from, order, projection } = orderedTableSource(table, [
    ...columns,
    column,
    newColumn,
    ...by,
  ]);
  const partition = by.length ? `PARTITION BY ${by.map(quoteIdentifier).join(", ")} ` : "";
  const cumulativeSum = `SUM(${quoteIdentifier(column)}) OVER (${partition}ORDER BY ${order})`;
  const result =
    typeof options.decimals === "number"
      ? `ROUND(${cumulativeSum}, ${options.decimals})`
      : cumulativeSum;

  const query = `CREATE OR REPLACE TABLE ${quoteIdentifier(
    table,
  )} AS SELECT ${projection}, ${result} AS ${quoteIdentifier(newColumn)}
    FROM ${from}
    ORDER BY ${order};`;

  return query;
}
