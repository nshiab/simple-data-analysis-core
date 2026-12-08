import queueOp from "../helpers/queueOp.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import toDuckDBValue from "../helpers/toDuckDBValue.ts";

export default function replaceNulls(
  simpleTable: SimpleTable,
  columns: string | string[],
  value: unknown,
) {
  columns = Array.isArray(columns) ? [...columns] : columns;
  const capturedValue = value instanceof Date ? new Date(value.getTime()) : value;
  queueOp(simpleTable, {
    kind: "fusable",
    method: "replaceNulls()",
    // Cast the replacement to each column's type before COALESCE so the
    // operation preserves the schema, including when replacing across "all".
    needsSchema: true,
    preservesSchema: true,
    parameters: { columns, value: capturedValue },
    values: (schema) => {
      const columnList = columns === "all" ? Object.keys(schema) : stringToArray(columns);
      return columnList.map(() => toDuckDBValue(capturedValue));
    },
    buildSelect: (input, schema) => {
      const columnList = columns === "all" ? Object.keys(schema) : stringToArray(columns);
      return `SELECT * REPLACE (${columnList
        .map(
          (column) =>
            `COALESCE(${quoteIdentifier(column)}, CAST(? AS ${
              schema[column]
            })) AS ${quoteIdentifier(column)}`,
        )
        .join(", ")}) FROM ${input}`;
    },
  });
}
