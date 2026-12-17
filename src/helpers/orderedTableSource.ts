import freshColumnName from "./freshColumnName.ts";
import quoteIdentifier from "./quoteIdentifier.ts";

/**
 * Use the physical rowid unless a user column shadows it. In that case,
 * number the input before any partitioning and omit the ordinal from output.
 * Reserve requested names too so an internal alias cannot satisfy a typo.
 */
export default function orderedTableSource(
  table: string,
  reservedNames: string[],
  exclude: string[] = [],
) {
  const name = freshColumnName(reservedNames, "rowid");
  const order = quoteIdentifier(name);
  const source = quoteIdentifier(table);
  const excluded = exclude.map(quoteIdentifier);
  if (name !== "rowid") excluded.push(order);
  return {
    order,
    from: name === "rowid" ? source : `(SELECT *, row_number() OVER () AS ${order} FROM ${source})`,
    projection: excluded.length === 0 ? "*" : `* EXCLUDE (${excluded.join(", ")})`,
  };
}
