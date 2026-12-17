import foldIdentifier from "./foldIdentifier.ts";

export default function getIdenticalColumns(table1Columns: string[], table2Columns: string[]) {
  const right = new Set(table2Columns.map(foldIdentifier));
  return table1Columns.filter((column) => right.has(foldIdentifier(column)));
}
