import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

type ProportionSample = {
  confidenceLevel: 90 | 95 | 99;
  marginOfError: number;
};

export default function sample(
  simpleTable: SimpleTable,
  count: number | string | ProportionSample,
  options: {
    seed?: number;
  } = {},
) {
  options = { ...options };
  if (typeof count === "object" && count !== null && !Array.isArray(count)) count = { ...count };
  const { seed } = options;
  const size =
    typeof count === "number" || typeof count === "string"
      ? count
      : { unadjusted: unadjustedSampleSize(count) };
  const parameters = { count, options };

  queueOp(simpleTable, {
    kind: "fusable",
    method: "sample()",
    parameters,
    needsSchema: false,
    // Seeded reservoir sampling returns a stable row order from a materialized
    // table, but DuckDB can emit those rows in a different order when the
    // sampler consumes a file scan directly. Confidence sampling already
    // materializes the input to count its rows.
    requiresMaterializedInput: typeof seed === "number" && typeof size !== "object",
    preservesSchema: true,
    buildSelect: (input) => {
      if (typeof size !== "object") return sampleSelect(input, size, seed);

      return {
        prepareSelect: async (materializedInput) => {
          const rows = await queryDB(
            simpleTable,
            `SELECT CAST(COUNT(*) AS DOUBLE) AS population_size FROM ${materializedInput}`,
            mergeOptions(simpleTable, {
              table: simpleTable.name,
              method: "sample()",
              parameters,
              returnData: true,
            }),
          );
          const populationSize = rows?.[0]?.population_size;
          if (typeof populationSize !== "number") {
            throw new Error("sample() could not count the rows to sample.");
          }
          if (populationSize === 0) return `SELECT * FROM ${materializedInput} WHERE FALSE`;

          const correctedSize = size.unadjusted / (1 + (size.unadjusted - 1) / populationSize);
          return sampleSelect(
            materializedInput,
            Math.min(populationSize, Math.ceil(correctedSize)),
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

// Adapted from Journalism Statistics' getSampleSizeProportion (MIT, Nael Shiab).
// https://github.com/nshiab/journalism-statistics/blob/main/src/statistics/getSampleSizeProportion.ts
function unadjustedSampleSize(options: ProportionSample): number {
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("sample() requires a row count, a percentage, or confidence settings.");
  }
  const { confidenceLevel, marginOfError } = options;
  if (confidenceLevel !== 90 && confidenceLevel !== 95 && confidenceLevel !== 99) {
    throw new RangeError("sample() confidenceLevel must be 90, 95, or 99.");
  }
  if (!Number.isFinite(marginOfError) || marginOfError < 1 || marginOfError > 100) {
    throw new RangeError("sample() marginOfError must be between 1 and 100 percentage points.");
  }

  const zScore = { 90: 1.645, 95: 1.96, 99: 2.576 }[confidenceLevel];
  // A proportion of 50% gives the largest required sample.
  return (zScore ** 2 * 0.25) / (marginOfError / 100) ** 2;
}
