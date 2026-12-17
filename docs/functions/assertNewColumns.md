[**Simple Data Analysis Core v2.1.35**](../index.md)

***

[Simple Data Analysis Core](../globals.md) / assertNewColumns

# Function: assertNewColumns()

> **assertNewColumns**(`schema`, `newColumns`, `method`): `void`

Defined in: [src/helpers/assertNewColumns.ts:19](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/assertNewColumns.ts#L19)

Checks proposed output names against the input schema and each other.
DuckDB treats ASCII letters as case insensitive even in quoted identifiers.
Run this check with the schema at the point the operation executes.

## Parameters

### schema

\{\[`column`: `string`\]: `string`; \}

The columns that must remain available under their current names.

### newColumns

`string`[]

Names to add in this operation.

### method

`string`

Calling method name, including parentheses.

## Returns

`void`

Nothing. Throws on the first conflicting name.

## Example

```ts
assertNewColumns({ id: "INTEGER" }, ["label", "score"], "classify()");
```
