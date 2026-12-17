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
      // Select only the dumped geometry so the struct's path and geom fields
      // never become columns alongside the user's own fields.
      const geometry = quoteIdentifier(col);
      return `SELECT * REPLACE ((UNNEST(ST_Dump(${geometry}))).geom AS ${geometry}) FROM ${input}`;
    },
  });
}
