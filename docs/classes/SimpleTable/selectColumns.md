[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / selectColumns

# Method: selectColumns()

> **selectColumns**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:1880](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1880)

Selects specific columns in the table, removing all others. Select each
column only once. DuckDB treats ASCII case variants as the same name.

## Parameters

### columns

`string` \| `string`[]

The name or an array of names of the columns to be selected.

## Returns

`this`

The table, so methods can be chained.

## Examples

```ts
// Select only the 'firstName' and 'lastName' columns, removing all other columns.
await table.selectColumns(["firstName", "lastName"]).log();
```

```ts
// Select only the 'productName' column.
await table.selectColumns("productName").log();
```
