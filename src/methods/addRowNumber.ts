import freshColumnName from "../helpers/freshColumnName.ts";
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
      const partition =
        by.length > 0 ? `PARTITION BY ${by.map((d) => `${quoteIdentifier(d)}`).join(", ")}` : "";

      // A user column named rowid can shadow the physical row identifier.
      const ordinal = quoteIdentifier(
        freshColumnName([...Object.keys(schema), ...by, newColumn], "_sda_ordinal"),
      );
      const source = quoteIdentifier(simpleTable.name);
      const output = quoteIdentifier(newColumn);
      const select =
        by.length === 0
          ? `SELECT *, row_number() OVER () - 1 AS ${output} FROM ${source}`
          : `SELECT * EXCLUDE (${ordinal}), row_number() OVER (${partition} ORDER BY ${ordinal}) - 1 AS ${output}
           FROM (SELECT *, row_number() OVER () AS ${ordinal} FROM ${source}) ORDER BY ${ordinal}`;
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
