import assertNewColumns from "../helpers/assertNewColumns.ts";
import freshIdentifier from "../helpers/freshIdentifier.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import queueOp from "../helpers/queueOp.ts";
import stringToArray from "../helpers/stringToArray.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function outliersIQR(
  simpleTable: SimpleTable,
  column: string,
  newColumn: string,
  options: {
    by?: string | string[];
  } = {},
) {
  options = structuredClone(options);
  queueOp(simpleTable, {
    kind: "fusable",
    method: "outliersIQR()",
    parameters: { column, newColumn, options },
    needsSchema: true,
    buildSelect: (input, schema) => {
      assertNewColumns(schema, [newColumn], "outliersIQR()");
      const names = Object.keys(schema);
      const q1 = quoteIdentifier(freshIdentifier(names, "_sda_q1"));
      const q3 = quoteIdentifier(freshIdentifier(names, "_sda_q3"));
      return outliersIQRSelect(input, column, newColumn, q1, q3, options);
    },
  });
}

function outliersIQRSelect(
  input: string,
  column: string,
  newColumn: string,
  q1: string,
  q3: string,
  options: {
    by?: string | string[];
  } = {},
) {
  const by = options.by ? stringToArray(options.by).map((d) => `${quoteIdentifier(d)}`) : [];

  const partition = by.length > 0 ? `PARTITION BY ${by.join(", ")}` : "";
  const quantile = (fraction: number) =>
    `IF(COUNT(${quoteIdentifier(column)}) OVER (${partition}) % 2 = 0,
      quantile_disc(${quoteIdentifier(column)}, ${fraction}) OVER (${partition}),
      quantile_cont(${quoteIdentifier(column)}, ${fraction}) OVER (${partition})
    )`;

  // q1/q3 are computed as window values (one pass) instead of a per-category
  // CTE joined back through a correlated subquery per row.
  return `SELECT * EXCLUDE (${q1}, ${q3}), CASE
        WHEN ${quoteIdentifier(column)} > ${q3} + (${q3} - ${q1}) * 1.5
          OR ${quoteIdentifier(column)} < ${q1} - (${q3} - ${q1}) * 1.5
        THEN TRUE
        ELSE FALSE
    END AS ${quoteIdentifier(newColumn)}
    FROM (
        SELECT *,
            ${quantile(0.25)} AS ${q1},
            ${quantile(0.75)} AS ${q3}
        FROM ${input}
    ) "_sda"`;
}
