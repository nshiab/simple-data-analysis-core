import freshIdentifier from "../helpers/freshIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import findGeoColumnFromSchema from "../helpers/findGeoColumnFromSchema.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import ensureSpatial from "../helpers/ensureSpatial.ts";

export default function randomPoint(
  simpleTable: SimpleTable,
  newColumn: string,
  tries: number,
  options: { column?: string; strict?: boolean } = {},
) {
  options = structuredClone(options);
  // This validation doesn't need the database, so it stays at call time.
  if (!Number.isFinite(tries) || !Number.isInteger(tries) || tries < 0) {
    throw new Error("randomPoint() tries must be a finite integer greater than or equal to 0.");
  }

  // The generated points are checked against the data afterwards, so
  // randomPoint can't be expressed as a single SELECT over its input: it
  // executes as a barrier.
  queueOp(simpleTable, {
    kind: "barrier",
    method: "randomPoint()",
    parameters: { newColumn, tries, options },
    execute: () => executeRandomPoint(simpleTable, newColumn, tries, options),
  });
}

async function executeRandomPoint(
  simpleTable: SimpleTable,
  newColumn: string,
  tries: number,
  options: { column?: string; strict?: boolean },
): Promise<void> {
  const types = await simpleTable.getTypes();
  assertNewColumns(types, [newColumn], "randomPoint()");
  await ensureSpatial(simpleTable);
  const column =
    typeof options.column === "string"
      ? options.column
      : findGeoColumnFromSchema(types, "randomPoint()", simpleTable.name);

  const geoType = await simpleTable.getProjection(column);

  await queryDB(
    simpleTable,
    randomPointQuery(
      simpleTable.name,
      column,
      newColumn,
      tries,
      geoType,
      options.strict !== false,
      Object.keys(types),
    ),
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      method: "randomPoint()",
      parameters: { column, newColumn, tries, options, geoType },
    }),
  );
}

function randomPointQuery(
  table: string,
  column: string,
  newColumn: string,
  tries: number,
  geoType: string,
  strict: boolean,
  columns: string[],
) {
  // A user field named rowid can contain duplicates or NULLs. In that case
  // number the input once, so all references agree on the same unique IDs.
  const id = freshIdentifier(columns, "rowid");
  const numbered = id !== "rowid";
  const cte = (name: string) => quoteIdentifier(freshIdentifier([table], name));
  const base = cte("base");
  const attempts = cte("attempts");
  const validPoints = cte("valid_points");
  const generated = cte("generated");
  const source = numbered ? cte("_sda_points") : quoteIdentifier(table);
  const input = numbered
    ? `${source} AS MATERIALIZED (SELECT *, ROW_NUMBER() OVER () AS ${id} FROM ${quoteIdentifier(table)}),`
    : "";
  const originalColumns = numbered ? `t.* EXCLUDE (${id})` : "t.*";

  // Recursive CTE approach: each iteration only carries forward the rows that
  // have NOT yet found a valid interior point, so DuckDB stops per-row as soon
  // as ST_Within is satisfied — giving O(1) behaviour for easy polygons instead
  // of the O(N) materialisation that occurs with LATERAL + range() + WHERE.
  //
  // Zero-tries contract: `WHERE 1 <= ${tries}` in the base case
  // produces no rows when tries is 0, so the LEFT JOIN returns NULL for
  // every row. In strict mode this triggers the error below.
  //
  // Volatility guard: `CASE WHEN (rid + n) IS NOT NULL THEN random() END`
  // prevents the planner from constant-folding random() across iterations while
  // still evaluating to random() for every non-null row.
  const failedExpression = strict
    ? `CASE WHEN v.failed_count > 0 THEN error(CONCAT(CAST(v.failed_count AS VARCHAR), ' points could not be generated. Consider increasing tries or set options.strict to false.')) ELSE v.pt::${geoType} END`
    : `v.pt::${geoType}`;
  return `CREATE OR REPLACE TABLE ${quoteIdentifier(table)} AS
WITH RECURSIVE ${input}
${base} AS (
    SELECT
        ${id} AS rid,
        ${quoteIdentifier(column)} AS geom,
        ST_XMin(${quoteIdentifier(column)}) AS xmin,
        ST_XMax(${quoteIdentifier(column)}) - ST_XMin(${quoteIdentifier(column)}) AS xdiff,
        ST_YMin(${quoteIdentifier(column)}) AS ymin,
        ST_YMax(${quoteIdentifier(column)}) - ST_YMin(${quoteIdentifier(column)}) AS ydiff
    FROM ${source}
),
${attempts}(rid, geom, xmin, xdiff, ymin, ydiff, pt, n) AS (
    SELECT
        rid, geom, xmin, xdiff, ymin, ydiff,
        ST_Point(
            xmin + CASE WHEN rid IS NOT NULL THEN random() END * xdiff,
            ymin + CASE WHEN rid IS NOT NULL THEN random() END * ydiff
        ),
        1
    FROM ${base}
    WHERE 1 <= ${tries}
    UNION ALL
    SELECT
        rid, geom, xmin, xdiff, ymin, ydiff,
        ST_Point(
            xmin + CASE WHEN (rid + n) IS NOT NULL THEN random() END * xdiff,
            ymin + CASE WHEN (rid + n) IS NOT NULL THEN random() END * ydiff
        ),
        n + 1
    FROM ${attempts}
    WHERE NOT ST_Within(pt, geom) AND n < ${tries}
),
${validPoints} AS (
    SELECT rid, pt
    FROM ${attempts}
    WHERE ST_Within(pt, geom)
    QUALIFY ROW_NUMBER() OVER (PARTITION BY rid ORDER BY n) = 1
),
${generated} AS (
    SELECT
        b.rid,
        vp.pt,
        COUNT(*) FILTER (WHERE vp.pt IS NULL) OVER () AS failed_count
    FROM (SELECT ${id} AS rid FROM ${source}) b
    LEFT JOIN ${validPoints} vp ON b.rid = vp.rid
)
SELECT ${originalColumns}, ${failedExpression} AS ${quoteIdentifier(newColumn)}
FROM ${source} t
JOIN ${generated} v ON t.${id} = v.rid;`;
}
