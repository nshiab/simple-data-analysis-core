import ensureExtension from "./ensureExtension.ts";
import ensureSpatial from "./ensureSpatial.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import mergeOptions from "./mergeOptions.ts";
import parseValue from "./parseValue.ts";
import queryDB from "./queryDB.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

export default async function loadOsmFile(
  table: SimpleTable,
  file: string,
  context: {
    method: "loadOpenStreetMap()";
    parameters: { [key: string]: unknown };
  },
): Promise<void> {
  await ensureSpatial(table, context.method);
  await ensureExtension(table, "osmium", { feature: context.method });
  await queryDB(
    table,
    `CREATE OR REPLACE TABLE ${quoteIdentifier(table.name)} AS
    SELECT * EXCLUDE (geometry),
      geometry::GEOMETRY('EPSG:4326') AS geom
    FROM osmium_read(${parseValue(file)});`,
    mergeOptions(table, {
      table: table.name,
      method: context.method,
      parameters: context.parameters,
    }),
  );
}
