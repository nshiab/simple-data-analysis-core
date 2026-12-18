import foldIdentifier from "../helpers/foldIdentifier.ts";
import getColumnNameMap from "../helpers/getColumnNameMap.ts";
import type { ColumnChanges } from "../helpers/pendingOps.ts";
import updateIndexes from "../helpers/updateIndexes.ts";
import ensureSpatial from "../helpers/ensureSpatial.ts";
import prepareGeometry from "../helpers/prepareGeometry.ts";
import geometryFromJSON from "../helpers/geometryFromJSON.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import { retainRegisteredTables } from "../helpers/tableRegistry.ts";
import queueOp from "../helpers/queueOp.ts";
import { prepareArray } from "./loadArray.ts";
import appendColumnBatches from "../helpers/appendColumnBatches.ts";
import readMutationRows from "../helpers/readMutationRows.ts";
import parseDuckDBType from "../helpers/parseDuckDBType.ts";

type Row = { [key: string]: unknown };

type DataModifier = (rows: Row[]) => Row[] | Promise<Row[]>;

type UpdateWithJSOptions = NonNullable<Parameters<SimpleTable["updateWithJS"]>[1]>;

export default function updateWithJS(
  simpleTable: SimpleTable,
  dataModifier: DataModifier,
  options: UpdateWithJSOptions = {},
): void {
  if (
    options.batchSize !== undefined &&
    (!Number.isInteger(options.batchSize) || options.batchSize < 1)
  ) {
    throw new Error("updateWithJS() batchSize must be a positive integer.");
  }

  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "barrier",
    method: "updateWithJS()",
    parameters: { options },
    execute: () => executeUpdateWithJS(simpleTable, dataModifier, options),
  });
}

