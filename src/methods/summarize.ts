import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import getColumnNameMap from "../helpers/getColumnNameMap.ts";
import getStatExpression, {
  allStats,
  isTemporalStatType,
  type Stat,
} from "../helpers/getStatExpression.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import { isNumericScalarType } from "../helpers/prepareNumericFeatures.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import resolveOutputTable from "../helpers/resolveOutputTable.ts";
import stringToArray from "../helpers/stringToArray.ts";

import type SimpleTable from "../class/SimpleTable.ts";
import type { TableSchema } from "../helpers/pendingOps.ts";

type SummarizeOptions = {
  outputTable?: string | boolean;
  columns?: string | string[];
  by?: string | string[];
  stats?: Stat | Stat[] | { [key: string]: Stat };
  decimals?: number;
  datesToMs?: boolean;
  keepRows?: boolean;
};

const extraTemporalTypes = new Set([
  "TIME_NS",
  "TIME WITH TIME ZONE",
  "TIMESTAMP_S",
  "TIMESTAMP_NS",
  "TIMESTAMPTZ_NS",
]);

function numericFamily(type: string): string {
  const scale = /^DECIMAL\(\d+,(\d+)\)$/.exec(type)?.[1];
  if (scale !== undefined) return `DECIMAL scale ${scale}`;
  if (type === "BIGNUM" || type === "UHUGEINT") return type;
  return type === "FLOAT" || type === "REAL" || type === "DOUBLE" ? "floating point" : "integer";
}

export default function summarize(
  simpleTable: SimpleTable,
  options: SummarizeOptions = {},
): SimpleTable {
  options = structuredClone(options);
  const columns = getSummarizeColumns(options);
  assertKeepRows(options, columns);
  options.outputTable = resolveOutputTable(simpleTable, options.outputTable);

  if (typeof options.outputTable === "string") {
    const outputTable = simpleTable.sdb.newTable(options.outputTable);
    queueOp(outputTable, {
      kind: "barrier",
      method: "summarize()",
      parameters: { options },
      execute: async () => {
        const types = await simpleTable.getTypes();
        const selected = getSummarizeColumns(options, types);
        await queryDB(
          simpleTable,
          `CREATE OR REPLACE TABLE ${quoteIdentifier(outputTable.name)} AS ${summarizeSelect(
            `${quoteIdentifier(simpleTable.name)}`,
            types,
            options,
            selected,
          )}`,
          mergeOptions(simpleTable, {
            table: outputTable.name,
            method: "summarize()",
            parameters: { options },
            values: selected.length > 1 ? selected : [],
          }),
        );
      },
    });
    return outputTable;
  }

  queueOp(simpleTable, {
    kind: "fusable",
    columnChanges: options.keepRows ? undefined : { keep: options.by ?? [] },
    method: "summarize()",
    parameters: { options },
    needsSchema: true,
    values: (types) => {
      const selected = getSummarizeColumns(options, types);
      return selected.length > 1 ? selected : [];
    },
    buildSelect: (input, types) =>
      summarizeSelect(input, types, options, getSummarizeColumns(options, types)),
  });
  return simpleTable;
}

function getSummarizeColumns(options: SummarizeOptions, types: TableSchema = {}): string[] {
  const by = options.by ? stringToArray(options.by) : [];
  const seen = new Set(by.map(foldIdentifier));
  if (options.columns === "all") {
    return Object.keys(types).filter((column) => !seen.has(foldIdentifier(column)));
  }
  if (!options.columns) return [];

  // Before queueing, only the requested names are available for the keepRows
  // check. At execution use the schema's spelling for type lookups and labels.
  const names = getColumnNameMap(types);
  const selected: string[] = [];
  for (const column of stringToArray(options.columns)) {
    const key = foldIdentifier(column);
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push(names.get(key) ?? column);
  }
  return selected;
}

