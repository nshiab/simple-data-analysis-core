import { type DuckDBConnection, version } from "@duckdb/node-api";
import type SimpleDB from "../class/SimpleDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";

const repositories = {
  spatial: "core",
  vss: "core",
  fts: "core",
  sqlite_scanner: "core",
  httpfs: "core",
  excel: "core",
  osmium: "community",
  rapidfuzz: "query.farm",
} as const;

type Extension = keyof typeof repositories;
export type ExtensionPolicy = { allowInstall?: boolean; officialOnly?: boolean };

const policies = new WeakMap<DuckDBConnection, ExtensionPolicy>();
const requests = new WeakMap<DuckDBConnection, Map<Extension, Promise<void>>>();

export function configureExtensions(connection: DuckDBConnection, policy: ExtensionPolicy) {
  policies.set(connection, policy);
}

export class ExtensionSetupError extends Error {}

/**
 * Loads a supported DuckDB extension on demand under the database's extension
 * policy. Concurrent callers share setup. Use inside a queued operation or
 * before starting a pipeline to provision an extension.
 *
 * @example
 * ```ts
 * import { ensureExtension } from "@nshiab/simple-data-analysis-core/helpers";
 * await ensureExtension(sdb, "vss", { feature: "vector search" });
 * ```
 *
 * @param simple - The database or table that needs the extension.
 * @param name - A supported extension or alias.
 * @param options - Diagnostic settings.
 * @param options.feature - Name of the operation to identify on failure.
 * @returns A promise that resolves when the extension is ready.
 */
export default async function ensureExtension(
  simple: SimpleDB | SimpleTable,
  name:
    | "spatial"
    | "vss"
    | "fts"
    | "sqlite_scanner"
    | "sqlite"
    | "httpfs"
    | "http"
    | "https"
    | "excel"
    | "osmium"
    | "rapidfuzz",
  options: { feature?: string } = {},
): Promise<void> {
  const extension =
    name === "sqlite" ? "sqlite_scanner" : name === "http" || name === "https" ? "httpfs" : name;
  if (typeof extension !== "string" || !Object.hasOwn(repositories, extension)) {
    throw new Error("Unsupported DuckDB extension.");
  }
  const sdb = "sdb" in simple ? simple.sdb : simple;
  if (sdb.lifecycleState === "closed")
    throw new Error("Cannot load an extension on a closed SimpleDB.");
  if (!sdb.connection) await sdb.start();
  const feature = options.feature ?? "ensureExtension()";
  // Setup can run inside database initialization and queued operations. Going
  // through queryDB here would let a flush await its own setup promise.
  await ensureConnectionExtension(sdb.connection, extension, feature, (sql) =>
    simple.runQuery(sql, sdb.connection, false, {
      method: feature,
      parameters: null,
      logSQL: sdb.logSQL,
      explainSQL: sdb.explainSQL,
    }),
  );
  if (extension === "spatial") sdb.spatialLoaded = true;
}

export async function ensureConnectionExtension(
  connection: DuckDBConnection,
  extension: Extension,
  feature: string,
  execute: (sql: string) => Promise<unknown> = async (sql) =>
    (await connection.run(sql)).closeSync(),
): Promise<void> {
  let pending = requests.get(connection);
  if (!pending) {
    pending = new Map();
    requests.set(connection, pending);
  }
  const previous = pending.get(extension);
  if (previous) return previous;
  const promise = setup(connection, extension, feature, execute);
  pending.set(extension, promise);
  try {
    await promise;
  } catch (error) {
    pending.delete(extension);
    throw error;
  }
}

async function setup(
  connection: DuckDBConnection,
  extension: Extension,
  feature: string,
  execute: (sql: string) => Promise<unknown>,
): Promise<void> {
  const repository = repositories[extension];
  const policy = policies.get(connection);
  const blocked = policy?.officialOnly && repository !== "core";
  const source = repository === "core" ? "" : ` FROM ${repository}`;
  const commands = [];
  if (policy?.allowInstall !== false) {
    if (repository === "query.farm")
      commands.push("CREATE EXTENSION REPOSITORY IF NOT EXISTS query.farm;");
    commands.push(`INSTALL ${extension}${source};`);
  }
  commands.push(`LOAD ${extension}${source};`);
  if (extension === "spatial") commands.push("SET geometry_always_xy = true;");
  try {
    if (blocked) throw new Error("The officialOnly policy blocks this repository.");
    await execute(commands.join(" "));
  } catch (cause) {
    const platform = await connection.runAndReadAll("PRAGMA platform");
    const target = platform.getRowsJS()[0][0] as string;
    platform.closeSync();
    const remedy = blocked
      ? "Use a database that permits this publisher if you trust it."
      : policy?.allowInstall === false
        ? "Installation is disabled. Preinstall the extension and its repository for this version and platform."
        : "Check repository access and availability for this version and platform.";
    throw new ExtensionSetupError(
      `${feature} requires ${extension} from ${repository} (DuckDB ${version()}, ${target}). ${remedy} ${cause instanceof Error ? cause.message : String(cause)}`,
      { cause },
    );
  }
}
