import { test } from "vite-plus/test";
import { assertThrows } from "../../helpers/assertions.ts";

import { assertNewColumns } from "../../../src/helpers/index.ts";

const schema = { a: "BIGINT", b: "VARCHAR" };

test("assertNewColumns - passes when the column does not exist", () => {
  // No throw means it passes.
  assertNewColumns(schema, ["c"], "cloneColumn()");
});

test("assertNewColumns - passes for several new columns", () => {
  assertNewColumns(schema, ["c", "d"], "extractLatLon()");
});

test("assertNewColumns - throws when the column already exists", () => {
  assertThrows(
    () => assertNewColumns(schema, ["b"], "cloneColumn()"),
    Error,
    'cloneColumn() the column "b" already exists',
  );
});

test("assertNewColumns - throws if any one of several columns exists", () => {
  assertThrows(
    () => assertNewColumns(schema, ["c", "a"], "extractLatLon()"),
    Error,
    'the column "a" already exists',
  );
});

test("assertNewColumns checks ASCII case, quoted identifiers and duplicate outputs", () => {
  assertNewColumns(schema, [], "cloneColumn()");
  assertNewColumns(schema, ["Ä", "ä", "constructor", "__proto__"], "cloneColumn()");
  assertThrows(
    () => assertNewColumns(schema, ["A"], "cloneColumn()"),
    Error,
    'cloneColumn() the column "A" already exists',
  );
  assertThrows(
    () => assertNewColumns({}, ['one"two', 'ONE"TWO'], "splitSpread()"),
    Error,
    'splitSpread() output columns "one""two" and "ONE""TWO" refer to the same column. Choose distinct output names.',
  );
  assertThrows(
    () => assertNewColumns(schema, ["c", "c"], "splitSpread()"),
    Error,
    'splitSpread() output columns "c" and "c" refer to the same column',
  );
});
