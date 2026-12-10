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
          const types = stagingTypes(values, keys.length);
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

function stagingTypes(
  values: readonly DuckDBValue[],
  columnCount: number,
): DuckDBType[] | undefined {
  const types: (DuckDBType | undefined)[] = Array.from({ length: columnCount });
  for (let i = 0; i < values.length; i++) {
    const value = values[i];
    if (value === null) continue;
    const type = stagingType(value);
    const column = i % columnCount;
    if (type === undefined || (types[column] !== undefined && types[column] !== type)) {
      return undefined;
    }
    types[column] = type;
  }
  if (types.every((type) => type !== undefined)) return types;
}

function stagingType(value: DuckDBValue): DuckDBType | undefined {
  // Match the native binding's source types so DuckDB applies the same
  // assignment casts. Keep mixed columns and other types on the bound path.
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
  types: DuckDBType[],
  rowCount: number,
): Promise<void> {
  const staged = `__sda_insert_${crypto.randomUUID().replaceAll("-", "")}`;
  const relation = quoteIdentifier(staged);
  const columns = types.map((_, index) => `value_${index}`);
  await queryDB(
    table,
    `CREATE TEMP TABLE ${relation} (${columns.map((column, i) => `${column} ${types[i].toString()}`).join(", ")})`,
    options,
  );

  const drop = `DROP TABLE ${relation}`;
  try {
    await appendColumnBatches(table.connection!, staged, types, rowCount, (column, start, end) => {
      const batch: DuckDBValue[] = [];
      for (let row = start; row < end; row++) {
        batch.push(values[row * types.length + column]);
      }
      return batch;
    });
    await queryDB(table, `${insert} SELECT ${columns.join(", ")} FROM ${relation}`, options);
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
