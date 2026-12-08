import makeLogConverter from "./makeLogConverter.ts";
import quoteIdentifier from "./quoteIdentifier.ts";
import {
  type DuckDBConnection,
  type DuckDBDateValue,
  DuckDBTimestampNanosecondsValue,
  type DuckDBTimestampTZNanosecondsValue,
  type DuckDBTimestampTZValue,
  DuckDBTimestampValue,
  type DuckDBType,
  DuckDBTypeId,
  type DuckDBValue,
  type DuckDBValueConverter,
  type Json,
  JsonDuckDBValueConverter,
} from "@duckdb/node-api";
import SDAError from "../class/SDAError.ts";
import observeQuery from "./observeQuery.ts";

type RunQueryOptions = {
  method: string | null;
  parameters: { [key: string]: unknown } | null;
  table?: string | null;
  values?: DuckDBValue[];
  logSQL: boolean;
  explainSQL: boolean;
};

const msPerDay = 24 * 60 * 60 * 1000;
const maxSafeInteger = BigInt(Number.MAX_SAFE_INTEGER);
const minSafeInteger = BigInt(Number.MIN_SAFE_INTEGER);

function makeIntegerConverter(columnName: string, tableName: string | null) {
  return (value: DuckDBValue) => {
    if (value === null) {
      return null;
    }
    const bigintValue = value as bigint;
    if (bigintValue > maxSafeInteger || bigintValue < minSafeInteger) {
      throw new RangeError(
        `SDA: Column ${quoteIdentifier(columnName)}${
          tableName === null ? "" : ` of table ${quoteIdentifier(tableName)}`
        } contains ${bigintValue} outside JavaScript's safe integer range (Number.MIN_SAFE_INTEGER to Number.MAX_SAFE_INTEGER). Cast the column to VARCHAR to retrieve exact digits.`,
      );
    }
    return Number(bigintValue);
  };
}

function utcTimestampTzValue(
  value: DuckDBValue,
  typeId: DuckDBTypeId.TIMESTAMP_TZ | DuckDBTypeId.TIMESTAMP_TZ_NS,
): string | null {
  if (value === null) {
    return null;
  }
  const timestamp =
    typeId === DuckDBTypeId.TIMESTAMP_TZ_NS
      ? new DuckDBTimestampNanosecondsValue(
          (value as DuckDBTimestampTZNanosecondsValue).nanos,
        ).toString()
      : new DuckDBTimestampValue((value as DuckDBTimestampTZValue).micros).toString();
  return timestamp === "infinity" || timestamp === "-infinity" ? timestamp : `${timestamp}+00`;
}

const utcJsonValueConverter: DuckDBValueConverter<Json> = (value, type, _converter) =>
  type.typeId === DuckDBTypeId.TIMESTAMP_TZ || type.typeId === DuckDBTypeId.TIMESTAMP_TZ_NS
    ? utcTimestampTzValue(value, type.typeId)
    : JsonDuckDBValueConverter(value, type, utcJsonValueConverter);

export function makeConverter(
  type: DuckDBType,
  columnName: string,
  tableName: string | null = null,
): (value: DuckDBValue) => unknown {
  const typeString = type.toString();
  if (typeString.toLowerCase().includes("geometry")) {
    const placeholder = `GEOM(${typeString.replace("GEOMETRY('", "").replace("')", "")})`;
    return (value) => (value === null ? null : placeholder);
  }
  switch (type.typeId) {
    case DuckDBTypeId.DATE:
      return (value) =>
        value === null ? null : new Date((value as DuckDBDateValue).days * msPerDay);
    case DuckDBTypeId.TIMESTAMP:
      return (value) => {
        if (value === null) {
          return null;
        }
        const micros = (value as DuckDBTimestampValue).micros;
        // Floor division, so sub-millisecond precision truncates toward
        // the past for dates before the epoch too.
        const ms = micros >= 0n ? micros / 1000n : (micros - 999n) / 1000n;
        return new Date(Number(ms));
      };
    case DuckDBTypeId.BIGINT:
    case DuckDBTypeId.HUGEINT:
    case DuckDBTypeId.UBIGINT:
    case DuckDBTypeId.UHUGEINT:
      return makeIntegerConverter(columnName, tableName);
    default:
      return (value) => utcJsonValueConverter(value, type, utcJsonValueConverter);
  }
}

export default async function runQuery(
  query: string,
  connection: DuckDBConnection,
  returnData: boolean,
  options: RunQueryOptions,
): Promise<
  | {
      [key: string]: unknown;
    }[]
  | null
> {
  const values = options.values ?? [];
  try {
    await observeQuery(connection, query, values, options);
    const result =
      values.length === 0 ? await connection.run(query) : await connection.run(query, values);
    try {
      if (!returnData) return null;
      const columnNames = result.deduplicatedColumnNames();
      const columnTypes = result.columnTypes();
      if (
        options.method === "getData()" &&
        columnTypes.some((type) => type.toString().toLowerCase().includes("geometry"))
      ) {
        throw new Error("The query returns geometry columns. Use getGeoData() instead.");
      }
      const logging = options.method === "log()" || options.method === "logBottom()";
      const converters = columnTypes.map((type, i) => {
        const converter = makeConverter(type, columnNames[i], options.table ?? null);
        return logging ? makeLogConverter(type, converter) : converter;
      });
      const columnCount = columnNames.length;
      // The result is converted chunk by chunk, so no intermediate row-major
      // copy of the whole result is materialized.
      const rows: { [key: string]: unknown }[] = [];
      while (true) {
        const chunk = await result.fetchChunk();
        if (chunk === null || chunk === undefined || chunk.rowCount === 0) {
          break;
        }
        const base = rows.length;
        for (let i = 0; i < chunk.rowCount; i++) {
          rows.push({});
        }
        for (let j = 0; j < columnCount; j++) {
          const columnName = columnNames[j];
          const converter = converters[j];
          if (columnName === "__proto__") {
            // This valid SQL identifier must define data, not invoke Node's
            // legacy Object.prototype setter. Keep ordinary columns fast.
            chunk.visitColumnValues(j, (value, rowIndex) => {
              Object.defineProperty(rows[base + rowIndex], columnName, {
                value: converter(value),
                enumerable: true,
                configurable: true,
                writable: true,
              });
            });
          } else {
            chunk.visitColumnValues(j, (value, rowIndex) => {
              rows[base + rowIndex][columnName] = converter(value);
            });
          }
        }
      }
      return rows;
    } finally {
      result.closeSync();
    }
  } catch (error) {
    throw new SDAError({
      method: options.method,
      parameters: options.parameters,
      query,
      cause: error,
    });
  }
}
