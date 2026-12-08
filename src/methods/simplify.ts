import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import ensureSpatial from "../helpers/ensureSpatial.ts";
import findGeoColumn from "../helpers/findGeoColumn.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function simplify(
  simpleTable: SimpleTable,
  tolerance: number,
  options: { column?: string; simplifyBoundary?: boolean } = {},
) {
  // The coverage simplification groups by rowid, which only exists on the
  // materialized table: it executes as a barrier.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "simplify()",
    parameters: { tolerance, options },
    execute: () => executeSimplify(simpleTable, tolerance, options),
  });
}

async function executeSimplify(
  simpleTable: SimpleTable,
  tolerance: number,
  options: { column?: string; simplifyBoundary?: boolean },
): Promise<void> {
  await ensureSpatial(simpleTable);

  const column =
    typeof options.column === "string"
      ? options.column
      : await findGeoColumn(simpleTable, "simplify()");

  const geoType = await simpleTable.getProjection(column);
  const geometry = quoteIdentifier(column);
  const coverage = `(${geometry}).coverage`;

  // Each row is its own coverage group: grouping by rowid directly avoids
  // materializing a temporary row-number column. rowid is not part of
  // SELECT *, so the other columns are listed explicitly in the GROUP BY.
  const groupBy = [
    "rowid",
    ...(await simpleTable.getColumns())
      .filter((d) => d !== column)
      .map((d) => `${quoteIdentifier(d)}`),
  ].join(", ");

  // DuckDB returns one outer collection for the coverage. With one input per
  // row, restore its polygonal type for operations that require polygon input.
  await queryDB(
    simpleTable,
    `CREATE OR REPLACE TABLE ${quoteIdentifier(simpleTable.name)} AS
    SELECT * REPLACE((CASE
      WHEN ST_GeometryType(${coverage}) = 'GEOMETRYCOLLECTION'
        AND ST_NumGeometries(${coverage}) = 1
      THEN CASE (${geometry}).source_type
        WHEN 'POLYGON' THEN (ST_Dump(${coverage}))[1].geom
        WHEN 'MULTIPOLYGON' THEN ST_CollectionExtract(${coverage}, 3)
        ELSE ${coverage}
      END
      ELSE ${coverage}
    END)::${geoType} AS ${geometry})
    FROM (
      SELECT * REPLACE(struct_pack(
        source_type := ST_GeometryType(FIRST(${geometry})),
        coverage := ST_CoverageSimplify(ARRAY_AGG(${geometry}), ${tolerance}, ${options.simplifyBoundary !== false})
      ) AS ${geometry}) FROM ${quoteIdentifier(simpleTable.name)} GROUP BY ${groupBy}
    );`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      method: "simplify()",
      parameters: { column, tolerance },
    }),
  );
}