async function executeUpdateWithJS(
  simpleTable: SimpleTable,
  dataModifier: DataModifier,
  options: UpdateWithJSOptions,
): Promise<void> {
  const types = await simpleTable.getTypes();
  const geometryColumns = Object.keys(types).filter((key) =>
    types[key].toUpperCase().startsWith("GEOMETRY"),
  );
  for (const column of geometryColumns) {
    if (types[column].toUpperCase() !== "GEOMETRY('EPSG:4326')") {
      throw new Error(
        `Column ${JSON.stringify(column)} has CRS ${
          types[column]
        }. Call .reproject("EPSG:4326", { column: ${JSON.stringify(
          column,
        )} }) before updateWithJS().`,
      );
    }
    const name = quoteIdentifier(column);
    // Compare the actual binary representation, including dimensions and double
    // precision, rather than assuming GeoJSON serialization is lossless.
    const result = await simpleTable.connection!.runAndReadAll(
      `SELECT count(*) AS invalid FROM ${quoteIdentifier(simpleTable.name)}
       WHERE ${name} IS NOT NULL AND
       ST_AsWKB(${name}) != ST_AsWKB(${geometryFromJSON(`ST_AsGeoJSON(${name})`)})`,
    );
    if (result.getRows()[0][0] !== 0n) {
      throw new Error(
        `Column ${JSON.stringify(
          column,
        )} contains geometry that cannot round-trip through GeoJSON without losing precision or dimensions; unsupported representations cannot be updated with updateWithJS().`,
      );
    }
  }
  for (const key of Object.keys(options.columnTypes ?? {})) {
    if (Object.keys(types).some((name) => name.toLowerCase() === key.toLowerCase())) {
      throw new Error(
        `updateWithJS() columnTypes may only declare new columns; ${JSON.stringify(
          key,
        )} already exists.`,
      );
    }
  }

  const batchSize = options.batchSize;
  const geometryBatch = batchSize !== undefined && geometryColumns.length > 0;
  if (batchSize !== undefined) {
    // DuckDB resolves identifiers case-insensitively, and a real rowid column
    // shadows its hidden row identifier used for pagination.
    const conflictingColumn = Object.keys(types).find((column) =>
      ["rowid", "__sda_rowid"].includes(column.toLowerCase()),
    );
    if (conflictingColumn !== undefined) {
      throw new Error(
        `The table has a column named "${conflictingColumn}", which conflicts with the internal column used by the batchSize option. Rename it or run updateWithJS without batchSize.`,
      );
    }
  }

  const table = quoteIdentifier(simpleTable.name);
  const columns = Object.keys(types)
    .map((key) =>
      geometryColumns.includes(key)
        ? `ST_AsGeoJSON(${quoteIdentifier(key)})::VARCHAR AS ${quoteIdentifier(key)}`
        : quoteIdentifier(key),
    )
    .join(", ");
  function pageQuery(condition: string, limit: number) {
    const page = `${table} WHERE ${condition} ORDER BY rowid LIMIT ${limit}`;
    // Apply LIMIT before converting geometry to avoid repeated serialization.
    return geometryBatch
      ? `SELECT ${columns}, __sda_rowid FROM (SELECT *, rowid AS __sda_rowid FROM ${page}) AS __sda_batch ORDER BY __sda_rowid`
      : `SELECT ${columns}, rowid AS __sda_rowid FROM ${page}`;
  }

  const suffix = Math.random().toString(36).slice(2, 10);
  const scratch = simpleTable.sdb.newTable(`updateWithJS_scratch_${suffix}`);
  const accumulator = `updateWithJS_accumulator_${suffix}`;

  try {
    let first = true;
    const changes: ColumnChanges[] = [];
    let accumulatorSchema: string | undefined;
    let lastRowid = -1n;
    let sawRows = false;
    let outputOffset = 0;
    let inputOffset = 0;

    while (true) {
      // Deleted rows can leave gaps, so fill incomplete batches with later rows.
      const upper = lastRowid + BigInt(batchSize ?? 0);
      const source =
        batchSize === undefined
          ? await readMutationRows(simpleTable.connection!, `SELECT ${columns} FROM ${table}`)
          : await readMutationRows(
              simpleTable.connection!,
              pageQuery(`rowid > ${lastRowid} AND rowid <= ${upper}`, batchSize),
              "__sda_rowid",
              (count) =>
                count < batchSize ? pageQuery(`rowid > ${upper}`, batchSize - count) : undefined,
            );
      const batch = source.rows;
      const inputCount = batch.length;
      const finalBatch = batchSize === undefined || inputCount < batchSize;
      if (inputCount === 0 && sawRows) break;
      sawRows ||= inputCount > 0;
      if (batchSize !== undefined && batch.length > 0) {
        // Keep the cursor separate: adding and deleting it on every row also
        // makes ordinary callback operations such as object spread slower.
        lastRowid = source.lastCursorValue as bigint;
      }

      for (const [index, row] of batch.entries()) {
        for (const key of geometryColumns) {
          row[key] = row[key] === null ? null : JSON.parse(row[key] as string);
          prepareGeometry(row[key], key, inputOffset + index + 1);
        }
      }
      inputOffset += inputCount;
      const modified = await dataModifier(batch);
      if (modified.length === 0) {
        if (!sawRows) return;
        if (finalBatch) break;
        continue;
      }
      const keys = Object.keys(modified[0]);
      for (const key of Object.keys(options.columnTypes ?? {})) {
        if (!keys.includes(key)) {
          throw new Error(`Unknown column ${JSON.stringify(key)} in updateWithJS columnTypes.`);
        }
      }
      const newKeys = keys.filter((key) => !source.types.has(key));
      const added =
        newKeys.length === 0
          ? undefined
          : prepareArray(
              modified.map((row) => Object.fromEntries(newKeys.map((key) => [key, row[key]]))),
              options.columnTypes,
            );
      if (first && simpleTable.indexes.length) {
        const retained = keys.filter((key) => source.types.has(key));
        if (added) {
          // JavaScript treats a case-only rename as a new key with an inferred type.
          const names = getColumnNameMap(types);
          const renames: [string, string][] = [];
          for (const [i, key] of newKeys.entries()) {
            const original = names.get(foldIdentifier(key));
            if (original !== undefined && types[original] === added.types[i]) {
              renames.push([original, key]);
              retained.push(key);
            }
          }
          if (renames.length) changes.push({ rename: Object.fromEntries(renames) });
        }
        changes.push({ keep: retained });
      }
      const outputGeometry = keys.filter(
        (key) =>
          geometryColumns.includes(key) ||
          (added && added.types[newKeys.indexOf(key)] === "GEOMETRY('EPSG:4326')"),
      );
      const outputJSON = keys.filter(
        (key) => types[key] === "JSON" || (added && added.types[newKeys.indexOf(key)] === "JSON"),
      );
      if (outputGeometry.length) await ensureSpatial(simpleTable);
      const geometryData = new Map(
        outputGeometry.map((key) => [
          key,
          geometryColumns.includes(key)
            ? modified.map((row, i) => prepareGeometry(row[key], key, outputOffset + i + 1))
            : added!.columnsData[newKeys.indexOf(key)],
        ]),
      );
      outputOffset += modified.length;
      const columnTypes = keys.map((key) =>
        outputGeometry.includes(key) || outputJSON.includes(key)
          ? parseDuckDBType("VARCHAR")
          : (source.types.get(key) ?? parseDuckDBType(added!.types[newKeys.indexOf(key)])),
      );
      const schema = JSON.stringify(keys.map((key, i) => [key, columnTypes[i].toString()]));
      // Append matching native batches directly. SQL still handles conversion
      // and BY NAME alignment when a callback changes the batch schema.
      const direct =
        outputGeometry.length === 0 &&
        outputJSON.length === 0 &&
        (first || schema === accumulatorSchema);
      const destination = direct ? accumulator : scratch.name;
      if (!direct || first) {
        await simpleTable.sdb.customQuery(
          `CREATE OR REPLACE TABLE ${quoteIdentifier(destination)} (${keys
            .map((key, i) => `${quoteIdentifier(key)} ${columnTypes[i].toString()}`)
            .join(", ")})`,
        );
      }
      await appendColumnBatches(
        simpleTable.connection!,
        destination,
        columnTypes,
        modified.length,
        (column, start, end) => {
          const key = keys[column];
          return outputGeometry.includes(key)
            ? geometryData.get(key)!.slice(start, end)
            : source.types.has(key)
              ? modified
                  .slice(start, end)
                  .map((row) => source.toNative(row[key], columnTypes[column]))
              : added!.columnsData[newKeys.indexOf(key)].slice(start, end);
        },
      );
      const projection = keys
        .map((key) =>
          outputGeometry.includes(key)
            ? `${geometryFromJSON(quoteIdentifier(key))} AS ${quoteIdentifier(key)}`
            : outputJSON.includes(key)
              ? `${quoteIdentifier(key)}::JSON AS ${quoteIdentifier(key)}`
              : quoteIdentifier(key),
        )
        .join(", ");
      if (direct) {
        accumulatorSchema = schema;
        first = false;
      } else if (first) {
        await simpleTable.sdb.customQuery(
          `CREATE OR REPLACE TABLE ${quoteIdentifier(
            accumulator,
          )} AS SELECT ${projection} FROM ${quoteIdentifier(scratch.name)}`,
        );
        first = false;
      } else {
        await simpleTable.sdb.customQuery(
          `INSERT INTO ${quoteIdentifier(
            accumulator,
          )} BY NAME SELECT ${projection} FROM ${quoteIdentifier(scratch.name)}`,
        );
      }
      if (finalBatch) break;
    }

    if (first) {
      throw new Error(
        "The dataModifier returned no rows. updateWithJS can't infer the table schema from zero rows.",
      );
    }

    // Publish the completed ordinary table without copying its rows again.
    // Qualify the creation namespace: a temporary table or a later search-path
    // schema can shadow the name without being the destination of replacement.
    const namespace = await simpleTable.connection!.runAndReadAll(
      "SELECT current_database(), current_schema()",
    );
    const prefix = namespace
      .getRows()[0]
      .map((name) => quoteIdentifier(String(name)))
      .join(".");
    await simpleTable.sdb.customQuery(
      `DROP TABLE IF EXISTS ${prefix}.${quoteIdentifier(simpleTable.name)};
ALTER TABLE ${prefix}.${quoteIdentifier(accumulator)} RENAME TO ${quoteIdentifier(
        simpleTable.name,
      )};`,
    );
    if (changes.length) await updateIndexes(simpleTable, changes);
  } finally {
    await simpleTable.sdb.customQuery(
      `DROP TABLE IF EXISTS ${quoteIdentifier(accumulator)};
DROP TABLE IF EXISTS ${quoteIdentifier(scratch.name)};`,
    );
    retainRegisteredTables(simpleTable.sdb, (table) => table !== scratch);
  }
}
