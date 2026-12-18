import type SimpleTable from "../class/SimpleTable.ts";
import ensureExtension from "./ensureExtension.ts";

export default async function ensureSpatial(table: SimpleTable): Promise<void> {
  if (!table.sdb.spatialLoaded) await ensureExtension(table, "spatial");
}
