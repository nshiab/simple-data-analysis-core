import assertNewColumns from "../helpers/assertNewColumns.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import queueOp from "../helpers/queueOp.ts";

export default function normalizeString(
  simpleTable: SimpleTable,
  column: string,
  newColumn: string,
  options: { stripPunctuation?: boolean } = {},
): void {
  const { stripPunctuation = true } = options;

  const accentRemoved = `strip_accents(${quoteIdentifier(column)})`;

  const lowercased = `lower(${accentRemoved})`;

  const punctuationRemoved = stripPunctuation
    ? `regexp_replace(${lowercased}, '[[:punct:]]', '', 'g')`
    : lowercased;

  const normalizedClause = `trim(regexp_replace(${punctuationRemoved}, '\\s+', ' ', 'g'))`;

  queueOp(simpleTable, {
    kind: "fusable",
    method: "normalizeString()",
    parameters: { column, newColumn, stripPunctuation },
    needsSchema: true,
    buildSelect: (input, schema) => {
      assertNewColumns(schema, [newColumn], "normalizeString()");
      return `SELECT *,
      CASE
        WHEN ${quoteIdentifier(column)} IS NULL THEN NULL
        ELSE ${normalizedClause}
      END AS ${quoteIdentifier(newColumn)}
    FROM ${input}`;
    },
  });
}
