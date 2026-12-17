[**Simple Data Analysis Core v2.1.35**](../../index.md)

***

[Simple Data Analysis Core](../../globals.md) / [SimpleTable](../SimpleTable.md) / aggregateGeo

# Method: aggregateGeo()

> **aggregateGeo**(`method`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9271](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9271)

Aggregates geometries in a specified column based on a chosen aggregation method.
Each grouping column must be distinct from the other grouping columns and from the geometry column.

## Parameters

### method

`"union"` \| `"intersection"`

The aggregation method to apply: `"union"` (combines all geometries into a single multi-geometry) or `"intersection"` (computes the intersection of all geometries).

### options?

An optional object with configuration options:

#### by?

`string` \| `string`[]

The column name or an array of column names to group by. Geometries are aggregated independently within each group.

#### column?

`string`

The name of the column storing the geometries to be aggregated. If omitted, the method will automatically attempt to find a geometry column.

#### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

## Returns

`this`

A table instance containing the aggregated geometries (either the current table or a new table), so methods can be chained.

## Examples

```ts
// Aggregate all geometries in the default column into a single union geometry
await table.aggregateGeo("union").log();
```

```ts
// Aggregate geometries by 'country' and compute their union
await table.aggregateGeo("union", { by: "country" }).log();
```

```ts
// Aggregate geometries in 'regions' column into their intersection, storing results in a new table
const intersectionTable = await table.aggregateGeo("intersection", { column: "regions", outputTable: true }).log();
```
