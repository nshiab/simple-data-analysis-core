[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / unnestGeo

# Method: unnestGeo()

> **unnestGeo**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:9204](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9204)

Unnests geometries recursively, transforming multi-part geometries (e.g., MultiPolygon) into individual single-part geometries (e.g., Polygon).
The parts keep the original geometry column name. Each part retains the other values from its row.

## Parameters

### column?

`string`

The name of the column storing the geometries to be unnested. If omitted, the method will automatically attempt to find a geometry column.

## Returns

`this`

The table, so methods can be chained.

## Examples

```ts
// Unnest geometries in the default column
await table.unnestGeo().log();
```

```ts
// Unnest geometries in a specific column named 'multiGeom'
await table.unnestGeo("multiGeom").log();
```
