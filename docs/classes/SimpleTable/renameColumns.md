[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / renameColumns

# Method: renameColumns()

> **renameColumns**(`names`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2425](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2425)

Renames one or more columns in the table. Each resulting name must be
unique, ignoring ASCII case. You can swap two names in the same call.

## Parameters

### names

\{\[`key`: `string`\]: `string`; \}

An object mapping old column names to their new column names (e.g., `{ "oldName": "newName", "anotherOld": "anotherNew" }`).

### options?

Configuration options.

#### strict?

`boolean`

Throw when a source column is missing. Defaults to `true`. Set to `false` to ignore missing sources. Output names must still be unique.

## Returns

`this`

The table, so methods can be chained.

## Examples

```ts
// Rename "How old?" to "age" and "Man or woman?" to "sex"
await table.renameColumns({ "How old?": "age", "Man or woman?": "sex" }).log();
```

```ts
// Rename a single column
await table.renameColumns({ "product_id": "productId" }).log();
```

```ts
// Ignore a missing source when renaming across many tables
await table.renameColumns({ "product_id": "productId" }, { strict: false }).log();
```
