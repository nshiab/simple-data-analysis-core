import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import assertSameDatabase from "../helpers/assertSameDatabase.ts";
import buildFuzzyMatchSql, { type FuzzyMethod } from "../helpers/buildFuzzyMatchSql.ts";
import ensureRapidFuzz from "../helpers/ensureRapidFuzz.ts";

export default function fuzzyJoin(
  leftTable: SimpleTable,
  rightTable: SimpleTable,
  leftColumn: string,
  rightColumn: string,
  threshold: number,
  options: {
    method?: "ratio" | "partial_ratio" | "token_sort_ratio" | "token_set_ratio";
    similarityColumn?: string;
    outputTable?: string | boolean;
    prefilterPrefixLength?: number;
  } = {},
): SimpleTable {
  assertSameDatabase(leftTable.sdb, [rightTable], "fuzzyJoin()");
  options = structuredClone(options);
  // This validation doesn't need the database, so it stays at call time.
  assertNewColumns({}, [leftColumn, rightColumn], "fuzzyJoin()");

  const outputTable =
    typeof options.outputTable === "string"
      ? leftTable.sdb.newTable(options.outputTable)
      : leftTable;

  queueOp(outputTable, {
    kind: "barrier",
    method: "fuzzyJoin()",
    parameters: {
      leftColumn,
      rightColumn,
      rightTable: rightTable.name,
      threshold,
      options,
    },
    execute: () =>
      executeFuzzyJoin(
        leftTable,
        rightTable,
        outputTable,
        leftColumn,
        rightColumn,
        threshold,
        options,
      ),
  });

  return outputTable;
}

async function executeFuzzyJoin(
  leftTable: SimpleTable,
  rightTable: SimpleTable,
  outputTable: SimpleTable,
  leftColumn: string,
  rightColumn: string,
  threshold: number,
  options: {
    method?: "ratio" | "partial_ratio" | "token_sort_ratio" | "token_set_ratio";
    similarityColumn?: string;
    prefilterPrefixLength?: number;
  },
): Promise<void> {
  const leftTypes = await leftTable.getTypes();
  const rightColumns = await rightTable.getColumns();
  const similarityColumn = options.similarityColumn;
  if (similarityColumn !== undefined) rightColumns.push(similarityColumn);
  assertNewColumns(leftTypes, rightColumns, "fuzzyJoin()");

  const method = options.method ?? "ratio";
  const queryOptions = mergeOptions(leftTable, {
    table: outputTable.name,
    method: "fuzzyJoin()",
    parameters: {
      leftColumn,
      rightColumn,
      rightTable: rightTable.name,
      threshold,
      options,
    },
  });
  const deduplicate = await shouldDeduplicateFuzzyJoin(
    leftTable,
    rightTable,
    leftColumn,
    rightColumn,
    queryOptions,
  );

  await ensureRapidFuzz(leftTable, queryOptions);
  const sql = fuzzyJoinQuery(
    leftTable.name,
    leftColumn,
    rightTable.name,
    rightColumn,
    method,
    threshold,
    outputTable.name,
    similarityColumn,
    options.prefilterPrefixLength,
    deduplicate,
  );

  await queryDB(leftTable, sql, queryOptions);
}

async function shouldDeduplicateFuzzyJoin(
  leftTable: SimpleTable,
  rightTable: SimpleTable,
  leftColumn: string,
  rightColumn: string,
  queryOptions: Parameters<typeof queryDB>[2],
): Promise<boolean> {
  const left = quoteIdentifier(leftTable.name);
  const right = quoteIdentifier(rightTable.name);
  const counts = (await queryDB(
    leftTable,
    `SELECT (SELECT COUNT(*) FROM ${left}) AS left_count,
      (SELECT COUNT(*) FROM ${right}) AS right_count`,
    { ...queryOptions, returnData: true },
  ))![0];
  const leftCount = Number(counts.left_count);
  const rightCount = Number(counts.right_count);
  const comparisons = leftCount * rightCount;
  // Avoid distinct scans for small joins and short lookup tables. For larger
  // joins, require at least a twofold reduction to pay for grouping and rejoining.
  if (comparisons < 100_000 || Math.min(leftCount, rightCount) < 32) {
    return false;
  }
  const distinct = (await queryDB(
    leftTable,
    `SELECT
      (SELECT COUNT(DISTINCT ENCODE(${quoteIdentifier(leftColumn)})) FROM ${left}) AS left_count,
      (SELECT COUNT(DISTINCT ENCODE(${quoteIdentifier(
        rightColumn,
      )})) FROM ${right}) AS right_count`,
    { ...queryOptions, returnData: true },
  ))![0];
  return Number(distinct.left_count) * Number(distinct.right_count) <= comparisons / 2;
}

