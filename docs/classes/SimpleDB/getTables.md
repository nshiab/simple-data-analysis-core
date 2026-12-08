[**Simple Data Analysis Core v2.1.28**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleDB](../SimpleDB.md) / getTables

# Method: getTables()

> **getTables**(): readonly `Table`[]

Defined in: [src/class/SimpleDB.ts:772](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.28/src/class/SimpleDB.ts#L772)

Returns an array of all SimpleTable instances in the database.

The returned array is a snapshot and cannot mutate the database's internal
table registry.

## Returns

readonly `Table`[]

A read-only array of SimpleTable instances.

## Example

```ts
// Get all SimpleTable instances
const tables = sdb.getTables();
```
