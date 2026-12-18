import orderedTableSource from "../helpers/orderedTableSource.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function fill(
  simpleTable: SimpleTable,
  columns: string | string[],
  options: {
    by?: string | string[];
    interpolate?: boolean;
    interpolateBy?: string;
  } = {},
) {
  // This validation doesn't need the database, so it stays at call time.
  if (options.interpolateBy && options.interpolate === false) {
    throw new Error(`interpolate cannot be false when interpolateBy is set.`);
  }

  // Materialize prior steps before reading the input row order.
  columns = Array.isArray(columns) ? [...columns] : columns;
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "fill()",
    parameters: { columns, options },
    execute: () => executeFill(simpleTable, columns, options),
  });
}

async function executeFill(
  simpleTable: SimpleTable,
  columns: string | string[],
  options: {
    by?: string | string[];
    interpolate?: boolean;
    interpolateBy?: string;
  },
): Promise<void> {
  const by = options.by ? stringToArray(options.by) : [];

  const cols = stringToArray(columns);
  const { from, order, projection } = orderedTableSource(
    simpleTable.name,
    [
      ...(await simpleTable.getColumns()),
      ...cols,
      ...by,
      ...(options.interpolateBy ? [options.interpolateBy] : []),
    ],
    cols,
  );
  const partition = by.length ? `PARTITION BY ${by.map(quoteIdentifier).join(", ")}` : "";
  // An explicit interpolation axis affects the calculation only. The result
  // always follows the input row order.
  const windowOrder = options.interpolateBy ? quoteIdentifier(options.interpolateBy) : order;
  const selectList = cols
    .map((column) => {
      const col = quoteIdentifier(column);
      const expression =
        options.interpolate || options.interpolateBy
          ? `fill(${col} ORDER BY ${windowOrder}) OVER (${partition})`
          : `COALESCE(${col}, LAG(${col} IGNORE NULLS) OVER (${partition} ORDER BY ${order}))`;
      return `${expression} AS ${col}`;
    })
    .join(", ");

  await queryDB(
    simpleTable,
    `CREATE OR REPLACE TABLE ${quoteIdentifier(simpleTable.name)} AS
     SELECT ${projection}, ${selectList} FROM ${from} ORDER BY ${order};`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      method: "fill()",
      parameters: { columns, ...options },
    }),
  );
}
