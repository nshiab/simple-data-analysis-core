[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / splitExtract

# Method: splitExtract()

> **splitExtract**(`column`, `separator`, `index`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:5452](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5452)

Splits strings in a specified column by a separator and extracts a substring at a given index, storing the result in a new column.
If the index is out of bounds, an empty string will be returned for that row.

## Parameters

### column

`string`

The name of the column containing the strings to be split.

### separator

`string`

The substring to use as a delimiter for splitting the strings.

### index

`number`

The zero-based index of the substring to extract after splitting. For example, `0` for the first part, `1` for the second, etc.

### newColumn

`string`

An unused name for the extracted substrings.

## Returns

`this`

The table, so methods can be chained.

## Examples

```ts
// Split 'address' by comma and extract the second part (index 1) into a new 'city' column
// e.g., "123 Main St, Anytown, USA" -> "Anytown"
await table.splitExtract("address", ",", 1, "city").log();
```

```ts
// Keep just the part before the first dot in 'filename'.
// e.g., "document.pdf" -> "document"
await table
  .splitExtract("filename", ".", 0, "stem")
  .removeColumns("filename")
  .renameColumns({ stem: "filename" })
  .log();
```
