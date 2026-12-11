import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function splitSpread(
  simpleTable: SimpleTable,
  column: string,
  separator: string,
  newColumns: string[],
  options: {
    strict?: boolean;
  } = {},
) {
  newColumns = [...newColumns];
  if (newColumns.length === 0) {
    throw new Error("splitSpread() newColumns must contain at least one column.");
  }
  options = structuredClone(options);
  const parameters = { column, separator, newColumns, options };
  const values = newColumns.map(() => separator);
  if (options.strict === false) {
    queueOp(simpleTable, {
      kind: "fusable",
      method: "splitSpread()",
      parameters,
      needsSchema: false,
      values,
      buildSelect: () => ({
        prepareSelect: async (input) => {
          // Finish earlier operations before checking names or composing later filters.
          assertNewColumns(await simpleTable.getTypes(), newColumns, "splitSpread()");
          return splitSpreadSelect(input, column, newColumns);
        },
      }),
    });
    return;
  }

  // Strict mode reads the input to validate how many parts each row has.
  queueOp(simpleTable, {
    kind: "barrier",
    method: "splitSpread()",
    parameters,
    execute: () => executeSplitSpread(simpleTable, column, separator, newColumns, values),
  });
}

async function executeSplitSpread(
  simpleTable: SimpleTable,
  column: string,
  separator: string,
  newColumns: string[],
  values: string[],
): Promise<void> {
  const partCount = newColumns.length;

  assertNewColumns(await simpleTable.getTypes(), newColumns, "splitSpread()");

  // Both bounds come from the same scan instead of one query each.
  const partsResult = await queryDB(
    simpleTable,
    `SELECT
        MAX(ARRAY_LENGTH(STRING_SPLIT(${quoteIdentifier(column)}, ?))) AS max_parts,
        MIN(ARRAY_LENGTH(STRING_SPLIT(${quoteIdentifier(column)}, ?))) AS min_parts
      FROM ${quoteIdentifier(simpleTable.name)}`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      method: "splitSpread()",
      parameters: { column, separator, newColumns },
      returnData: true,
      values: [separator, separator],
    }),
  );

  if (partsResult && partsResult.length > 0) {
    const maxParts = partsResult[0].max_parts as number;
    const minParts = partsResult[0].min_parts as number;

    if (maxParts > partCount) {
      const problematicRows = await queryDB(
        simpleTable,
        `SELECT ${quoteIdentifier(column)}
         FROM ${quoteIdentifier(simpleTable.name)}
         WHERE ARRAY_LENGTH(STRING_SPLIT(${quoteIdentifier(column)}, ?)) > ${partCount}
         LIMIT 5`,
        mergeOptions(simpleTable, {
          table: simpleTable.name,
          method: "splitSpread()",
          parameters: { column, separator, newColumns },
          returnData: true,
          values: [separator],
        }),
      );

      const exampleRows = problematicRows
        ? problematicRows.map((row) => row[column]).join("\n  - ")
        : "";

      throw new Error(
        `Some rows contain more values after splitting (${maxParts}) than the number of new columns specified (${partCount}).
When splitting by '${separator}', each row must produce at most ${partCount} value(s) to fit in the columns: ${newColumns.join(
          ", ",
        )}.

First 5 rows with too many values:\n  - ${exampleRows}`,
      );
    }

    if (minParts < partCount) {
      console.warn(
        `splitSpread() warning: Some rows contain fewer values after splitting (${minParts}) than the number of new columns (${partCount}). Empty strings will be used for missing values.`,
      );
    }
  }

  const table = quoteIdentifier(simpleTable.name);
  await queryDB(
    simpleTable,
    `CREATE OR REPLACE TABLE ${table} AS ${splitSpreadSelect(table, column, newColumns)}`,
    mergeOptions(simpleTable, {
      table: simpleTable.name,
      method: "splitSpread()",
      parameters: { column, separator, newColumns },
      values,
    }),
  );
}

function splitSpreadSelect(input: string, column: string, newColumns: string[]): string {
  const splitColumns = newColumns
    .map(
      (col, i) => `SPLIT_PART(${quoteIdentifier(column)}, ?, ${i + 1}) AS ${quoteIdentifier(col)}`,
    )
    .join(", ");

  return `SELECT *, ${splitColumns} FROM ${input}`;
}
