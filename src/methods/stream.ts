import cleanSQL from "../helpers/cleanSQL.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import { makeConverter } from "../helpers/runQuery.ts";
import SDAError from "../class/SDAError.ts";
import flushAllTables from "../helpers/flushAllTables.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import observeQuery from "../helpers/observeQuery.ts";

export default async function* stream(
  simpleTable: SimpleTable,
  options: {
    columns?: string | string[];
    conditions?: string;
  } = {},
): AsyncGenerator<{ [key: string]: unknown }, void, undefined> {
  if (simpleTable.connection === undefined) {
    await simpleTable.sdb.start();
    simpleTable.db = simpleTable.sdb.db;
    simpleTable.connection = simpleTable.sdb.connection;
  }

  // stream() reads directly from the connection instead of going through
  // queryDB, so it must flush the pending chains itself before yielding.
  await flushAllTables(simpleTable.sdb);

  const columns = options.columns
    ? typeof options.columns === "string"
      ? [options.columns]
      : options.columns
    : undefined;
  const query = cleanSQL(
    `SELECT ${
      columns ? columns.map((d) => `${quoteIdentifier(d)}`).join(", ") : "*"
    } FROM ${quoteIdentifier(simpleTable.name)}${
      options.conditions ? ` WHERE ${options.conditions}` : ""
    };`,
    simpleTable.sdb.expressionSyntax,
  );
  try {
    await observeQuery(simpleTable.connection, query, [], {
      logSQL: simpleTable.sdb.logSQL,
      explainSQL: simpleTable.sdb.explainSQL,
    });
    const result = await simpleTable.connection.stream(query);
    try {
      const columnNames = result.deduplicatedColumnNames();
      const columnTypes = result.columnTypes();
      if (columnTypes.some((type) => type.toString().toLowerCase().includes("geometry"))) {
        throw new Error("The query returns geometry columns. Use getGeoData() instead.");
      }
      const converters = columnTypes.map((type, i) =>
        makeConverter(type, columnNames[i], simpleTable.name),
      );
      const columnCount = columnNames.length;

      while (true) {
        const chunk = await result.fetchChunk();
        if (!chunk || chunk.rowCount === 0) {
          break;
        }
        for (const rawRow of chunk.getRows()) {
          const row: { [key: string]: unknown } = {};
          for (let i = 0; i < columnCount; i++) {
            row[columnNames[i]] = converters[i](rawRow[i]);
          }
          yield row;
        }
      }
    } finally {
      result.closeSync();
    }
  } catch (error) {
    if (error instanceof SDAError) {
      throw error;
    }
    throw new SDAError({
      method: "stream()",
      parameters: { options },
      query,
      cause: error,
    });
  }
}
