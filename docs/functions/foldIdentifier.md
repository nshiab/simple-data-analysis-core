[**Simple Data Analysis Core v2.1.37**](../index.md)

***

[Simple Data Analysis Core](../globals.md) / foldIdentifier

# Function: foldIdentifier()

> **foldIdentifier**(`identifier`): `string`

Defined in: [src/helpers/foldIdentifier.ts:15](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.37/src/helpers/foldIdentifier.ts#L15)

Normalizes a column or table name for case-insensitive comparison in DuckDB.
DuckDB treats A–Z and a–z as equivalent and leaves other characters unchanged.

## Parameters

### identifier

`string`

The column or table name to compare.

## Returns

`string`

The normalized identifier.

## Example

```ts
import { foldIdentifier } from "@nshiab/simple-data-analysis-core/helpers";

foldIdentifier("ID") === foldIdentifier("id"); // true
```
