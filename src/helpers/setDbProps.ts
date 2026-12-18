import type SimpleDB from "../class/SimpleDB.ts";
import foldIdentifier from "./foldIdentifier.ts";
import type { IndexDefinition } from "./indexDefinitions.ts";
import { markTableChanged } from "./tableGeneration.ts";
import { registerTable } from "./tableRegistry.ts";

export default async function setDbProps(
  simpleDB: SimpleDB,
  indexes: { [table: string]: IndexDefinition[] },
) {
  const tables = new Map(simpleDB.getTables().map((table) => [foldIdentifier(table.name), table]));
  for (const table of await simpleDB.getTableNames()) {
    const key = foldIdentifier(table);
    if (!tables.has(key)) {
      const instance = new simpleDB.tableClass(table, simpleDB, {
        rowsToLog: simpleDB.rowsToLog,
        charsToLog: simpleDB.charsToLog,
        typesToLog: simpleDB.typesToLog,
      });
      registerTable(simpleDB, instance);
      tables.set(key, instance);
      markTableChanged(instance);
    }
  }

  for (const [name, definitions] of Object.entries(indexes)) {
    const table = tables.get(foldIdentifier(name));
    if (table) table.indexes = structuredClone(definitions);
  }

  while (tables.has(`table${simpleDB.tableIncrement}`)) {
    simpleDB.tableIncrement++;
  }
}