function assertKeepRows(options: SummarizeOptions, columns: string[]): void {
  if (options.keepRows === true && columns.length > 1) {
    throw new Error(
      "summarize() with keepRows: true supports at most one summarized column. Summarize each column in a separate call.",
    );
  }
}

function getSummarizeStats(
  options: SummarizeOptions,
  columns: string[],
): {
  stats: Stat[];
  outputColumns: string[] | undefined;
} {
  let stats: Stat[];
  let outputColumns: string[] | undefined;
  if (options.stats === undefined) {
    stats = columns.length === 0 ? ["count"] : [...allStats];
  } else if (typeof options.stats === "string") {
    stats = [options.stats];
  } else if (Array.isArray(options.stats)) {
    stats = options.stats.length === 0 ? [...allStats] : options.stats;
  } else {
    const entries = Object.entries(options.stats);
    outputColumns = entries.map((d) => d[0]);
    stats = entries.map((d) => d[1]);
  }
  return { stats, outputColumns };
}

function joinedSummarizeSelect(
  input: string,
  types: TableSchema,
  options: SummarizeOptions,
  columns: string[],
): string {
  const by = options.by ? stringToArray(options.by) : [];
  const { stats, outputColumns } = getSummarizeStats(options, columns);
  const names = outputColumns ?? stats;
  if (names.length === 0) {
    throw new Error(
      "summarize() with keepRows: true requires at least one statistic in options.stats.",
    );
  }
  assertNewColumns(types, names, "summarize()");

  const source = quoteIdentifier("summarize_source");
  const summary = quoteIdentifier("summarize_summary");
  const summaryQuery = summarizeSelect(input, types, { ...options, keepRows: false }, columns);
  const condition =
    by.length === 0
      ? "TRUE"
      : by
          .map(
            (column) =>
              `${source}.${quoteIdentifier(column)} IS NOT DISTINCT FROM ${summary}.${quoteIdentifier(column)}`,
          )
          .join(" AND ");
  return `SELECT ${source}.*, ${names.map((name) => `${summary}.${quoteIdentifier(name)}`).join(", ")}
FROM ${input} AS ${source}
LEFT JOIN (${summaryQuery}) AS ${summary} ON ${condition}`;
}

