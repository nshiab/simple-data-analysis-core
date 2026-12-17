[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / cleanColumnNames

# Method: cleanColumnNames()

> **cleanColumnNames**(): `this`

Defined in: [src/class/SimpleTable.ts:2443](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2443)

Cleans column names by removing non-alphanumeric characters and formatting them to camel case.
If two names would coincide, rename one with `renameColumns()` before cleaning.

## Returns

`this`

The table, so methods can be chained.

## Example

```ts
// Clean all column names in the table
// e.g., "First Name" becomes "firstName", "Product ID" becomes "productId"
await table.cleanColumnNames().log();
```
