import assertColumnsExist from "../helpers/assertColumnsExist.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import { isNumericScalarType } from "../helpers/prepareNumericFeatures.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";

type ConfidenceSample = {
  confidenceLevel: 90 | 95 | 99;
  marginOfError: number;
  column?: string;
};

const method = "sample()";

export default function sample(
  simpleTable: SimpleTable,
  count: number | string | ConfidenceSample,
  options: {
    seed?: number;
  } = {},
) {
  options = { ...options };
  if (typeof count === "object" && count !== null && !Array.isArray(count)) count = { ...count };
  const { seed } = options;
  const size =
    typeof count === "number" || typeof count === "string" ? count : confidenceSettings(count);
  const column = typeof size === "object" ? size.column : undefined;
  const parameters = { count, options };

  queueOp(simpleTable, {
    kind: "fusable",
    method,
    parameters,
    needsSchema: column !== undefined,
    // Seeded reservoir sampling returns a stable row order from a materialized
    // table, but DuckDB can emit those rows in a different order when the
    // sampler consumes a file scan directly. Confidence sampling already
    // materializes the input to count its rows.
    requiresMaterializedInput: typeof seed === "number" && typeof size !== "object",
    preservesSchema: true,
    buildSelect: (input, schema) => {
      if (typeof size !== "object") return sampleSelect(input, size, seed);

      if (column !== undefined) {
        assertColumnsExist(schema, [column], method);
        if (!isNumericScalarType(schema[column])) {
          throw new Error(
            `${method} requires a numeric column, but ${quoteIdentifier(column)} has type ${schema[column]}.`,
          );
        }
      }

      const value = column === undefined ? undefined : `CAST(${quoteIdentifier(column)} AS DOUBLE)`;
      const countRows = "CAST(COUNT(*) AS DOUBLE) AS population_size";
      return {
        prepareSelect: async (materializedInput) => {
          const population =
            value === undefined
              ? materializedInput
              : `(SELECT * FROM ${materializedInput} WHERE ISFINITE(${value}))`;
          const aggregates =
            value === undefined
              ? countRows
              : `${countRows}, STDDEV_POP(${value}) AS standard_deviation`;
          const rows = await queryDB(
            simpleTable,
            `SELECT ${aggregates} FROM ${population}`,
            mergeOptions(simpleTable, {
              table: simpleTable.name,
              method,
              parameters,
              returnData: true,
            }),
          );
          const populationSize = rows?.[0]?.population_size;
          if (typeof populationSize !== "number") {
            throw new Error("sample() could not count the rows to sample.");
          }
          if (populationSize === 0) return `SELECT * FROM ${materializedInput} WHERE FALSE`;

          // A proportion of 50% gives the largest required sample and a standard deviation of 0.5.
          const deviation = value === undefined ? 0.5 : rows?.[0]?.standard_deviation;
          if (typeof deviation !== "number" || !Number.isFinite(deviation)) {
            throw new Error("sample() could not calculate a finite standard deviation.");
          }
          return sampleSelect(
            population,
            requiredSampleSize(populationSize, deviation, size.zScore, size.marginOfError),
            seed,
          );
        },
      };
    },
  });
}

function sampleSelect(input: string, count: number | string, seed: number | undefined): string {
  const size = typeof count === "number" ? `${count} ROWS` : count;
  return `SELECT * FROM ${input} USING SAMPLE RESERVOIR(${size})${typeof seed === "number" ? ` REPEATABLE(${seed})` : ""}`;
}

function confidenceSettings(options: ConfidenceSample) {
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("sample() requires a row count, a percentage, or confidence settings.");
  }
  const { column, confidenceLevel, marginOfError } = options;
  if (confidenceLevel !== 90 && confidenceLevel !== 95 && confidenceLevel !== 99) {
    throw new RangeError("sample() confidenceLevel must be 90, 95, or 99.");
  }
  if (column !== undefined && (typeof column !== "string" || column.length === 0)) {
    throw new TypeError("sample() column must be a nonempty column name.");
  }
  if (
    column === undefined &&
    (!Number.isFinite(marginOfError) || marginOfError < 1 || marginOfError > 100)
  ) {
    throw new RangeError("sample() marginOfError must be between 1 and 100 percentage points.");
  }
  if (column !== undefined && (!Number.isFinite(marginOfError) || marginOfError <= 0)) {
    throw new RangeError(
      "sample() marginOfError must be a finite number greater than 0 in the column's units.",
    );
  }
  const zScore = { 90: 1.645, 95: 1.96, 99: 2.576 }[confidenceLevel];
  return {
    column,
    zScore,
    marginOfError: column === undefined ? marginOfError / 100 : marginOfError,
  };
}

// Finite population correction adapted from Journalism Statistics (MIT, Nael Shiab).
// https://github.com/nshiab/journalism-statistics/tree/main/src/statistics
function requiredSampleSize(
  populationSize: number,
  standardDeviation: number,
  zScore: number,
  marginOfError: number,
): number {
  if (populationSize === 1 || standardDeviation === 0) return 1;
  const errorRatio = marginOfError / zScore / standardDeviation;
  const correctedSize = populationSize / (1 + (populationSize - 1) * errorRatio ** 2);
  return Math.max(1, Math.ceil(correctedSize));
}
