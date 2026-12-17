import orderedTableSource from "../helpers/orderedTableSource.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function addRowNumber(
  simpleTable: SimpleTable,
  newColumn: string,
  options: { by?: string | string[] } = {},
) {
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "addRowNumber()",
    parameters: { newColumn, options },
    execute: async () => {
      const schema = await simpleTable.getTypes();
      assertNewColumns(schema, [newColumn], "addRowNumber()");
      const by = options.by ? stringToArray(options.by) : [];
      const source = quoteIdentifier(simpleTable.name);
      const output = quoteIdentifier(newColumn);
      let select = `SELECT *, row_number() OVER () - 1 AS ${output} FROM ${source}`;
      if (by.length > 0) {
        const { projection, order, from } = orderedTableSource(simpleTable.name, [
          ...Object.keys(schema),
          ...by,
          newColumn,
        ]);
        const partition = by.map(quoteIdentifier).join(", ");
        select = `SELECT ${projection}, row_number() OVER (PARTITION BY ${partition} ORDER BY ${order}) - 1 AS ${output}
          FROM ${from} ORDER BY ${order}`;
      }
      await queryDB(
        simpleTable,
        `CREATE OR REPLACE TABLE ${source} AS ${select}`,
        mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "addRowNumber()",
          parameters: { newColumn, options },
        }),
      );
    },
  });
}
