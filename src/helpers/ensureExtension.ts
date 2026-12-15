import type { DuckDBConnection } from "@duckdb/node-api";
import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";

const setup = {
  spatial: "INSTALL spatial; LOAD spatial; SET geometry_always_xy = true;",
  vss: "INSTALL vss; LOAD vss;",
  fts: "INSTALL fts; LOAD fts;",
  sqlite: "INSTALL sqlite; LOAD sqlite;",
  httpfs: "INSTALL httpfs; LOAD httpfs;",
  osmium: "INSTALL osmium FROM community; LOAD osmium;",
  rapidfuzz:
    "CREATE EXTENSION REPOSITORY IF NOT EXISTS query.farm; INSTALL AND LOAD rapidfuzz FROM query.farm;",
};

const requests = new WeakMap<DuckDBConnection, Map<keyof typeof setup, Promise<unknown>>>();

/**
 * Installs and loads an extension once per connection. Concurrent calls share the same request.
 *
 * @example
 * ```ts
 * import { ensureExtension } from "@nshiab/simple-data-analysis-core/helpers";
 * await ensureExtension(sdb, "vss");
 * ```
 *
 * @param simple - The database, table or DuckDB connection that needs the extension.
 * @param name - The extension to load.
 * @param options - Query diagnostics for the calling method.
 * @param options.method - The method to identify if loading fails.
 * @returns A promise that resolves when the extension is ready.
 */
export default async function ensureExtension(
  simple: SimpleDB | SimpleTable | DuckDBConnection,
  name: keyof typeof setup,
  options: { method?: string | null } = {},
): Promise<void> {
  if (!Object.hasOwn(setup, name)) throw new Error("Unsupported DuckDB extension.");
  if (!("runQuery" in simple)) {
    return loadOnce(simple, name, async (sql) => (await simple.run(sql)).closeSync());
  }

  const sdb = "sdb" in simple ? simple.sdb : simple;
  if (sdb.lifecycleState === "closed")
    throw new Error("Cannot load an extension on a closed SimpleDB.");
  if (!sdb.connection) await sdb.start();

  // queryDB would flush queued operations that may be waiting for this extension.
  await loadOnce(sdb.connection, name, (sql) =>
    simple.runQuery(sql, sdb.connection, false, {
      method: options.method ?? "ensureExtension()",
      parameters: null,
      logSQL: sdb.logSQL,
      explainSQL: sdb.explainSQL,
    }),
  );
  if (name === "spatial") sdb.spatialLoaded = true;
}

async function loadOnce(
  connection: DuckDBConnection,
  name: keyof typeof setup,
  run: (sql: string) => Promise<unknown>,
): Promise<void> {
  let extensions = requests.get(connection);
  if (!extensions) {
    extensions = new Map();
    requests.set(connection, extensions);
  }
  let request = extensions.get(name);
  if (!request) {
    request = run(setup[name]).catch((error) => {
      extensions.delete(name);
      throw error;
    });
    extensions.set(name, request);
  }
  await request;
}
