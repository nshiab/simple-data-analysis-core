import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default async function getBottom(
  simpleTable: SimpleTable,
  count: number,
  options: {
    originalOrder?: boolean;
    conditions?: string;
  } = {},
  method: "getBottom()" | "logBottom()" = "getBottom()",
) {
  const queryResult = await queryDB(
    simpleTable,
    `SELECT * FROM ${quoteIdentifier(simpleTable.name)}${options.conditions ? ` WHERE ${options.conditions}` : ""}
     ORDER BY row_number() OVER () DESC LIMIT ${count};`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      returnData: true,
      method,
      parameters: { count, options },
    }),
  );

  if (!queryResult) {
    throw new Error("The query did not return a result.");
  }

  return options.originalOrder ? queryResult.reverse() : queryResult;
}
