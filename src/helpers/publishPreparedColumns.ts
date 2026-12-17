import assertNewColumns from "./assertNewColumns.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import type { PreparedNumericFeatures } from "./prepareNumericFeatures.ts";
import foldIdentifier from "./foldIdentifier.ts";
import mergeOptions from "./mergeOptions.ts";
import queryDB from "./queryDB.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

type PublicationOutput = {
  /** Raw output-column name. */
  name: string;
  /** Trusted internal SQL evaluated with the prepared relation aliased as p. */
  expression: string;
};

type PublicationResult = {
  /** Raw relation name joined to the prepared rows. */
  relation: string;
  /** Raw row-identity column in the result relation. */
  rowIdColumn: string;
};

/**
 * Publishes validated algorithm outputs from a prepared numeric
 * feature snapshot. New outputs are appended in order.
 * Existing native DuckDB indexes are recreated after
 * table replacement because CREATE OR REPLACE drops them.
 *
 * Output expressions are trusted internal SQL. They may reference `p`, the
 * prepared relation alias, and `r` when a result relation is supplied. The
 * consumer must fully compute and validate one result row per prepared row
 * before calling this helper, and remains responsible for scratch cleanup.
 */
export default async function publishPreparedColumns(
  table: SimpleTable,
  prepared: Pick<
    PreparedNumericFeatures,
    "relation" | "rowIdColumn" | "sourceColumns" | "sourceTemporary"
  >,
  options: {
    method: string;
    parameters: { [key: string]: unknown } | null;
    outputs: PublicationOutput[];
    result?: PublicationResult;
  },
): Promise<void> {
  assertNewColumns(
    {},
    [...prepared.sourceColumns, ...options.outputs.map(({ name }) => name)],
    options.method,
  );

  const connection = table.connection!;
  const q = quoteIdentifier;
  const source = q(table.name);
  const tableDetails = (
    await connection.runAndReadAll(
      `SELECT table_oid FROM duckdb_tables()
     WHERE translate(table_name, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz') = $1
       AND schema_name = current_schema()
       AND database_name IN (current_database(), 'temp')
       AND temporary = $2
     LIMIT 1`,
      [foldIdentifier(table.name), prepared.sourceTemporary],
    )
  ).getRowsJS()[0];
  if (tableDetails === undefined) {
    throw new Error(`${options.method} requires a materialized source table.`);
  }
  const tableOid = tableDetails[0];
  if (typeof tableOid !== "number" && typeof tableOid !== "bigint") {
    throw new Error(`${options.method} could not identify the source table.`);
  }

  const indexes = (
    await connection.runAndReadAll(
      "SELECT sql FROM duckdb_indexes() WHERE table_oid = $1 ORDER BY index_name",
      [tableOid],
    )
  )
    .getRowsJS()
    .map((row) => {
      if (typeof row[0] !== "string") throw new Error("Expected index SQL to be a string.");
      return row[0];
    });
  const select = [
    ...prepared.sourceColumns.map((column) => `p.${q(column)}`),
    ...options.outputs.map(({ expression, name }) => `${expression} AS ${q(name)}`),
  ];
  const resultJoin =
    options.result === undefined
      ? ""
      : ` JOIN ${q(options.result.relation)} r
      ON p.${q(prepared.rowIdColumn)} = r.${q(options.result.rowIdColumn)}`;

  await queryDB(
    table,
    `CREATE OR REPLACE ${prepared.sourceTemporary ? "TEMP " : ""}TABLE ${source} AS
     SELECT ${select.join(", ")}
     FROM ${q(prepared.relation)} p${resultJoin}
     ORDER BY p.${q(prepared.rowIdColumn)}`,
    mergeOptions(table, {
      table: table.name,
      method: options.method,
      parameters: options.parameters,
      noClean: true,
    }),
  );
  for (const sql of indexes) {
    try {
      await connection.run(sql);
    } catch (error) {
      const detail = error instanceof Error ? ` ${error.message}` : "";
      throw new Error(
        `${options.method} could not restore an existing DuckDB index while publishing its output. Remove or rebuild indexes that do not support the output column types.${detail}`,
        { cause: error },
      );
    }
  }
}
