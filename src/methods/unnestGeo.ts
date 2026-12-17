import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import findGeoColumnFromSchema from "../helpers/findGeoColumnFromSchema.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function unnestGeo(simpleTable: SimpleTable, column?: string) {
  queueOp(simpleTable, {
    kind: "fusable",
    method: "unnestGeo()",
    parameters: { column },
    needsSchema: true,
    needsSpatial: true,
    buildSelect: (input, types) => {
      const col = column ?? findGeoColumnFromSchema(types, "unnestGeo()", simpleTable.name);
      if (foldIdentifier(col) !== "geom") assertNewColumns(types, ["geom"], "unnestGeo()");
      // Extract only the geometry so ST_Dump's path never shadows a user column.
      const geometry = quoteIdentifier(col);
      return `SELECT * EXCLUDE (${geometry}), (UNNEST(ST_Dump(${geometry}))).geom AS geom FROM ${input}`;
    },
  });
}