function fuzzyJoinQuery(
  leftTable: string,
  leftColumn: string,
  rightTable: string,
  rightColumn: string,
  method: FuzzyMethod,
  threshold: number,
  outputTable: string,
  similarityColumn: string | undefined,
  prefilterPrefixLength?: number,
  deduplicate = false,
) {
  const leftExpression = `${quoteIdentifier(leftTable)}.${quoteIdentifier(leftColumn)}`;
  const rightExpression = `${quoteIdentifier(rightTable)}.${quoteIdentifier(rightColumn)}`;
  const { scoreExpression, condition } = buildFuzzyMatchSql(
    leftExpression,
    rightExpression,
    method,
    threshold,
    { decimals: 2, prefilterPrefixLength },
  );

  let cte = "";
  let from = `FROM ${quoteIdentifier(leftTable)} LEFT JOIN ${quoteIdentifier(
    rightTable,
  )} ON ${condition}`;
  let score = scoreExpression;
  if (deduplicate) {
    const matches = quoteIdentifier(
      `__sda_fuzzy_matches_${crypto.randomUUID().replaceAll("-", "")}`,
    );
    const match = buildFuzzyMatchSql("l.value", "r.value", method, threshold, {
      decimals: 2,
      prefilterPrefixLength,
    });
    // Keep the original value's collation for prefix matching, but use byte
    // keys for deduplication and expansion: fuzzy scores distinguish case even
    // when an input column has a case-insensitive collation.
    cte = `WITH ${matches} AS MATERIALIZED (
      SELECT l.key AS left_key, r.key AS right_key,
        ${match.scoreExpression} AS score
      FROM (
        SELECT DISTINCT ${quoteIdentifier(leftColumn)} AS value,
          ENCODE(${quoteIdentifier(leftColumn)}) AS key
        FROM ${quoteIdentifier(leftTable)}
        WHERE ${quoteIdentifier(leftColumn)} IS NOT NULL
      ) l
      INNER JOIN (
        SELECT DISTINCT ${quoteIdentifier(rightColumn)} AS value,
          ENCODE(${quoteIdentifier(rightColumn)}) AS key
        FROM ${quoteIdentifier(rightTable)}
        WHERE ${quoteIdentifier(rightColumn)} IS NOT NULL
      ) r ON ${match.condition}
    )`;
    from = `FROM ${quoteIdentifier(leftTable)}
      LEFT JOIN ${matches} ON ENCODE(${leftExpression}) = ${matches}.left_key
      LEFT JOIN ${quoteIdentifier(rightTable)}
        ON ENCODE(${rightExpression}) = ${matches}.right_key`;
    score = `${matches}.score`;
  }

  const scoreSelect =
    similarityColumn === undefined ? "" : `, ${score} AS ${quoteIdentifier(similarityColumn)}`;
  const secondarySort =
    similarityColumn === undefined
      ? quoteIdentifier(rightColumn)
      : `${quoteIdentifier(similarityColumn)} DESC`;
  return `CREATE OR REPLACE TABLE ${quoteIdentifier(outputTable)} AS
${cte}
SELECT *
FROM (
  SELECT ${quoteIdentifier(leftTable)}.*, ${quoteIdentifier(rightTable)}.*${scoreSelect}
  ${from}
) _sda
ORDER BY ${quoteIdentifier(leftColumn)}, ${secondarySort};\n`;
}
