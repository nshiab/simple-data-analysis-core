import assertColumnsExist from "../helpers/assertColumnsExist.ts";
import assertNewColumns from "../helpers/assertNewColumns.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import queueOp from "../helpers/queueOp.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function renameColumns(
  simpleTable: SimpleTable,
  names: { [key: string]: string },
  options: { strict?: boolean } = {},
) {
  names = { ...names };
  options = { ...options };
  queueOp(simpleTable, {
    kind: "fusable",
    method: "renameColumns()",
    parameters: { names, options },
    needsSchema: true,
    buildSelect: (input, schema) => {
      // Check the final projection so a swap or a case-only rename is valid.
      const retained = new Map(Object.keys(schema).map((name) => [foldIdentifier(name), name]));
      const sourceNames = Object.keys(names).filter(
        (source) => options.strict !== false || retained.has(foldIdentifier(source)),
      );
      assertNewColumns({}, sourceNames, "renameColumns()");
      if (options.strict !== false) {
        const sources = sourceNames.map((source) => retained.get(foldIdentifier(source)) ?? source);
        assertColumnsExist(schema, sources, "renameColumns()");
      }
      const targets: string[] = [];
      const renames: string[] = [];
      for (const source of sourceNames) {
        retained.delete(foldIdentifier(source));
        const target = names[source];
        targets.push(target);
        renames.push(`${quoteIdentifier(source)} AS ${quoteIdentifier(target)}`);
      }
      assertNewColumns({}, [...retained.values(), ...targets], "renameColumns()");
      return renames.length === 0
        ? `SELECT * FROM ${input}`
        : `SELECT * RENAME (${renames.join(", ")}) FROM ${input}`;
    },
  });
}