function summarizeSelect(
  input: string,
  types: TableSchema,
  options: SummarizeOptions,
  columns: string[],
): string {
  assertKeepRows(options, columns);
  if (options.keepRows === true) {
    return joinedSummarizeSelect(input, types, options, columns);
  }
  const by = options.by ? stringToArray(options.by) : [];
  const { stats, outputColumns } = getSummarizeStats(options, columns);
  const allColumns = options.columns === "all";

  // The `column` output column is a row key that distinguishes rows for
  // different input columns, so it appears only when there is more than one.
  const columnColumn = columns.length > 1;
  assertNewColumns(
    {},
    [...by, ...(columnColumn ? ["column"] : []), ...(outputColumns ?? stats)],
    "summarize()",
  );

  // With datesToMs, dates are converted to milliseconds inside the aggregate
  // expressions (same conversions as convert()), so the input table is left
  // untouched instead of being rewritten.
  const inputs = columns.map((column) => {
    const type = types[column];
    const reference = quoteIdentifier(column);
    const temporal = isTemporalStatType(type) || extraTemporalTypes.has(type);
    if (
      options.datesToMs === true &&
      typeof type === "string" &&
      (allColumns ? temporal : type.includes("TIME") || type.includes("DATE"))
    ) {
      return {
        type: allColumns ? "DOUBLE" : "BIGINT",
        numeric: true,
        temporal: false,
        reference: type.includes("TIME")
          ? `(date_part('epoch', ${reference}) * 1000)`
          : `(epoch(${reference}) * 1000)`,
      };
    }
    return { type, numeric: isNumericScalarType(type), temporal, reference };
  });

  const columnTypes = inputs.map(({ type }) => type);
  if (!allColumns && columnTypes.includes("DOUBLE") && columnTypes.some(isTemporalStatType)) {
    throw new Error(
      "You are trying to summarize numbers and timestamps/dates/times. You can specify columns in the options (just numbers or just timestamps/dates/times) or convert your timestamps/dates/times to the number of ms since 1970-01-01 00:00:00 by passing the option { datesToMs: true }.",
    );
  }
  const temporalTypes = new Set(inputs.filter(({ temporal }) => temporal).map(({ type }) => type));
  // DuckDB can preserve values within each of these numeric families in a
  // UNION, but unifying across them can round decimals or overflow wide ints.
  const mixedNumericTypes =
    allColumns &&
    new Set(inputs.filter(({ numeric }) => numeric).map(({ type }) => numericFamily(type))).size >
      1;
  const mixedTemporalTypes =
    allColumns &&
    temporalTypes.size > 0 &&
    (temporalTypes.size > 1 || inputs.some(({ numeric }) => numeric));

  const bySelect = by.map((d) => `${quoteIdentifier(d)}`).join(", ");
  const groupBy = by.length > 0 ? `\nGROUP BY ${bySelect}` : "";

  // With no columns, the only meaningful statistic is the row count, which
  // doesn't need an input-column label (or any temporary column) at all.
  if (columns.length === 0) {
    const statColumns = stats.map((stat, i) => {
      const name = outputColumns ? outputColumns[i] : stat;
      return stat === "count"
        ? `CAST(COUNT(*) AS INTEGER) AS ${quoteIdentifier(name)}`
        : `NULL AS ${quoteIdentifier(name)}`;
    });
    const orderBy =
      by.length > 0 ? `\nORDER BY ${by.map((d) => `${quoteIdentifier(d)} ASC`).join(", ")}` : "";
    return `SELECT ${[...by.map((d) => `${quoteIdentifier(d)}`), ...statColumns].join(
      ", ",
    )}\nFROM ${input}${groupBy}${orderBy}`;
  }

  // One UNION ALL branch per input column. DuckDB runs the branches as
  // concurrent pipelines, which parallelizes the expensive aggregates
  // (medians, distinct counts) better than computing them all in one scan.
  const branches: string[] = [];
  for (const { type, numeric, temporal, reference } of inputs) {
    let hasAggregate = false;
    const projections = stats.map((stat, j) => {
      const name = outputColumns ? outputColumns[j] : stat;
      const isOrderStatistic = stat === "min" || stat === "max" || stat === "median";
      const isCount = stat === "count" || stat === "countNull" || stat === "countDistinct";
      const supported = !allColumns || isCount || numeric || (temporal && isOrderStatistic);
      const expression = supported
        ? getStatExpression(
            stat,
            allColumns && temporal ? "TIMESTAMP" : type,
            reference,
            options.decimals,
          )
        : null;
      if (expression === null) {
        return `NULL AS ${quoteIdentifier(name)}`;
      }
      hasAggregate = true;
      const useVariant =
        (mixedTemporalTypes && isOrderStatistic) ||
        (mixedNumericTypes && (isOrderStatistic || stat === "sum"));
      const value = useVariant ? `CAST(${expression} AS VARIANT)` : expression;
      return `${value} AS ${quoteIdentifier(name)}`;
    });
    const select = `SELECT ${
      columnColumn ? `? AS ${quoteIdentifier("column")}, ` : ""
    }${bySelect === "" ? "" : `${bySelect}, `}${projections.join(", ")}`;
    if (by.length === 0 && !hasAggregate) {
      // Every statistic is NULL and there is nothing to group by: the branch
      // is a single constant row, so the input is not even scanned.
      branches.push(select);
    } else {
      branches.push(`${select}\nFROM ${input}${groupBy}`);
    }
  }

  const orderByColumns = columnColumn ? ["column", ...by] : by;
  const orderBy =
    orderByColumns.length > 0
      ? `\nORDER BY ${orderByColumns.map((d) => `${quoteIdentifier(d)} ASC`).join(", ")}`
      : "";

  return `${branches.join("\nUNION ALL\n")}${orderBy}`;
}
