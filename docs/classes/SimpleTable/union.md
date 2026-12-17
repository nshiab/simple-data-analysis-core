[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / union

# Method: union()

> **union**(`column1`, `column2`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:9014](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9014)

Computes the union of two geometries, creating a new geometry that represents the merged area of both.

## Parameters

### column1

`string`

The name of the first column storing geometries.

### column2

`string`

The name of the second column storing geometries. Both columns must have the same projection.

### newColumn

`string`

An unused column name for the computed union geometries.

## Returns

`this`

The table, so methods can be chained.

## Example

```ts
// Compute the union of geometries in 'geomA' and 'geomB', storing results in 'unionGeom'
await table.union("geomA", "geomB", "unionGeom").log();
```
