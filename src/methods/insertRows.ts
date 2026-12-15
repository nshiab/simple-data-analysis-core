import {
  BOOLEAN,
  DOUBLE,
  DuckDBTimestampValue,
  type DuckDBType,
  type DuckDBValue,
  INTEGER,
  TIMESTAMP,
  VARCHAR,
} from "@duckdb/node-api";
import appendColumnBatches from "../helpers/appendColumnBatches.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import { executePreparedArray, prepareArray } from "./loadArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import toDuckDBValue from "../helpers/toDuckDBValue.ts";

const minRowsForStaging = 256;

export default function insertRows(simpleTable: SimpleTable, rows: { [key: string]: unknown }[]) {
  const prepared = prepareArray(rows);
  const { keys, rowCount } = prepared;
  const values: DuckDBValue[] = [];
  for (const row of rows) {
    for (const key of keys) {
      values.push(toDuckDBValue(row[key]));
    }
  }
  const parameters = { rows: `${rowCount} rows` };
  // Whether the rows are inserted or loaded depends on the table existing,
  // so insertRows can't be expressed as a single SELECT over its input: it
  // executes as a barrier.
  queueOp(simpleTable, {
    kind: "barrier",
    method: "insertRows()",
    parameters,
    execute: async () => {
      if (await simpleTable.sdb.hasTable(simpleTable.name)) {
        const options = mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "insertRows()",
          parameters,
          noClean: true,
        });
        const columns = keys.map(quoteIdentifier).join(", ");
        const insert = `INSERT INTO ${quoteIdentifier(simpleTable.name)} (${columns})`;
        if (
          rowCount >= minRowsForStaging &&
          keys.length > 0 &&
          !simpleTable.sdb.logSQL &&
          !simpleTable.sdb.explainSQL
        ) {
          const types = await stagingTypes(simpleTable, values, keys);
          if (types !== undefined) {
            await insertStaged(simpleTable, insert, options, values, types, rowCount);
            return;
          }
        }
        const placeholders = `\n(${keys.map(() => "?").join(", ")})`;
        await queryDB(
          simpleTable,
          `${insert} VALUES${Array<string>(rowCount).fill(placeholders).join(",")}`,
          { ...options, values },
        );
      } else {
        await executePreparedArray(simpleTable, prepared);
      }
    },
  });
}

async function stagingTypes(
  table: SimpleTable,
  values: readonly DuckDBValue[],
  keys: readonly string[],
): Promise<(DuckDBType | undefined)[] | undefined> {
  const types: (DuckDBType | undefined)[] = Array.from({ length: keys.length });
  const mixed = new Set<number>();
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (value === null) continue;
    const type = stagingType(value);
    if (type === undefined) return undefined;
    const column = i % keys.length;
    const previous = types[column];
    if (previous === undefined || previous === type) {
      types[column] = type;
    } else if (
      (previous === INTEGER && type === DOUBLE) ||
      (previous === DOUBLE && type === INTEGER)
    ) {
      mixed.add(column);
      types[column] = DOUBLE;
    } else {
      return undefined;
    }
  }

  // Widening an integer before assignment can change its spelling in VARCHAR
  // or lose digits in DECIMAL. Only inspect the schema for mixed numbers.
  if (mixed.size > 0) {
    const destinations = await table.getTypes();
    for (const column of mixed) {
      if (destinations[keys[column]] !== "DOUBLE") return undefined;
    }
  }
  return types;
}

function stagingType(value: DuckDBValue): DuckDBType | undefined {
  // Match the native binding's source types so DuckDB applies the same
  // assignment casts.
  if (typeof value === "number") {
    if (!Number.isInteger(value)) return DOUBLE;
    if (value >= -2_147_483_648 && value <= 2_147_483_647) return INTEGER;
  } else if (typeof value === "string") {
    return VARCHAR;
  } else if (typeof value === "boolean") {
    return BOOLEAN;
  } else if (value instanceof DuckDBTimestampValue) {
    return TIMESTAMP;
  }
}

async function insertStaged(
  table: SimpleTable,
  insert: string,
  options: ReturnType<typeof mergeOptions>,
  values: readonly DuckDBValue[],
  types: (DuckDBType | undefined)[],
  rowCount: number,
): Promise<void> {
  const staged = `__sda_insert_${crypto.randomUUID().replaceAll("-", "")}`;
  const relation = quoteIdentifier(staged);
  const columns = types.map((_, index) => `value_${index}`);
  // All-null columns need a physical type for the appender. Project a SQL
  // NULL so DuckDB assigns the destination type, regardless of that storage.
  const storage = types.map((type) => type ?? INTEGER);
  const projection = columns.map((column, i) => (types[i] === undefined ? "NULL" : column));
  await queryDB(
    table,
    `CREATE TEMP TABLE ${relation} (${columns.map((column, i) => `${column} ${storage[i].toString()}`).join(", ")})`,
    options,
  );

  const drop = `DROP TABLE ${relation}`;
  try {
    await appendColumnBatches(
      table.connection!,
      staged,
      storage,
      rowCount,
      (column, start, end) => {
        const batch: DuckDBValue[] = [];
        for (let row = start; row < end; row++) {
          const value = values[row * types.length + column];
          // Native binding treats -0 as INTEGER 0, even in a mixed column.
          batch.push(value === 0 ? 0 : value);
        }
        return batch;
      },
    );
    await queryDB(table, `${insert} SELECT ${projection.join(", ")} FROM ${relation}`, options);
  } catch (error) {
    try {
      await queryDB(table, drop, options);
    } catch {
      // A failed insert can abort an explicit DuckDB transaction. Its rollback
      // removes the temporary table. Preserve the original insertion error.
    }
    throw error;
  }
  await queryDB(table, drop, options);
}
