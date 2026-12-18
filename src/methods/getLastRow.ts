import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default async function getLastRow(
  simpleTable: SimpleTable,
  options: {
    conditions?: string;
  } = {},
) {
  const queryResult = await queryDB(
    simpleTable,
    `SELECT * FROM ${quoteIdentifier(simpleTable.name)}${options.conditions ? ` WHERE ${options.conditions}` : ""}
     ORDER BY row_number() OVER () DESC LIMIT 1;`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      returnData: true,
      method: "getLastRow()",
      parameters: { options },
    }),
  );
  if (!queryResult) {
    throw new Error("The query did not return a result.");
  }
  return queryResult[0] ?? null;
}
