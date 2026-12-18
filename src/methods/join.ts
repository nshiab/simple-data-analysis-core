import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import getIdenticalColumns from "../helpers/getIdenticalColumns.ts";
import queueOp from "../helpers/queueOp.ts";
import assertSameDatabase from "../helpers/assertSameDatabase.ts";

export default function join(
  leftTable: SimpleTable,
  rightTable: SimpleTable,
  options: {
    on?: string | string[];
    type?: "inner" | "left" | "right" | "full";
    outputTable?: string | boolean;
  } = {},
): SimpleTable {
  assertSameDatabase(leftTable.sdb, [rightTable], "join()");
  options = structuredClone(options);
  const outputTable =
    typeof options.outputTable === "string"
      ? leftTable.sdb.newTable(options.outputTable)
      : leftTable;

  queueOp(outputTable, {
    kind: "source",
    rawSQL: [quoteIdentifier(leftTable.name), quoteIdentifier(rightTable.name)],
    method: "join()",
    parameters: { rightTable: rightTable.name, options },
    buildSelect: () => buildJoinSelect(leftTable, rightTable, options),
  });

  return outputTable;
}

async function buildJoinSelect(
  leftTable: SimpleTable,
  rightTable: SimpleTable,
  options: {
    on?: string | string[];
    type?: "inner" | "left" | "right" | "full";
  },
): Promise<string> {
  const leftTableColumns = await leftTable.getColumns();
  const rightTableColumns = await rightTable.getColumns();

  let on: string[] | undefined;
  if (typeof options.on === "string") {
    on = [options.on];
  } else if (Array.isArray(options.on)) {
    on = options.on;
  } else {
    const identicalColumns = getIdenticalColumns(leftTableColumns, rightTableColumns);
    if (identicalColumns.length === 0) {
      throw new Error(
        `join() cannot infer a join column because tables ${quoteIdentifier(
          leftTable.name,
        )} and ${quoteIdentifier(
          rightTable.name,
        )} have no columns in common. Pass { on: "column" } after ensuring that column exists in both tables.`,
      );
    } else if (identicalColumns.length === 1) {
      on = identicalColumns;
    } else {
      throw new Error(
        `join() found ${identicalColumns.length} possible join columns shared by tables ${quoteIdentifier(
          leftTable.name,
        )} and ${quoteIdentifier(rightTable.name)}: ${identicalColumns
          .map(quoteIdentifier)
          .join(", ")}. Pass { on: "column" } or { on: ["column1", "column2"] } to choose.`,
      );
    }
  }

  const keys = new Set(on.map(foldIdentifier));
  const rightOutputs = rightTableColumns.filter((name) => !keys.has(foldIdentifier(name)));
  assertNewColumns({}, [...leftTableColumns, ...rightOutputs], "join()");

  // The right table's copies of the join columns are excluded from the
  // SELECT directly, instead of dropping them with a rewrite after the join.
  // The join columns come from the side that has a value for every row of
  // the result: the left table for inner and left joins, the right table for
  // right joins, and whichever side matched for full joins.
  const type = options.type ?? "left";
  const joinColumn = (d: string) => {
    if (type === "right") {
      return `${quoteIdentifier(rightTable.name)}.${quoteIdentifier(d)} AS ${quoteIdentifier(d)}`;
    }
    if (type === "full") {
      return `COALESCE(${quoteIdentifier(leftTable.name)}.${quoteIdentifier(
        d,
      )}, ${quoteIdentifier(rightTable.name)}.${quoteIdentifier(d)}) AS ${quoteIdentifier(d)}`;
    }
    return `${quoteIdentifier(leftTable.name)}.${quoteIdentifier(d)}`;
  };
  const selectList = [
    ...leftTableColumns.map((d) =>
      keys.has(foldIdentifier(d))
        ? joinColumn(d)
        : `${quoteIdentifier(leftTable.name)}.${quoteIdentifier(d)}`,
    ),
    ...rightOutputs.map((d) => `${quoteIdentifier(rightTable.name)}.${quoteIdentifier(d)}`),
  ].join(", ");

  return joinQuery(leftTable.name, rightTable.name, on, type, selectList);
}

function joinQuery(
  leftTable: string,
  rightTable: string,
  on: string[],
  join: "inner" | "left" | "right" | "full",
  selectList: string,
) {
  let query = `SELECT ${selectList}`;

  if (join === "inner") {
    query += ` FROM ${quoteIdentifier(leftTable)} JOIN ${quoteIdentifier(rightTable)}`;
  } else if (join === "left") {
    query += ` FROM ${quoteIdentifier(leftTable)} LEFT JOIN ${quoteIdentifier(rightTable)}`;
  } else if (join === "right") {
    query += ` FROM ${quoteIdentifier(leftTable)} RIGHT JOIN ${quoteIdentifier(rightTable)}`;
  } else if (join === "full") {
    query += ` FROM ${quoteIdentifier(leftTable)} FULL JOIN ${quoteIdentifier(rightTable)}`;
  } else {
    throw new Error(`Unknown ${String(join)} join.`);
  }

  query += ` ON (${on
    .map(
      (d) =>
        `${quoteIdentifier(leftTable)}.${quoteIdentifier(d)} = ${quoteIdentifier(
          rightTable,
        )}.${quoteIdentifier(d)}`,
    )
    .join(" AND ")})`;

  return query;
}
