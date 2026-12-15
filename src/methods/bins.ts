import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function bins(
  simpleTable: SimpleTable,
  column: string,
  interval: number,
  startColumn: string,
  endColumn: string,
  options: {
    startValue?: number;
  } = {},
) {
  // This validation does not need the database, so it stays at call time.
  if (!Number.isFinite(interval) || interval <= 0) {
    throw new Error("bins() interval must be a finite number greater than 0.");
  }
  if (typeof startColumn !== "string" || typeof endColumn !== "string") {
    throw new Error("bins() requires start and end output column names.");
  }
  if (startColumn.toLowerCase() === endColumn.toLowerCase()) {
    throw new Error("bins() start and end output column names must be distinct.");
  }
  if (options.startValue !== undefined && !Number.isFinite(options.startValue)) {
    throw new Error("bins() startValue must be a finite number.");
  }
  // The intervals depend on the minimum and maximum values of the data, so
  // bins can't be expressed as a single SELECT over its input: it executes
  // as a barrier.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "bins()",
    parameters: { column, interval, startColumn, endColumn, options },
    execute: async () => {
      await queryDB(
        simpleTable,
        await binsQuery(simpleTable, column, interval, startColumn, endColumn, options),
        mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "bins()",
          parameters: {
            column,
            interval,
            startColumn,
            endColumn,
            options,
          },
        }),
      );
    },
  });
}

async function binsQuery(
  SimpleTable: SimpleTable,
  column: string,
  interval: number,
  startColumn: string,
  endColumn: string,
  options: {
    startValue?: number;
  } = {},
) {
  const types = await SimpleTable.getTypes();
  const existingColumns = Object.keys(types);
  assertNewColumns(
    types,
    [startColumn, endColumn].map(
      (column) =>
        existingColumns.find((existing) => existing.toLowerCase() === column.toLowerCase()) ??
        column,
    ),
    "bins()",
  );

  // The minimum and maximum are computed in one scan instead of one
  // getMin/getMax query each.
  const minMax = await queryDB(
    SimpleTable,
    `SELECT MIN(${quoteIdentifier(column)}) AS "min", MAX(${quoteIdentifier(
      column,
    )}) AS "max" FROM ${quoteIdentifier(SimpleTable.name)}`,
    mergeOptions(SimpleTable, {
      table: SimpleTable.name,
      method: "bins()",
      parameters: { column, interval, startColumn, endColumn, options },
      returnData: true,
    }),
  );
  const minValue = minMax?.[0]?.min;
  if (typeof minValue !== "number" || !Number.isFinite(minValue)) {
    throw new Error(`minValue of ${column} is not a finite number`);
  }

  let startValue: number;
  if (typeof options.startValue === "number") {
    if (options.startValue > minValue) {
      throw new Error(
        `startValue ${options.startValue} can't be greater than minValue ${minValue}`,
      );
    }
    startValue = options.startValue;
  } else {
    startValue = minValue;
  }

  const maxValue = minMax?.[0]?.max;
  if (typeof maxValue !== "number" || !Number.isFinite(maxValue)) {
    throw new Error(`maxValue of ${column} is not a finite number`);
  }
  const lastBin = Math.ceil((maxValue - startValue) / interval);
  if (!Number.isSafeInteger(lastBin)) {
    throw new Error("bins() range contains too many intervals.");
  }

  // The validated output name is also safe to use for an intermediate index.
  // Estimate in DOUBLE to avoid integer subtraction overflow, then check both
  // boundaries in decimal arithmetic: e.g. FLOOR(0.3 / 0.1) can return 2.
  const value = quoteIdentifier(column);
  const index = quoteIdentifier(startColumn);
  const lower = `(${startValue} + ${index} * ${interval})`;
  const upper = `(${startValue} + (${index} + 1) * ${interval})`;

  return `CREATE OR REPLACE TABLE ${quoteIdentifier(SimpleTable.name)} AS
    SELECT * EXCLUDE (${index}),
      ${lower}::DOUBLE AS ${index},
      ${upper}::DOUBLE AS ${quoteIdentifier(endColumn)}
    FROM (
      SELECT * REPLACE (CASE
        WHEN ${value} < ${lower} THEN ${index} - 1
        WHEN ${value} >= ${upper} THEN ${index} + 1
        ELSE ${index}
      END AS ${index})
      FROM (
        SELECT *, FLOOR((${value}::DOUBLE - (${startValue})) / ${interval})::DECIMAL(19, 0) AS ${index}
        FROM ${quoteIdentifier(SimpleTable.name)}
      )
    )`;
}
