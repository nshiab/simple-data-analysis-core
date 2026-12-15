import type SimpleTable from "../class/SimpleTable.ts";
import type queryDB from "./queryDB.ts";
import ensureExtension from "./ensureExtension.ts";

export default async function ensureRapidFuzz(
  table: SimpleTable,
  options: Parameters<typeof queryDB>[2],
): Promise<void> {
  await ensureExtension(table, "rapidfuzz", { feature: options.method ?? "Fuzzy matching" });
}
