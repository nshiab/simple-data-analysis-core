import foldIdentifier from "../helpers/foldIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import ensureExtension from "../helpers/ensureExtension.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import type { VssIndexDefinition } from "../helpers/indexDefinitions.ts";
import buildCreateIndexQuery from "../helpers/indexQueries.ts";

export default function createVssIndex(
  simpleTable: SimpleTable,
  column: string,
  options: {
    overwrite?: boolean;
    verbose?: boolean;
    efConstruction?: number;
    efSearch?: number;
    M?: number;
  } = {},
) {
  // Index creation is multi-statement by nature: it executes as a barrier.
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "createVssIndex()",
    parameters: { column, options },
    execute: () => executeCreateVssIndex(simpleTable, column, options),
  });
}

async function executeCreateVssIndex(
  simpleTable: SimpleTable,
  column: string,
  options: {
    overwrite?: boolean;
    verbose?: boolean;
    efConstruction?: number;
    efSearch?: number;
    M?: number;
  },
): Promise<void> {
  const foldedColumn = foldIdentifier(column);
  const indexPosition = simpleTable.indexes.findIndex(
    (index) => index.kind === "vss" && foldIdentifier(index.column) === foldedColumn,
  );
  const existing = simpleTable.indexes[indexPosition];
  // Index names are schema-wide. Keep them independent of table and column renames.
  const indexName = existing?.name ?? `vss_cosine_index_${crypto.randomUUID().replaceAll("-", "")}`;
  // Replacing the table (for example via removeColumns) drops native
  // indexes, even if we still have their definitions for the cache.
  if (existing && !options.overwrite) {
    const indexes = await queryDB(
      simpleTable,
      `SELECT table_name FROM duckdb_indexes()
       WHERE index_name = ? AND schema_name = current_schema()
         AND database_name IN (current_database(), 'temp')`,
      mergeOptions(simpleTable, {
        table: simpleTable.name,
        method: "createVssIndex()",
        parameters: { column, options },
        values: [indexName],
        returnData: true,
      }),
    );
    const tableName = foldIdentifier(simpleTable.name);
    if (indexes?.some((row) => foldIdentifier(String(row.table_name)) === tableName)) {
      if (options.verbose) console.log("VSS index already exists.");
      return;
    }
  }

  if (existing && options.overwrite) {
    if (options.verbose) {
      console.log(`\nDropping existing VSS index on ${quoteIdentifier(column)} column...`);
    }

    await simpleTable.sdb.customQuery(`DROP INDEX IF EXISTS ${quoteIdentifier(indexName)};`);

    if (options.verbose) {
      console.log("VSS index dropped.");
    }
  }

  if (options.verbose) {
    console.log(`\nCreating VSS index on ${quoteIdentifier(column)} column...`);
  }

  const indexOptions: VssIndexDefinition["options"] = {};
  if (options.efConstruction !== undefined) {
    indexOptions.efConstruction = options.efConstruction;
  }
  indexOptions.efSearch = options.efSearch ?? 512;
  if (options.M !== undefined) {
    indexOptions.M = options.M;
  }
  const definition: VssIndexDefinition = {
    kind: "vss",
    name: indexName,
    column,
    options: existing?.kind === "vss" && !options.overwrite ? existing.options : indexOptions,
  };
  await ensureExtension(simpleTable, "vss");
  await simpleTable.sdb.customQuery(
    `${
      simpleTable.sdb.file !== ":memory:" ? "\nSET hnsw_enable_experimental_persistence=true;" : ""
    }
      ${buildCreateIndexQuery(simpleTable.name, definition)}`,
  );
  if (existing) {
    simpleTable.indexes[indexPosition] = definition;
  } else {
    simpleTable.indexes.push(definition);
  }

  if (options.verbose) {
    console.log("VSS index created successfully.");
  }
}
