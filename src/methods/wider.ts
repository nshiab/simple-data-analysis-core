import roundExpression from "../helpers/roundExpression.ts";
import { isNumericScalarType } from "../helpers/prepareNumericFeatures.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import parseValue from "../helpers/parseValue.ts";
import requireColumn from "../helpers/requireColumn.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function wider(
  simpleTable: SimpleTable,
  namesFrom: string,
  valuesFrom: string,
  options: {
    decimals?: number;
    stat?: "sum" | "count" | "min" | "max" | "mean" | "median" | "first";
  } = {},
) {
  // DuckDB rewrites PIVOT into multiple statements internally, so it can't
  // be part of a fused chain: it executes as a barrier.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    columnChanges: { remove: [namesFrom, valuesFrom] },
    method: "wider()",
    parameters: { namesFrom, valuesFrom, options },
    execute: async () => {
      const { stat, decimals } = options;
      const types = await simpleTable.getTypes();
      const { name: nameColumn } = requireColumn(types, namesFrom, "wider()");
      const { name: valueColumn } = requireColumn(types, valuesFrom, "wider()");
      const groups = Object.keys(types).filter(
        (column) => column !== nameColumn && column !== valueColumn,
      );
      const table = quoteIdentifier(simpleTable.name);
      const queryOptions = mergeOptions(simpleTable, {
        table: simpleTable.name,
        method: "wider()",
        parameters: { namesFrom, valuesFrom, options },
      });
      const aggregateFunction = stat === "mean" ? "avg" : (stat ?? "first");
      const type = decimals === undefined ? undefined : types[valueColumn];
      const outputType =
        stat === "count"
          ? "BIGINT"
          : (stat === "mean" || (stat === "median" && type !== "BIGNUM")) &&
              type !== undefined &&
              isNumericScalarType(type)
            ? "DOUBLE"
            : type;
      const expression = roundExpression(
        `${aggregateFunction}(${quoteIdentifier(valuesFrom)})`,
        decimals,
        outputType,
      );
      const name = quoteIdentifier(nameColumn);
      const pivotKey = `CAST(${name} AS VARCHAR)`;
      // Check the headers before DuckDB can suffix duplicates. Pass the sorted
      // keys to PIVOT so it doesn't scan the input again to discover them.
      // Prefix each distinct key so the driver preserves a leading U+FEFF.
      const headers = await queryDB(
        simpleTable,
        `SELECT ' ' || header AS label FROM (
          SELECT DISTINCT ${pivotKey} AS header FROM ${table} WHERE ${name} IS NOT NULL
        ) ORDER BY header ASC`,
        { ...queryOptions, returnData: true },
      );
      const keys = (headers ?? []).map(({ label }) => String(label).slice(1));
      const labels = keys.map((key) => (key === "" ? "''" : key));
      assertNewColumns({}, [...groups, ...labels], "wider()");

      if (stat === undefined) {
        const groupKeys = groups.map(quoteIdentifier);
        const cellFields = [
          ...groupKeys.map((key) => `${key} := ${key}`),
          `${name} := ${pivotKey}`,
        ];
        const duplicates = await queryDB(
          simpleTable,
          `SELECT CAST(TO_JSON(STRUCT_PACK(${cellFields.join(", ")})) AS VARCHAR) AS cell
          FROM ${table} WHERE ${name} IS NOT NULL
          GROUP BY ${[...groupKeys, pivotKey].join(", ")}
          HAVING COUNT(*) > 1 LIMIT 1`,
          { ...queryOptions, returnData: true },
        );
        const duplicate = duplicates?.[0]?.cell;
        if (typeof duplicate === "string") {
          throw new Error(
            `wider() found multiple rows for pivot cell ${duplicate}. Pass options.stat (for example, { stat: "sum" }) to aggregate them, or remove the duplicate rows before calling wider().`,
          );
        }
      }
      await queryDB(
        simpleTable,
        `CREATE OR REPLACE TABLE ${table} AS SELECT * FROM (PIVOT ${table} ON ${pivotKey} IN (${keys.map(parseValue).join(", ")}) USING ${expression});`,
        queryOptions,
      );
    },
  });
}
