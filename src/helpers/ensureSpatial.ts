import type SimpleTable from "../class/SimpleTable.ts";
import ensureExtension from "./ensureExtension.ts";

export default async function ensureSpatial(
  table: SimpleTable,
  feature = "Geospatial operations",
): Promise<void> {
  if (!table.sdb.spatialLoaded) await ensureExtension(table, "spatial", { feature });
}
