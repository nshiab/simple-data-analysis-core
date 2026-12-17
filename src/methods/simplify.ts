import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import findGeoColumnFromSchema from "../helpers/findGeoColumnFromSchema.ts";
import requireColumn from "../helpers/requireColumn.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function simplify(
  simpleTable: SimpleTable,
  tolerance: number,
  options: { column?: string; simplifyBoundary?: boolean } = {},
) {
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "fusable",
    method: "simplify()",
    parameters: { tolerance, options },
    needsSchema: true,
    needsSpatial: true,
    preservesSchema: true,
    buildSelect: (input, types) => {
      const column =
        options.column ?? findGeoColumnFromSchema(types, "simplify()", simpleTable.name);
      const { name, type } = requireColumn(types, column, "simplify()");
      const geometry = quoteIdentifier(name);
      const coverage = `(${geometry}).coverage`;

      // Simplify a one-element coverage per row, then unwrap DuckDB's outer
      // collection to restore the original polygon type and projection.
      return `SELECT * REPLACE((CASE
        WHEN ST_GeometryType(${coverage}) = 'GEOMETRYCOLLECTION'
          AND ST_NumGeometries(${coverage}) = 1
        THEN CASE (${geometry}).source_type
          WHEN 'POLYGON' THEN (ST_Dump(${coverage}))[1].geom
          WHEN 'MULTIPOLYGON' THEN ST_CollectionExtract(${coverage}, 3)
          ELSE ${coverage}
        END
        ELSE ${coverage}
      END)::${type} AS ${geometry})
      FROM (
        SELECT * REPLACE(struct_pack(
          source_type := ST_GeometryType(${geometry}),
          coverage := ST_CoverageSimplify([${geometry}], ${tolerance}, ${options.simplifyBoundary !== false})
        ) AS ${geometry}) FROM ${input}
      )`;
    },
  });
}
