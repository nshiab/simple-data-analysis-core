import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import queryDB from "./queryDB.ts";

const loadedDatabases = new WeakSet<SimpleDB>();

export default async function ensureRapidFuzz(
  table: SimpleTable,
  options: Parameters<typeof queryDB>[2],
): Promise<void> {
  if (loadedDatabases.has(table.sdb)) return;

  // Host-based registration respects the database's extension repository policy.
  await queryDB(
    table,
    "CREATE EXTENSION REPOSITORY IF NOT EXISTS query.farm; INSTALL AND LOAD rapidfuzz FROM query.farm;",
    options,
  );
  loadedDatabases.add(table.sdb);
}
