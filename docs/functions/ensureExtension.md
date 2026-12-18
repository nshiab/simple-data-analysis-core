[**Simple Data Analysis Core v2.1.39**](../index.md)

***

[Simple Data Analysis Core](../globals.md) / ensureExtension

# Function: ensureExtension()

> **ensureExtension**(`simple`, `name`, `options?`): `Promise`\<`void`\>

Defined in: [src/helpers/ensureExtension.ts:33](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.39/src/helpers/ensureExtension.ts#L33)

Installs and loads an extension once per connection. Concurrent calls share the same request.

## Parameters

### simple

`DuckDBConnection` \| [`SimpleTable`](../classes/SimpleTable.md) \| [`SimpleDB`](../classes/SimpleDB.md)\<[`SimpleTable`](../classes/SimpleTable.md)\>

The database, table or DuckDB connection that needs the extension.

### name

`"vss"` \| `"fts"` \| `"spatial"` \| `"sqlite"` \| `"httpfs"` \| `"osmium"` \| `"rapidfuzz"`

The extension to load.

### options?

Query diagnostics for the calling method.

#### method?

`string` \| `null`

The method to identify if loading fails.

## Returns

`Promise`\<`void`\>

A promise that resolves when the extension is ready.

## Example

```ts
import { ensureExtension } from "@nshiab/simple-data-analysis-core/helpers";
await ensureExtension(sdb, "vss");
```
