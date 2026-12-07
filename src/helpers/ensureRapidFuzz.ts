import { version } from "@duckdb/node-api";
import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import queryDB from "./queryDB.ts";

const loadedDatabases = new WeakSet<SimpleDB>();

export default async function ensureRapidFuzz(
  table: SimpleTable,
  options: Parameters<typeof queryDB>[2],
): Promise<void> {
  if (loadedDatabases.has(table.sdb)) return;

  // The 2.0 community build redirects to Query.Farm. Host-based registration
  // in 2.0.1 keeps the database's extension repository policy in effect.
  const setup = version().startsWith("v1.")
    ? "INSTALL rapidfuzz FROM community; LOAD rapidfuzz;"
    : "CREATE EXTENSION REPOSITORY IF NOT EXISTS query.farm; INSTALL AND LOAD rapidfuzz FROM query.farm;";
  await queryDB(table, setup, options);
  loadedDatabases.add(table.sdb);
}
