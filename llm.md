**Simple Data Analysis Core v2.1.35**

***

# Simple data analysis core (SDA-core)

> [!NOTE]
> **[Read the API documentation](https://nshiab.github.io/simple-data-analysis-core/)**

SDA-core is a lightweight DuckDB-powered TypeScript library for tabular, SQL,
CSV, Parquet, and geospatial data analysis on Node.js. It has one runtime dependency: DuckDB.
It uses ECMAScript modules (ESM).

Choose this package for core data loading, cleaning, joining, statistics, and
geospatial operations. For AI, vector search, Google Sheets, and data
visualization features, use the full
[simple-data-analysis library](https://github.com/nshiab/simple-data-analysis).

The library is available on
[npm](https://www.npmjs.com/package/@nshiab/simple-data-analysis-core).

AI coding assistants and agents can start with the concise
[llms.txt](https://github.com/nshiab/simple-data-analysis-core/blob/main/llms.txt)
index. The complete generated API reference is available in
[llm.md](https://github.com/nshiab/simple-data-analysis-core/blob/main/llm.md).

The library is maintained by [Nael Shiab](http://naelshiab.com/), computational
journalist and senior data producer for [CBC News](https://www.cbc.ca/news).

> [!TIP]
> To learn how to use SDA, check out
> [Code Like a Journalist](https://www.code-like-a-journalist.com/), a free and
> open-source data analysis and data visualization course in TypeScript.

## Installation

```bash
npm i @nshiab/simple-data-analysis-core
```

Use `"type": "module"` in your project’s `package.json` and import the public
classes from `@nshiab/simple-data-analysis-core`. Extension utilities are
available from `@nshiab/simple-data-analysis-core/helpers`.

## Quick setup

To quickly set up a data project with essential folders, configurations, and
documentation for AI agents, you can use
[@nshiab/setup-data-project](https://github.com/nshiab/setup-data-project).

```bash
npx @nshiab/setup-data-project
```

## Running a data pipeline

Transformation methods are synchronous and chainable. SDA-core queues their work
and combines compatible operations into a single DuckDB statement. Async methods
such as `getData()`, `log()`, and `writeData()` execute pending work before
returning results, so only the final method in a chain needs to be awaited.

```ts
await table.filter("salary > 50000").selectColumns(["name", "salary"]).log();
```

Use `await table.run()` or `await sdb.run()` to execute pending work without
reading or exporting a result. Both execute queued operations across all tables
in the database, in the order the methods were called.

## Performance benchmarks

These are end-to-end workflow comparisons.

These benchmarks compare SDA-core with raw DuckDB and popular Python and R
libraries, measuring duration and peak memory.

They were run on a MacBook Pro with an Apple M4 Max and 64 GB of memory.
JavaScript implementations run on Node.js. Run `npm run benchmark` to regenerate
all benchmark tables sequentially on macOS with Node.js, Python, and R installed and the input files
available locally. The AHCCD file may also be placed in `test/data/files/`.

Each implementation runs once to warm up, then three times in fresh processes.
Duration includes process startup, loading, computation, and file output; memory
is whole-process peak RSS. Warm-up outputs are checked against raw DuckDB,
including every cleaned tabular row, and every measured result is checked again.
Tables show mean duration with population standard deviation and mean peak
memory. Raw measurements are retained in `benchmarks/.work/observations.csv`.

<!-- benchmark-results:start -->

**Tabular versions:** @duckdb/node-api 2.0.1-r.1; DuckDB v2.0.1 (Node.js 26.15.0); SDA-core 2.1.34 (Node.js 26.15.0); pandas 3.1.2 (Python 3.15.3); tidyverse 2.0.0 (R 4.6.2).

**Spatial versions:** @duckdb/node-api 2.0.1-r.1; DuckDB v2.0.1 (Node.js 26.15.0); SDA-core 2.1.34 (Node.js 26.15.0); GeoPandas 1.2.1 (Python 3.15.3); sf 1.1.4 (R 4.6.2).

### Tabular workload

Using 22,051,025 temperature records (`ahccd.csv`, 1.77 GB, in
`benchmarks/data/`), we remove missing temperatures, convert dates and numbers,
save the cleaned data, then calculate average temperatures by station and decade
and export the sorted results.

| Library   |  Mean duration | Duration difference | Mean peak memory | Memory difference |
| --------- | -------------: | ------------------: | ---------------: | ----------------: |
| DuckDB    |  1.03 ± 0.02 s |              -11.6% |        2,539 MiB |             -3.1% |
| SDA-core  |  1.17 ± 0.01 s |            baseline |        2,621 MiB |          baseline |
| pandas    | 21.90 ± 0.09 s |            +1771.1% |        3,873 MiB |            +47.8% |
| tidyverse | 78.38 ± 0.29 s |            +6595.9% |        8,178 MiB |           +212.0% |

### Spatial workload

Using 335,024 Montreal public trees (`arbres-publics.csv`, 135.5 MB) and 91
neighbourhood boundaries (`quartierreferencehabitation.geojson`, 1.14 MB), both
in `benchmarks/data/`, we remove missing coordinates, create points, join trees
to neighbourhoods, then count trees per neighbourhood and export the sorted
results.

| Library   | Mean duration | Duration difference | Mean peak memory | Memory difference |
| --------- | ------------: | ------------------: | ---------------: | ----------------: |
| DuckDB    | 0.69 ± 0.02 s |              -12.6% |          307 MiB |             -3.9% |
| SDA-core  | 0.79 ± 0.01 s |            baseline |          319 MiB |          baseline |
| GeoPandas | 0.82 ± 0.00 s |               +3.6% |          233 MiB |            -26.9% |
| sf        | 1.61 ± 0.00 s |             +104.2% |          497 MiB |            +55.7% |

<!-- benchmark-results:end -->

### Focused operation benchmarks

These additional benchmarks compare Core and DuckDB on data transfer, joins,
aggregations, and JavaScript geometry updates to help track and improve
performance over time. Run `npm run benchmark` to regenerate these
tables. See the [benchmark methodology](https://github.com/nshiab/simple-data-analysis-core/blob/main/benchmarks/operations/README.md) for
fixture sizes, validation, and measurement details. Peak process memory includes
setup, warm-up, the measured operation, and validation.

<!-- benchmark-operations:start -->

#### Join followed by aggregation

| Operation        |      Rows | Batch size | Implementation | Mean duration ± SD | Mean peak process memory |
| ---------------- | --------: | ---------: | -------------- | -----------------: | -----------------------: |
| Join → aggregate | 1,000,000 |          — | Core           |     8.70 ± 0.04 ms |                164.2 MiB |
| Join → aggregate | 1,000,000 |          — | DuckDB         |     7.68 ± 0.05 ms |                163.4 MiB |

#### JavaScript data transfer

`loadArray()` measures JavaScript → DuckDB; `getData()` measures DuckDB →
JavaScript. `updateWithJS()` measures the round trip with a simple numeric
increment, including Core's staging and table replacement.

| Operation      |    Rows | Batch size | Implementation | Mean duration ± SD | Mean peak process memory |
| -------------- | ------: | ---------: | -------------- | -----------------: | -----------------------: |
| loadArray()    | 100,000 |          — | Core           |     9.35 ± 0.10 ms |                290.1 MiB |
| loadArray()    | 100,000 |          — | DuckDB         |    15.62 ± 0.16 ms |                228.8 MiB |
| getData()      | 100,000 |          — | Core           |     8.39 ± 0.08 ms |                238.6 MiB |
| getData()      | 100,000 |          — | DuckDB         |    11.81 ± 1.04 ms |                240.1 MiB |
| updateWithJS() | 100,000 |       1000 | Core           |    76.48 ± 0.33 ms |                264.2 MiB |
| updateWithJS() | 100,000 |       1000 | DuckDB         |    62.90 ± 2.85 ms |                238.5 MiB |
| updateWithJS() | 100,000 |      10000 | Core           |    31.82 ± 0.33 ms |                261.1 MiB |
| updateWithJS() | 100,000 |      10000 | DuckDB         |    36.10 ± 0.81 ms |                260.9 MiB |

#### JavaScript geometry updates

Points have one position per geometry; polygons have one ring with 1,001
positions. Both implementations transfer GeoJSON through JavaScript and stage
writes. These updates add a label and shift every longitude by 0.01 degrees.
A batch size of — means all input rows at once. Attribute-only updates are
also measured and retained in the raw results; their similar timings are
omitted here to keep the table concise.

| Operation                 |    Rows | Batch size | Implementation | Mean duration ± SD | Mean peak process memory |
| ------------------------- | ------: | ---------: | -------------- | -----------------: | -----------------------: |
| Points: geometry update   | 100,000 |          — | Core           |   186.51 ± 1.66 ms |                421.5 MiB |
| Points: geometry update   | 100,000 |          — | DuckDB         |   184.85 ± 0.99 ms |                440.0 MiB |
| Points: geometry update   | 100,000 |       1000 | Core           |   276.98 ± 1.37 ms |                295.3 MiB |
| Points: geometry update   | 100,000 |       1000 | DuckDB         |   229.85 ± 3.15 ms |                277.1 MiB |
| Polygons: geometry update |   1,000 |          — | Core           |   436.02 ± 2.63 ms |                962.5 MiB |
| Polygons: geometry update |   1,000 |          — | DuckDB         |   440.69 ± 1.14 ms |               1018.6 MiB |
| Polygons: geometry update |   1,000 |        100 | Core           |   449.62 ± 0.03 ms |                721.7 MiB |
| Polygons: geometry update |   1,000 |        100 | DuckDB         |   450.66 ± 0.97 ms |                744.0 MiB |

<!-- benchmark-operations:end -->

## Building extensions

The full
[simple-data-analysis library](https://github.com/nshiab/simple-data-analysis)
is itself an extension of SDA-core. It subclasses `SimpleTable` to add AI,
Google Sheets and charting methods, then subclasses `SimpleDB` so every table
created by the database uses that extended table class.

Follow the same pattern when building an extension. To make new table methods
chainable, define them on a `SimpleTable` subclass, give them a return type of
`this` and return `this` after queuing their work. Then extend
`SimpleDB<YourTable>` and set its `tableClass` to your subclass. Methods that
create tables should always use `this.sdb.newTable()` so they also return your
extended table type.

Builders return `this` synchronously; their queued work runs when an observer
such as `getData()`, `log()`, or `run()` is called. Observers execute pending
work across the database in program order.

```ts
import { SimpleDB as CoreDB, SimpleTable as CoreTable } from "@nshiab/simple-data-analysis-core";

class MyTable extends CoreTable {
  selectForPublication(columns: string[]): this {
    this.selectColumns(columns);
    return this;
  }
}

class MyDB extends CoreDB<MyTable> {
  constructor() {
    super();
    this.tableClass = MyTable;
  }
}

const sdb = new MyDB();
await sdb
  .newTable("articles")
  .loadData("articles.csv")
  .selectForPublication(["title", "author"])
  .log();
```

If an extension must perform asynchronous work before queuing table builders,
use `queueAsyncBarrier()`. The callback runs at the barrier's position in
database-wide program order, and builders it queues run before later chained
operations:

```ts
import { queueAsyncBarrier } from "@nshiab/simple-data-analysis-core/helpers";

class RemoteTable extends CoreTable {
  loadRemote(url: string): this {
    queueAsyncBarrier(this, {
      method: "loadRemote()",
      parameters: { url },
      execute: async () => {
        const rows = (await fetch(url).then((response) => response.json())) as {
          [key: string]: unknown;
        }[];
        this.loadArray(rows);
      },
    });
    return this;
  }
}
```

The callback must await all asynchronous work that can queue builders. If it
rejects, captured builders that have not already run are discarded. Builders
already drained by an observer inside the callback remain applied;
`queueAsyncBarrier()` does not provide database rollback.

This differs from a failure while executing queued builders: during replay, the
failing table's remaining chain is aborted, but unexecuted work for other tables
is requeued for their next observation.

Other useful helpers, imported from `@nshiab/simple-data-analysis-core/helpers`:

- `updateColumnsWithJS()`: enrich selected columns asynchronously in bounded
  batches inside `queueAsyncBarrier()`, preserving untouched columns, including
  geometry. Return one result per input row, in the same order.
- `queryDB()` with `mergeOptions()`: execute SQL with the library's logging and
  diagnostic settings. Queries flush queued work before running.
- `quoteIdentifier()`: quote table and column names safely when constructing
  SQL.

See the [exported helpers](https://nshiab.github.io/simple-data-analysis-core/) for the complete list and links
to their documentation and examples. Helpers outside that list are internal.

Combined API reference for `@nshiab/simple-data-analysis-core` and its `/helpers` entry point.

## Formatting

### prettyDuration()

> **prettyDuration**(`start`, `options?`): `string`

Defined in: [src/helpers/prettyDuration.ts:55](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/prettyDuration.ts#L55)

Formats a duration into a human-readable string, breaking it down into years, months, days, hours, minutes, seconds, and milliseconds. This function is useful for displaying elapsed time in a user-friendly format, such as for performance logging, task completion times, or general time tracking.

The function can calculate the duration from a given start time to the current time, or between a specified start and end time. It provides options for logging the output directly to the console and adding custom prefixes or suffixes to the formatted string. Note that for simplicity, months are approximated as 30 days and years as 365 days.

#### Parameters

##### start

`number` \| `Date`

The starting point of the duration. This can be a `Date` object or a Unix timestamp (number of milliseconds since epoch).

##### options?

Optional settings to customize the duration formatting and output.

###### end?

`number` \| `Date`

The ending point of the duration. This can be a `Date` object or a Unix timestamp. If omitted, the current time (`Date.now()`) will be used as the end point.

###### log?

`boolean`

If `true`, the formatted duration string will be logged to the console. Defaults to `false`.

###### prefix?

`string`

A string to prepend to the formatted duration string (e.g., "Elapsed time: ").

###### suffix?

`string`

A string to append to the formatted duration string (e.g., " (Task completed)").

#### Returns

`string`

A human-readable string representing the duration.

#### Examples

```ts
// A starting Date somewhere in your code.
const startDate = new Date(); // or Date.now()

// When you want to know the elapsed duration, pass the start date.
const duration = prettyDuration(startDate);
console.log(duration); // Returns something like "22 days, 6 h, 3 min, 15 sec, 3 ms"
```

```ts
// If you want to console.log it directly, set the `log` option to `true`.
// This will print the duration to the console and also return the string.
const startDateForLog = new Date();
// ... some operations ...
prettyDuration(startDateForLog, { log: true });
```

```ts
// You can also use a prefix and/or suffix for the output string.
const startDateWithPrefixSuffix = new Date();
// ... some operations ...
prettyDuration(startDateWithPrefixSuffix, { log: true, prefix: "Elapsed time: ", suffix: " (Main function)" });
// Returns and logs something like "Total duration: 3 min, 15 sec, 3 ms (Main function)"
```

```ts
// If you want to format the duration between two specific dates, use the `end` option.
const start = new Date("2024-01-01T17:00:00Z");
const end = new Date("2024-01-23T23:03:15Z");
const specificDuration = prettyDuration(start, { end });
console.log(specificDuration); // Returns "22 days, 6 h, 3 min, 15 sec, 0 ms"
```

## Main

### SimpleTable

Defined in: [src/class/SimpleTable.ts:227](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L227)

IMPORTANT: When extending this class, always use `this.sdb.newTable()` to
create new tables instead of `new SimpleTable(...)` directly. This ensures
subclasses that override `tableClass` on their parent `SimpleDB` get their
own table type back.

Represents a table within a SimpleDB database, capable of handling tabular, geospatial, and vector data.
SimpleTable instances are typically created via a SimpleDB instance.

Methods that add columns require unused names. DuckDB treats ASCII letters
as case insensitive, so `id` and `ID` conflict. Use `removeColumns()` first
to discard an old result. If the old column is an input, compute the result
under a new name before removing the input and renaming the result.

#### Examples

```ts
// Create a SimpleDB instance (in-memory by default)
const sdb = new SimpleDB();

// Create a table, load a CSV file, and log its first few rows
const employees = await sdb
  .newTable("employees")
  .loadData("./employees.csv")
  .log();

// Close the database connection and free up resources
await sdb.close();
```

```ts
// Handling geospatial data
// Create a SimpleDB instance
const sdb = new SimpleDB();

// Create a table and load geospatial data from a GeoJSON file
const boundaries = await sdb
  .newTable("boundaries")
  .loadGeoData("./boundaries.geojson")
  .log();

// Close the database connection
await sdb.close();
```

#### Extends

- `default`

#### Constructors

##### Constructor

> **new SimpleTable**(`name`, `simpleDB`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:305](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L305)

Creates an instance of SimpleTable.

###### Parameters

###### name

`string`

The name of the table.

###### simpleDB

[`SimpleDB`](#simpledb)

The SimpleDB instance that this table belongs to.

###### options?

An optional object with configuration options:

###### charsToLog?

`number`

The maximum characters to display for text and stringified nested cells, including truncation markers (default: 75). Independent of column width. Use Infinity for unlimited text.

###### rowsToLog?

`number`

The number of rows to log when displaying table data.

###### typesToLog?

`boolean`

A boolean indicating whether to include data types when logging a table.

###### Returns

[`SimpleTable`](#simpletable)

###### Overrides

`Simple.constructor`

#### Analyzing Data

##### accumulate()

> **accumulate**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6925](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6925)

Computes the cumulative sum of values in a column. For this method to work properly, ensure your data is sorted first.

###### Parameters

###### column

`string`

The name of the column storing the values to be accumulated.

###### newColumn

`string`

The name of the new column in which the computed cumulative values will be stored.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Accumulation is performed independently within each group.

###### decimals?

`number`

The number of decimal places to round each cumulative sum to. Defaults to `undefined` (no rounding).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the cumulative sum of 'sales' in a new 'cumulativeSales' column
// Ensure the table is sorted by a relevant column (e.g., date) before calling this method.
await table.accumulate("sales", "cumulativeSales").log();
```

```ts
// Compute the cumulative sum of 'orders' by 'customer_id'
// Ensure the table is sorted by 'customer_id' and then by a relevant order column (e.g., order_date).
await table.accumulate("orders", "cumulativeOrders", { by: "customer_id" }).log();
```

```ts
// Compute the cumulative sum of 'revenue' by 'region' and 'product_category'
await table.accumulate("revenue", "cumulativeRevenue", { by: ["region", "product_category"] }).log();
```

```ts
// Round cumulative sales to 2 decimal places
await table.accumulate("sales", "cumulativeSales", { decimals: 2 }).log();
```

##### addSummaryRows()

> **addSummaryRows**(`columns`, `labelColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6826](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6826)

Adds one or more summary rows to the table. Each row is calculated from
the original rows before any summary rows are added. This is useful for
preparing totals and other statistics before exporting tabular data.

Passing `"all"` selects every numeric column. Columns that are neither
summarized nor used for labels contain `NULL` in the added rows. A stat
string is also used as its row label; pass an object to customize that
label. If `options.stats` is omitted, every supported stat is added.

###### Parameters

###### columns

`string` \| `string`[]

The numeric column name, an array of numeric column names, or `"all"` to summarize every numeric column.

###### labelColumn

`string`

The existing string column in which stat row labels will be written.

###### options?

An optional object with configuration options:

###### decimals?

`number`

A nonnegative integer giving the number of decimal places to round to. Rounding applies only to summary rows and skips counts. Defaults to no rounding.

###### position?

`"top"` \| `"bottom"`

Whether to add the summary rows at the `"top"` or `"bottom"` of the table. Defaults to `"bottom"`.

###### stats?

`"min"` \| `"max"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"` \| \{ `label?`: `string`; `stat`: `"min"` \| `"max"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"`; \} \| (`"min"` \| `"max"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"` \| \{ `label?`: `string`; `stat`: `"min"` \| `"max"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"`; \})[]

A stat, stat configuration, or array of either. Supported stats are `"countDistinct"`, `"countNull"`, `"min"`, `"max"`, `"mean"`, `"median"`, `"sum"`, `"skew"`, `"stdDev"`, and `"variance"`. An object's `label` defaults to its `stat`. If omitted, all supported stats are added.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a total row for every numeric column, labelled "sum" in "region".
await table.addSummaryRows("all", "region", { stats: "sum" }).log();
```

```ts
// Add two summary rows with default labels.
await table.addSummaryRows(["sales", "expenses"], "region", {
  stats: ["sum", "mean"],
  position: "top",
}).log();
```

```ts
// Customize the labels written to the label column.
await table.addSummaryRows("all", "region", {
  stats: [
    { stat: "sum", label: "Total" },
    { stat: "mean", label: "Average" },
  ],
}).log();
```

```ts
// Round the total and average in the summary rows to two decimal places.
await table.addSummaryRows("sales", "region", { stats: ["sum", "mean"], decimals: 2 }).log();
```

##### bins()

> **bins**(`column`, `interval`, `startColumn`, `endColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6287](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6287)

Adds numeric start and end columns for bins of the specified interval size.
Each bin includes its start and excludes its end: `start <= value < end`.
A value exactly on an end boundary belongs to the next bin. Null source
values produce null in both output columns.

###### Parameters

###### column

`string`

The numeric column containing values from which bins will be computed.

###### interval

`number`

The finite, positive interval size for binning the values.

###### startColumn

`string`

The required name of the new numeric column containing inclusive bin starts.

###### endColumn

`string`

The required name of the new numeric column containing exclusive bin ends. Must differ from startColumn.

###### options?

An optional object with configuration options:

###### startValue?

`number`

The finite starting value for binning, no greater than the minimum source value. Defaults to the minimum value in the specified column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// If the minimum is 5, bins have boundaries 5 and 15, 15 and 25, etc.
await table.bins("column1", 10, "binStart", "binEnd").log();
```

```ts
// Bins start at 0: a value of 10 has binStart 10 and binEnd 20.
await table
  .bins("column1", 10, "binStart", "binEnd", { startValue: 0 })
  .log();
```

##### columnProportions()

> **columnProportions**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6519](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6519)

Computes proportions vertically over a column's values, relative to the sum of all values in that column or group.

###### Parameters

###### column

`string`

The column containing values for which proportions will be computed. The proportions are calculated based on the sum of values in the specified column.

###### newColumn

`string`

The name of the new column where the proportions will be stored.

###### options?

An optional object with configuration options:

###### base?

`number`

A finite positive value that the proportions in the column or each group sum to before rounding. Defaults to `1`.

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Proportions are calculated independently within each group.

###### decimals?

`number`

The number of decimal places to round the computed proportions. Defaults to `undefined` (no rounding).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a new column 'perc' with each 'column1' value divided by the sum of all 'column1' values
await table.columnProportions("column1", "perc").log();
```

```ts
// Compute proportions for 'column1' by 'column2', rounded to two decimal places
await table.columnProportions("column1", "perc", { by: "column2", decimals: 2 }).log();
```

```ts
// Compute percentages that sum to 100 before rounding
await table.columnProportions("sales", "sales_percentage", { base: 100, decimals: 1 }).log();
```

```ts
// Compute proportions for 'sales' by 'region' and 'product_type'
await table.columnProportions("sales", "sales_proportion", { by: ["region", "product_type"] }).log();
```

##### correlations()

> **correlations**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:7032](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7032)

Calculates correlations between columns. If no `x` and `y` columns are specified, the method computes the correlations for all numeric column combinations.
The correlation of `x` with `y` equals the correlation of `y` with `x`.
Grouping columns must be distinct from one another and from `x`, `y` and `corr`.

###### Parameters

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to group by. Correlations are calculated independently within each group.

###### decimals?

`number`

The number of decimal places to round the correlation values. Defaults to `undefined` (no rounding).

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### x?

`string`

The name of the column for the x-values. If omitted, correlations will be computed for all numeric columns.

###### y?

`string`

The name of the column for the y-values. It can be provided only when `options.x` is also set. If both are omitted, correlations will be computed for all numeric column pairs.

###### Returns

`this`

A table instance containing the correlation results (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Compute correlations between all numeric columns, overwriting the current table
await table.correlations().log();
```

```ts
// Compute correlations between 'column1' and all other numeric columns
await table.correlations({ x: "column1" }).log();
```

```ts
// Compute the correlation between 'column1' and 'column2'
await table.correlations({ x: "column1", y: "column2" }).log();
```

```ts
// Compute correlations within 'categoryColumn' and store results in a new table
const correlationTable = await table.correlations({ by: "categoryColumn", outputTable: true }).log();
```

```ts
// Compute correlations, rounded to 2 decimal places
await table.correlations({ decimals: 2 }).log();
```

##### indexValues()

> **indexValues**(`column`, `newColumn`, `reference`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7277](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7277)

Indexes a numeric column by dividing each value by a reference value and multiplying the result by a base value.

The reference can be calculated from the indexed column with a statistic, read from exactly one row selected by another column's value, or read from the unique row where another column reaches its minimum or maximum. With `options.by`, references are calculated or selected independently within each group. Null values in the indexed column remain null when their group has a valid reference. The operation throws when a group has no unique selected row or its reference value is null or zero.

Exact temporal references are compared at their full DuckDB precision. JavaScript `Date` objects only have millisecond precision and always represent an instant. Construct them with an explicit timezone, such as `new Date("2001-01-01T00:00:00Z")`; date-time strings without `Z` or an offset use the user's local timezone.

###### Parameters

###### column

`string`

The numeric column containing the values to index.

###### newColumn

`string`

The name of the new column where indexed values will be stored.

###### reference

\{ `at?`: `undefined`; `column?`: `undefined`; `equals?`: `undefined`; `stat`: `"min"` \| `"max"` \| `"mean"` \| `"median"`; \} \| \{ `at?`: `undefined`; `column`: `string`; `equals`: `string` \| `number` \| `bigint` \| `boolean` \| `Date`; `stat?`: `undefined`; \} \| \{ `at`: `"min"` \| `"max"`; `column`: `string`; `equals?`: `undefined`; `stat?`: `undefined`; \}

A statistic calculated from `column`, a column and exact non-null `equals` value selecting a row, or a column and `at` set to `min` or `max` selecting its unique extreme row. The selected row's `column` value becomes the reference.

###### Type Literal

\{ `at?`: `undefined`; `column?`: `undefined`; `equals?`: `undefined`; `stat`: `"min"` \| `"max"` \| `"mean"` \| `"median"`; \}

A statistic calculated from `column`, a column and exact non-null `equals` value selecting a row, or a column and `at` set to `min` or `max` selecting its unique extreme row. The selected row's `column` value becomes the reference.

###### at?

`undefined`

Selects the unique row where `reference.column` reaches its minimum or maximum.

###### column?

`undefined`

The column used to select an exact reference row or its unique minimum or maximum row.

###### equals?

`undefined`

The non-null value used to select an exact reference row. Its JavaScript type must be compatible with the reference column's DuckDB type; string, numeric, boolean, and temporal values are not coerced across type families. Date values should be constructed with an explicit timezone.

###### stat

`"min"` \| `"max"` \| `"mean"` \| `"median"`

The statistic used to calculate the reference directly from the indexed column.

***

###### Type Literal

\{ `at?`: `undefined`; `column`: `string`; `equals`: `string` \| `number` \| `bigint` \| `boolean` \| `Date`; `stat?`: `undefined`; \}

A statistic calculated from `column`, a column and exact non-null `equals` value selecting a row, or a column and `at` set to `min` or `max` selecting its unique extreme row. The selected row's `column` value becomes the reference.

###### at?

`undefined`

Selects the unique row where `reference.column` reaches its minimum or maximum.

###### column

`string`

The column used to select an exact reference row or its unique minimum or maximum row.

###### equals

`string` \| `number` \| `bigint` \| `boolean` \| `Date`

The non-null value used to select an exact reference row. Its JavaScript type must be compatible with the reference column's DuckDB type; string, numeric, boolean, and temporal values are not coerced across type families. Date values should be constructed with an explicit timezone.

###### stat?

`undefined`

The statistic used to calculate the reference directly from the indexed column.

***

###### Type Literal

\{ `at`: `"min"` \| `"max"`; `column`: `string`; `equals?`: `undefined`; `stat?`: `undefined`; \}

A statistic calculated from `column`, a column and exact non-null `equals` value selecting a row, or a column and `at` set to `min` or `max` selecting its unique extreme row. The selected row's `column` value becomes the reference.

###### at

`"min"` \| `"max"`

Selects the unique row where `reference.column` reaches its minimum or maximum.

###### column

`string`

The column used to select an exact reference row or its unique minimum or maximum row.

###### equals?

`undefined`

The non-null value used to select an exact reference row. Its JavaScript type must be compatible with the reference column's DuckDB type; string, numeric, boolean, and temporal values are not coerced across type families. Date values should be constructed with an explicit timezone.

###### stat?

`undefined`

The statistic used to calculate the reference directly from the indexed column.

###### options?

An optional object with configuration options.

###### base?

`number`

The finite positive value assigned to the reference. Defaults to `100`.

###### by?

`string` \| `string`[]

A column name or an array of column names to partition by. The reference is calculated independently within each group.

###### decimals?

`number`

A finite non-negative integer specifying the number of decimal places to retain. By default, values are not rounded.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Index each country's average home price to its January 2001 value.
await table.indexValues(
  "homePrice",
  "homePriceIndexed",
  {
    column: "date",
    equals: new Date("2001-01-01T00:00:00Z"),
  },
  {
    by: "country",
    base: 100,
    decimals: 1,
  },
).log();
```

```ts
// Index each value against the mean of its group.
await table.indexValues("homePrice", "homePriceIndexed", { stat: "mean" }, {
  by: "country",
}).log();
```

```ts
// Index each country's average home price to its earliest value.
// This throws if multiple rows share the earliest date in a country.
await table.indexValues("homePrice", "homePriceIndexed", {
  column: "date",
  at: "min",
}, { by: "country" }).log();
```

##### linearRegressions()

> **linearRegressions**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:7089](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7089)

Performs linear regression analysis. The results include the slope, the y-intercept, and the R-squared value.
If no `x` and `y` columns are specified, the method computes linear regression analysis for all numeric column permutations.
Reversing `x` and `y` changes which variable the regression predicts.
Grouping columns must be distinct from one another and from `x`, `y`,
`slope`, `yIntercept` and `r2`.

###### Parameters

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to group by. Linear regressions are calculated independently within each group.

###### decimals?

`number`

The number of decimal places to round the regression values (slope, intercept, r-squared). Defaults to `undefined` (no rounding).

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### x?

`string`

The name of the column for the independent variable (x-values). If omitted, linear regressions will be computed for all numeric columns as x.

###### y?

`string`

The name of the column for the dependent variable (y-values). It can be provided only when `options.x` is also set. If both are omitted, linear regressions will be computed for all numeric column permutations.

###### Returns

`this`

A table instance containing the linear regression results (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Compute all linear regressions between all numeric columns, overwriting the current table
await table.linearRegressions().log();
```

```ts
// Compute linear regressions with 'column1' as the independent variable and all other numeric columns as dependent variables
await table.linearRegressions({ x: "column1" }).log();
```

```ts
// Compute the linear regression of 'sales' (y) over 'advertising' (x)
await table.linearRegressions({ x: "advertising", y: "sales" }).log();
```

```ts
// Compute linear regressions by 'region' and store results in a new table
const regressionTable = await table.linearRegressions({ by: "region", outputTable: true }).log();
```

```ts
// Compute linear regressions, rounded to 3 decimal places
await table.linearRegressions({ decimals: 3 }).log();
```

##### normalize()

> **normalize**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7208](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7208)

Normalizes the values in a column using min-max normalization.

###### Parameters

###### column

`string`

The name of the column in which values will be normalized.

###### newColumn

`string`

The name of the new column where normalized values will be stored.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Normalization is performed independently within each group.

###### decimals?

`number`

The number of decimal places to round the normalized values. Defaults to `undefined` (no rounding).

###### range?

\[`number`, `number`\]

The inclusive range to scale normalized values to, as `[minimum, maximum]`. Both values must be finite and the minimum must be less than the maximum. Defaults to `[0, 1]`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Normalize the values in 'column1' and store them in a new 'normalizedColumn1' column
await table.normalize("column1", "normalizedColumn1").log();
```

```ts
// Normalize 'value' by 'group'
await table.normalize("value", "normalizedValue", { by: "group" }).log();
```

```ts
// Normalize 'data' values, rounded to 2 decimal places
await table.normalize("data", "normalizedData", { decimals: 2 }).log();
```

```ts
// Normalize 'score' values to a range from 0 to 10
await table.normalize("score", "scaledScore", { range: [0, 10] }).log();
```

##### outliersIQR()

> **outliersIQR**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7122](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7122)

Identifies outliers in a specified column using the Interquartile Range (IQR) method.

###### Parameters

###### column

`string`

The name of the column in which outliers will be identified.

###### newColumn

`string`

An unused name for the boolean result (`TRUE` for an outlier).

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Outliers are detected independently within each group.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Look for outliers in the 'age' column and store results in a new 'isOutlier' column
await table.outliersIQR("age", "isOutlier").log();
```

```ts
// Look for outliers in 'salary' by 'gender'
await table.outliersIQR("salary", "salaryOutlier", { by: "gender" }).log();
```

##### percentChange()

> **percentChange**(`column`, `reference`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6587](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6587)

Adds a column with the relative change from a reference value for each row.
The result is `(value - reference) / reference * base`, calculated in double
precision. A null input value, a null reference, or a zero reference gives
a null result.

A reference can be another numeric column on the same row or a statistic
computed from `column` over the whole table or within groups. The statistic
ignores null values.

###### Parameters

###### column

`string`

The numeric column containing the values to compare.

###### reference

`string` \| \{ `by?`: `string` \| `string`[]; `stat`: `"min"` \| `"max"` \| `"mean"` \| `"median"`; \}

A numeric column name or an object describing the reference statistic.

`string`

***

###### Type Literal

\{ `by?`: `string` \| `string`[]; `stat`: `"min"` \| `"max"` \| `"mean"` \| `"median"`; \}

A numeric column name or an object describing the reference statistic.

###### by?

`string` \| `string`[]

A column name or array of column names to group by. Defaults to the whole table.

###### stat

`"min"` \| `"max"` \| `"mean"` \| `"median"`

The statistic to compute from `column`, one of `"mean"`, `"median"`, `"min"`, or `"max"`.

###### newColumn

`string`

The name of the new column where the results will be stored.

###### options?

Optional settings for scaling and rounding the results.

###### base?

`number`

A finite positive multiplier. Defaults to `1` for fractional change. Use `100` for percent units.

###### decimals?

`number`

A nonnegative integer giving the number of decimal places to round to after scaling. Defaults to no rounding.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Each row contains an employee's salary for this year and last year.
// Calculate the year-over-year percent change in salary for each employee.
await table.percentChange(
  "salary",
  "previousYearSalary",
  "salaryPercentChange",
  { base: 100 },
).log();
```

```ts
// Show the percent change from each department's mean salary, rounded to one decimal.
await table.percentChange(
  "salary",
  { stat: "mean", by: "department" },
  "changeFromDepartmentMean",
  { base: 100, decimals: 1 },
).log();
```

```ts
// Compare each salary with the median for its department and country.
// A result of 0.25 means the salary is 25% above that median.
await table.percentChange(
  "salary",
  { stat: "median", by: ["department", "country"] },
  "changeFromDepartmentCountryMedian",
).log();
```

##### quantiles()

> **quantiles**(`column`, `count`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6247](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6247)

Assigns quantiles to rows in a new column based on specified column values.

###### Parameters

###### column

`string`

The column containing values from which quantiles will be assigned.

###### count

`number`

The number of quantiles to divide the data into (e.g., `4` for quartiles, `10` for deciles).

###### newColumn

`string`

The name of the new column where the assigned quantiles will be stored.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Quantiles are assigned independently within each group.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Assigns a quantile from 1 to 10 for each row in a new 'quantiles' column, based on 'column1' values.
await table.quantiles("column1", 10, "quantiles").log();
```

```ts
// Assign quantiles by 'column2', based on 'column1' values.
await table.quantiles("column1", 10, "quantiles", { by: "column2" }).log();
```

```ts
// Assigns quartiles (4 quantiles) to 'sales' data, storing results in 'salesQuartile'
await table.quantiles("sales", 4, "salesQuartile").log();
```

##### ranks()

> **ranks**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6206](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6206)

Assigns ranks to rows in a new column based on the values of a specified column.

###### Parameters

###### column

`string`

The column containing the values to be used for ranking.

###### newColumn

`string`

The name of the new column where the ranks will be stored.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to rank by. Ranks are assigned independently within each group.

###### dense?

`boolean`

A boolean indicating whether to use dense ranking (no gaps). If `true`, ranks will be consecutive integers (e.g., 1, 2, 2, 3). If `false` (default), ranks might have gaps (e.g., 1, 2, 2, 4).

###### order?

`"asc"` \| `"desc"`

The order of values for ranking: `"asc"` for ascending (default) or `"desc"` for descending.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute ranks in a new 'rank' column based on 'score' values (ascending)
await table.ranks("score", "rank").log();
```

```ts
// Compute ranks in a new 'descRank' column based on 'score' values (descending)
await table.ranks("score", "descRank", { order: "desc" }).log();
```

```ts
// Compute ranks by 'department', based on 'salary' values, without gaps
await table.ranks("salary", "salaryRank", { by: "department", dense: true }).log();
```

```ts
// Compute ranks by both 'department' and 'city'
await table.ranks("sales", "salesRank", { by: ["department", "city"] }).log();
```

##### rolling()

> **rolling**(`column`, `newColumn`, `stat`, `preceding`, `following`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6974](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6974)

Computes rolling aggregations (e.g., rolling average, min, max) over a specified column.
For rows without enough preceding or following rows to form a complete window, `NULL` will be returned.
For this method to work properly, ensure your data is sorted by the relevant column(s) first.
Windows count rows, not calendar days.
For daily windows, first prepare one row per consecutive date within each group.
A window containing `NULL` values returns `NULL`.

###### Parameters

###### column

`string`

The name of the column storing the values to be aggregated.

###### newColumn

`string`

The name of the new column in which the computed rolling values will be stored.

###### stat

`"min"` \| `"max"` \| `"mean"` \| `"median"` \| `"sum"`

The aggregation function to apply: `"min"`, `"max"`, `"mean"`, `"median"`, or `"sum"`.

###### preceding

`number`

The number of preceding rows to include in the rolling window.

###### following

`number`

The number of following rows to include in the rolling window.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Rolling statistics are computed independently within each group.

###### decimals?

`number`

The number of decimal places to round the aggregated values. Defaults to `undefined` (no rounding).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute a 7-row rolling average of 'sales' with 3 preceding and 3 following rows
// (total window size of 7: 3 preceding + current + 3 following)
await table.rolling("sales", "rollingAvgSales", "mean", 3, 3).log();
```

```ts
// Compute a rolling sum of 'transactions' by 'customer_id'
await table.rolling("transactions", "rollingSumTransactions", "sum", 5, 0, { by: "customer_id" }).log();
```

```ts
// Compute a rolling maximum of 'temperature' rounded to 1 decimal place
await table.rolling("temperature", "rollingMaxTemp", "max", 2, 2, { decimals: 1 }).log();
```

##### rowProportions()

> **rowProportions**(`columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6357](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6357)

Computes proportions horizontally across specified columns for each row.

For example, given a table showing counts of men, women, and non-binary individuals per year:

| Year | Men | Women | NonBinary |
| :--- | :-- | :---- | :-------- |
| 2021 | 564 | 685   | 145       |
| 2022 | 354 | 278   | 56        |
| 2023 | 856 | 321   | 221       |

This method computes the proportion of men, women, and non-binary individuals on each row, adding new columns for these proportions.

###### Parameters

###### columns

`string`[]

An array of column names for which proportions will be computed on each row.

###### options?

An optional object with configuration options:

###### base?

`number`

A finite positive value that the proportions in each row sum to before rounding. Defaults to `1`.

###### decimals?

`number`

The number of decimal places to round the computed proportions. Defaults to `undefined` (no rounding).

###### suffix?

`string`

A string suffix to append to the names of the new columns storing the computed proportions. Defaults to `"Perc"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute horizontal proportions for 'Men', 'Women', and 'NonBinary' columns, rounded to 2 decimal places
await table.rowProportions(["Men", "Women", "NonBinary"], { decimals: 2 }).log();
```

The table will then look like this:

| Year | Men | Women | NonBinary | MenPerc | WomenPerc | NonBinaryPerc |
| :--- | :-- | :---- | :-------- | :------ | :-------- | :------------ |
| 2021 | 564 | 685   | 145       | 0.4     | 0.49      | 0.10          |
| 2022 | 354 | 278   | 56        | 0.51    | 0.4       | 0.08          |
| 2023 | 856 | 321   | 221       | 0.61    | 0.23      | 0.16          |

By default, the new columns will be named with a suffix of `"Perc"`. You can customize this suffix using the `suffix` option.

```ts
// Compute horizontal proportions with a custom suffix "Prop"
await table.rowProportions(["Men", "Women", "NonBinary"], { suffix: "Prop", decimals: 2 }).log();
```

The table will then look like this:

| Year | Men | Women | NonBinary | MenProp | WomenProp | NonBinaryProp |
| :--- | :-- | :---- | :-------- | :------ | :-------- | :------------ |
| 2021 | 564 | 685   | 145       | 0.4     | 0.49      | 0.10          |
| 2022 | 354 | 278   | 56        | 0.51    | 0.4       | 0.08          |
| 2023 | 856 | 321   | 221       | 0.61    | 0.23      | 0.16          |

```ts
// Compute percentages that sum to 100 on each row before rounding
await table.rowProportions(["Men", "Women", "NonBinary"], { base: 100, decimals: 1 }).log();
```

##### rowRanks()

> **rowRanks**(`columns`, `options`): `this`

Defined in: [src/class/SimpleTable.ts:6403](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6403)

Selects a ranked numeric value within each row and adds its source column
name, its value, or both as new columns.

Values are ranked from highest to lowest by default. Null values are
ignored. By default, a tie at the requested rank throws an error. Set
`options.ties` to `"first"` to select the first tied column in the supplied
order, or to `"all"` to produce one row for each tied column. The `"all"`
option can therefore increase the table's row count. If null values leave
a row without the requested rank, the new columns contain null.

###### Parameters

###### columns

`string`[]

The numeric columns to rank within each row.

###### options

(\{ `nameColumn`: `string`; `valueColumn?`: `string`; \} \| \{ `nameColumn?`: `string`; `valueColumn`: `string`; \}) & `object`

The output columns and ranking configuration. At least one of `nameColumn` or `valueColumn` is required.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add the name and value of the highest-scoring party on each row.
await table.rowRanks(["CAQ", "PLQ", "PQ"], {
  nameColumn: "winner",
  valueColumn: "winningVotes",
}).log();
```

```ts
// Add only the second-lowest value on each row.
await table.rowRanks(["CAQ", "PLQ", "PQ"], {
  valueColumn: "secondLowestVotes",
  rank: 2,
  order: "asc",
}).log();
```

##### similarityMahalanobis()

> **similarityMahalanobis**(`columns`, `referencePoint`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5809](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5809)

Measures numeric profile similarity using each row's Mahalanobis distance
from a supplied reference point and stores it in a new DOUBLE column.
Smaller distances indicate more similar profiles. Optionally adds a
dataset-relative similarity score, where larger values mean more similar.
Sample covariance (`n - 1`) is estimated from the dataset, independently
of the reference point.

Accounts for differences in feature scales and correlations between features,
making it useful for comparing profiles with measurements in different units.

Pass one numeric LIST or ARRAY column, or an array of numeric scalar columns.
Reference arrays follow the same dimension order. For scalar columns, a
reference object supplies its own finite numeric values by column name; extra
fields are ignored. Reference values are captured when this method is called.
Inputs are converted privately to DOUBLE, which can lose precision for large
integers and exact
decimals; source columns and types remain unchanged.

Requires more rows than dimensions and finite, non-null, consistent features
with invertible, numerically stable covariance. Invalid inputs leave the
source unchanged.

###### Parameters

###### columns

`string` \| `string`[]

A numeric vector column, or numeric scalar columns in feature order.

###### referencePoint

`number`[] \| \{\[`key`: `string`\]: `unknown`; \}

An array of finite numbers in feature order, or an object with an own finite numeric value for each scalar feature column; may be outside the dataset.

###### newColumn

`string`

The name of the new DOUBLE distance column.

###### options?

Optional output settings.

###### similarityColumn?

`string` \| `boolean`

A custom name, or true for a new DOUBLE column named "similarity"; false or omitted adds no score. The dataset-relative
score is `1 - distance / maxDistance`. Exact matches score 1 and the farthest
rows score 0; if all distances are zero, every score is 1.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Measure distance from a reference height and weight.
await table
  .similarityMahalanobis(["height", "weight"], [175, 70], "distance")
  .log();
```

```ts
// Compare feature vectors and add a dataset-relative similarity score.
await table
  .similarityMahalanobis("features", [175, 70], "distance", {
    similarityColumn: "similarity",
  })
  .log();
```

```ts
// Compare profiles directly with a row and use the default score column.
const reference = await table.getRow("name === 'Alex'");
await table
  .similarityMahalanobis(["height", "weight"], reference, "distance", {
    similarityColumn: true,
  })
  .log();
```

##### summarize()

> **summarize**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:6722](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6722)

Creates a summary table from selected columns, optionally grouped by other columns.
This method allows you to aggregate data, calculate statistics (e.g., count,
mean, sum), and group results by categorical columns.

Use `columns: "all"` to summarize every column except the columns in `by`.

Statistic names must be unique and distinct from the grouping columns
and the `column` label added when summarizing multiple columns. Use an
object in `stats` to choose different names.
With `keepRows: true`, every original row is retained and the statistics
are added as new columns, so their names must be absent from the input.

###### Parameters

###### options?

An object with configuration options for summarization:

###### by?

`string` \| `string`[]

The column name or an array of column names to group by.

###### columns?

`string` \| `string`[]

A column name, an array of column names, or `"all"` to select all columns. Use `["all"]` to select a column named `all`. If omitted, only the row count is returned by default.

###### datesToMs?

`boolean`

If `true`, convert timestamps, dates, and times to milliseconds before computing statistics. Use this to get numeric statistics for dates and times.

###### decimals?

`number`

The number of decimal places to round the summarized columns. Defaults to `undefined` (no rounding).

###### keepRows?

`boolean`

If `true`, keeps every original row and adds the statistics as columns. Supports at most one summarized column. Defaults to `false`.

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### stats?

`"min"` \| `"max"` \| `"count"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"` \| (`"min"` \| `"max"` \| `"count"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"`)[] \| \{\[`key`: `string`\]: `"min"` \| `"max"` \| `"count"` \| `"countDistinct"` \| `"countNull"` \| `"mean"` \| `"median"` \| `"sum"` \| `"skew"` \| `"stdDev"` \| `"variance"`; \}

The statistics to compute. Can be a single statistic (e.g., `"mean"`), an array (e.g., `["min", "max"]`), or an object mapping output column names to statistics (e.g., `{ avgSalary: "mean" }`). Supported statistics are `"count"`, `"countDistinct"`, `"countNull"`, `"min"`, `"max"`, `"mean"`, `"median"`, `"sum"`, `"skew"`, `"stdDev"`, and `"variance"`.

###### Returns

`this`

A table instance containing the summarized data, or the original rows plus statistics when `keepRows` is `true`, so methods can be chained. When summarizing more than one column, a `column` column identifies which input column each row summarizes.

###### Examples

```ts
// Summarize all columns with all available statistics, overwriting the current table
await table.summarize({ columns: "all" }).log();
```

```ts
// Summarize all columns and store the results in a new table with a generated name
const summaryTable = await table.summarize({ columns: "all", outputTable: true }).log();
```

```ts
// Summarize all columns and store the results in a new table named 'mySummary'
const mySummaryTable = await table.summarize({ columns: "all", outputTable: "mySummary" }).log();
```

```ts
// Summarize a single column ('sales') with all available statistics
await table.summarize({ columns: "sales" }).log();
```

```ts
// Summarize multiple columns ('sales' and 'profit') with all available statistics
await table.summarize({ columns: ["sales", "profit"] }).log();
```

```ts
// Summarize 'sales' by 'region' (single category)
await table.summarize({ columns: "sales", by: "region" }).log();
```

```ts
// Summarize 'sales' by 'region' and 'product_type'
await table.summarize({ columns: "sales", by: ["region", "product_type"] }).log();
```

```ts
// Summarize 'sales' by 'region' with a specific statistic (mean)
await table.summarize({ columns: "sales", by: "region", stats: "mean" }).log();
```

```ts
// Summarize 'sales' by 'region' with specific statistics (mean and sum)
await table.summarize({ columns: "sales", by: "region", stats: ["mean", "sum"] }).log();
```

```ts
// Summarize 'sales' by 'region' with custom named statistics
await table.summarize({ columns: "sales", by: "region", stats: { averageSales: "mean", totalSales: "sum" } }).log();
```

```ts
// Summarize 'price' and 'cost', rounding aggregated columns to 2 decimal places
await table.summarize({ columns: ["price", "cost"], decimals: 2 }).log();
```

```ts
// Summarize 'timestamp_column' by converting to milliseconds first
await table.summarize({ columns: "timestamp_column", datesToMs: true, stats: "mean" }).log();
```

```ts
// Add department statistics to every original row
await table.summarize({
  columns: "salary",
  by: "department",
  stats: { departmentMean: "mean", departmentTotal: "sum" },
  keepRows: true,
}).log();
```

```ts
// Store the original rows with their group counts in a new table
const enriched = await table.summarize({
  by: "department",
  stats: { departmentCount: "count" },
  keepRows: true,
  outputTable: true,
}).log();
```

##### zScore()

> **zScore**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7161](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7161)

Computes the Z-score for values in a specified column.

###### Parameters

###### column

`string`

The name of the column for which Z-scores will be calculated.

###### newColumn

`string`

The name of the new column where the computed Z-scores will be stored.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to partition by. Z-scores are calculated independently within each group.

###### decimals?

`number`

The number of decimal places to round the Z-score values. Defaults to `undefined` (no rounding).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Calculate the Z-score for 'age' values and store results in a new 'ageZScore' column
await table.zScore("age", "ageZScore").log();
```

```ts
// Calculate Z-scores for 'salary' by 'department'
await table.zScore("salary", "salaryZScore", { by: "department" }).log();
```

```ts
// Calculate Z-scores for 'score', rounded to 2 decimal places
await table.zScore("score", "scoreZScore", { decimals: 2 }).log();
```

#### Caching

##### cache()

> **cache**(`compute`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9608](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9608)

Caches the results of computations in `./.sda-cache`.
You should add `./.sda-cache` to your `.gitignore` file.

Callback code and function/class inputs ignore comments, indentation, and
line wrapping where safe.

`cache()` automatically tracks whether earlier SDA operations changed the
table. It also tracks existing tables read through `SimpleTable` methods,
including those opened with `getTable()` inside `compute`. A change to any
tracked table invalidates the cached step. Tables created inside `compute`
are part of the computation itself and are not dependencies.

Inside `compute`, you may modify the table being cached and create or
modify temporary tables, provided you remove them before the callback
finishes. Other tables that already existed may be read but not modified,
renamed, or removed. `customQuery()` bypasses enforcement of these rules.

`SimpleDB.customQuery()` bypasses this tracking. Reading or changing a
table with `customQuery()` can therefore return stale cached data. Include
a value that identifies the custom query's dependencies in `options.inputs`
(such as a table content hash), or use tracked `SimpleTable` methods.

Cache entries are stored as DuckDB database files. Full-text search (FTS)
indexes are persisted in the cache file and restored directly on a cache
hit. Vector similarity search (VSS/HNSW) indexes are not persisted in the
cache file; their definitions are stored as metadata and used to rebuild
the indexes on every cache hit. If loading the entry or restoring its
indexes fails, the computation runs again and replaces the cache entry.

###### Parameters

###### compute

(`table`) => `void` \| `Promise`\<`void`\>

A function wrapping the computations to be cached. It receives the table on which `cache()` was called. This function will be executed on the first run or if the cached data is invalid/expired.

###### options?

An optional object with configuration options:

###### inputs?

readonly `unknown`[]

An ordered array of additional values captured by `compute` that affect its result. Each position is compared structurally across runs, so adding, removing, moving, or changing an input invalidates the cache. Functions and class constructors are compared by source. `SimpleTable` dependencies read by `compute` are tracked automatically, and the table being cached is already tracked, so neither needs to be included here.

###### ttl?

`number`

Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the entry reaches that age. The cache is also invalidated when the `compute` function, the table, or an input changes.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Examples

```ts
// Computations are re-run if the callback changes or earlier operations modify the table
const sdb = new SimpleDB();
const items = await sdb.newTable("items").cache((table) => {
  table
    .loadData("items.csv")
    .summarize({
      columns: "price",
      by: "department",
      stats: ["min", "max", "mean"],
    });
});
await items.log();

// It's important to call close() on the SimpleDB instance to clean up the cache.
// This prevents the cache from growing indefinitely.
await sdb.close();
```

```ts
// Cache with a Time-To-Live (TTL) of 60 seconds
// The computations will be re-run if the cached data is older than 1 minute, the callback changes, or the table changes.
const sdb = new SimpleDB();
const table = await sdb.newTable().cache((table) => {
  table
    .loadData("items.csv")
    .summarize({
      columns: "price",
      by: "department",
      stats: ["min", "max", "mean"],
    });
}, { ttl: 60 });
await table.log();

await sdb.close();
```

```ts
// Enable verbose logging for cache operations via SimpleDB instance
const sdb = new SimpleDB({ cacheVerbose: true });
const table = await sdb.newTable().cache((table) => {
  table
    .loadData("items.csv")
    .summarize({
      columns: "price",
      by: "department",
      stats: ["min", "max", "mean"],
    });
});
await table.log();

await sdb.close();
```

```ts
// Read-only table dependencies are tracked automatically. Other captured values go in inputs.
const year = 2026;
const summary = await sdb.newTable("summary").cache(async (table) => {
  table.loadArray(
    await fires.getData({ conditions: `year = ${year}` }),
  );
}, { inputs: [year] });
await summary.log();
```

#### Column Operations

##### addColumn()

> **addColumn**(`newColumn`, `type`, `definition`): `this`

Defined in: [src/class/SimpleTable.ts:2828](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2828)

Adds a column by evaluating `definition` for each row and casting the result to `type`.

Pass `definition` as a JavaScript string containing a SQL expression.

- To add a string, wrap the value in SQL single quotes, as in
  `"'pending'"`. Double any apostrophe inside the value, as in `"'O''Brien'"`.
- To add a number, put the number directly inside the JavaScript string,
  as in `"12.5"`.
- To add a boolean, use `"TRUE"` or `"FALSE"`.
- To add a value calculated from other columns, refer to those columns by
  name, as in `"price * quantity"`.
- To add a value from a `STRUCT` column, join the field names with dots,
  as in `"customer.address.city"`.
- To add a value from a `JSON` column, use `json_extract_string()` for text,
  as in `"json_extract_string(customer, '$.address.city')"`. Use
  `json_extract()` with `"JSON"` as the new column type to put a nested
  array or object in its own column.

With the default `SimpleDB.expressionSyntax: "js"`, expressions support
JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set
`expressionSyntax: "sql"` to pass the expression directly to DuckDB.

To get one row per array element or JSON object property, see
[unnest()](#unnest).

Use `await table.getTypes()` to retrieve the column types or
`await table.log({ types: true })` to display them alongside the data.

###### Parameters

###### newColumn

`string`

An unused name for the new column.

###### type

`"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| `"date"` \| `"json"` \| `"integer"` \| `` `float[${number}]` `` \| `` `FLOAT[${number}]` `` \| `` `geometry('${string}')` `` \| `` `GEOMETRY('${string}')` `` \| `"float"` \| `"time"` \| `"datetime"` \| `"datetimeTz"` \| `"double"` \| `"varchar"` \| `"timestamp"` \| `"timestamp with time zone"` \| `"JSON"`

The data type for the new column. Can be a JavaScript type (e.g., `"number"`, `"string"`) or a SQL type (e.g., `"integer"`, `"varchar"`, `"JSON"`, `"FLOAT[3]"`, `"GEOMETRY('EPSG:4326')"`).

###### definition

`string`

The SQL expression to evaluate for each row, supplied as a JavaScript string.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add the same text, number, and boolean to every row.
await table
  .loadArray([{ id: 1 }, { id: 2 }])
  .addColumn("name", "string", "'O''Brien'")
  .addColumn("price", "number", "12.5")
  .addColumn("active", "boolean", "TRUE")
  .log();
```

```ts
// Add a new column 'total' as a float, calculated from 'column1' and 'column2'
await table.addColumn("total", "float", "column1 + column2").log();
```

```ts
// Add a new geometry column 'centroid' using the centroid of an existing 'country' geometry column
await table.addColumn("centroid", "geometry('EPSG:4326')", `ST_Centroid("country")`).log();
```

```ts
// orders.json contains [{"customer":{"address":{"city":"Montréal"}}}].
// The new city column contains Montréal.
await table
  .loadData("orders.json")
  .addColumn("city", "string", "customer.address.city")
  .log();
```

```ts
// Read the city name from a JSON column into a text column.
// The new city column contains Montréal.
await table
  .loadArray([{ customer: { address: { city: "Montréal" } } }], {
    columnTypes: { customer: "JSON" },
  })
  .addColumn("city", "string", "json_extract_string(customer, '$.address.city')")
  .log();
```

```ts
// Read the tags array from a JSON column into a new JSON column.
// The new tags column contains ["member","newsletter"].
await table
  .loadArray([{ customer: { tags: ["member", "newsletter"] } }], {
    columnTypes: { customer: "JSON" },
  })
  .addColumn("tags", "JSON", "json_extract(customer, '$.tags')")
  .log();
```

```ts
// Create JSON and fixed-size vector columns with DuckDB expressions.
await table.loadArray([{ count: 3 }])
  .addColumn("details", "JSON", "json_object('count', count)")
  .addColumn("embedding", "FLOAT[3]", "[0.25, 0.5, 0.75]")
  .log();
```

##### addId()

> **addId**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2888](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2888)

Adds a unique, non-null ID for each row in the current table. IDs start at
`0` and identify rows within this table, including rows with identical
contents. Without a prefix, the new column contains numbers. When
a prefix is supplied, the new column contains strings with the
exact prefix followed by the row number. An empty prefix therefore creates
the strings `"0"`, `"1"`, and so on.

IDs are not globally unique: separate tables can generate the same IDs.

###### Parameters

###### newColumn

`string`

The name of the new ID column.

###### options?

An optional object with configuration options.

###### prefix?

`string`

Text to place before each row number. Supplying this option, including an empty string, creates string IDs.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add numeric IDs: 0, 1, 2, ...
await table
  .addId("edgeId")
  .log();
```

```ts
// Add string IDs: "flight-0", "flight-1", "flight-2", ...
await flights
  .addId("edgeId", { prefix: "flight-" })
  .log();
```

##### addRowNumber()

> **addRowNumber**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:4994](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L4994)

Adds a new column to the table containing the row number, starting at 0 (like an index).

###### Parameters

###### newColumn

`string`

An unused name for the row number column.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

A column name or an array of column names to partition by. The row number restarts at 0 within each group.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a new column named 'rowNumber' with the row number for each row
await table.addRowNumber("rowNumber").log();
```

```ts
// Add a new column named 'rowNumber' with the row number for each 'category'
await table.addRowNumber("rowNumber", { by: "category" }).log();
```

##### cleanColumnNames()

> **cleanColumnNames**(): `this`

Defined in: [src/class/SimpleTable.ts:2443](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2443)

Cleans column names by removing non-alphanumeric characters and formatting them to camel case.
If two names would coincide, rename one with `renameColumns()` before cleaning.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Clean all column names in the table
// e.g., "First Name" becomes "firstName", "Product ID" becomes "productId"
await table.cleanColumnNames().log();
```

##### cloneColumn()

> **cloneColumn**(`column`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:1692](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1692)

Clones an existing column in this table, creating a new column with identical values.

###### Parameters

###### column

`string`

The name of the original column to clone.

###### newColumn

`string`

The name of the new column to be created.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Clone 'firstName' column as 'contactName'
await table.cloneColumn("firstName", "contactName").log();
```

##### cloneColumnWithOffset()

> **cloneColumnWithOffset**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1740](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1740)

Clones a column in the table and offsets its values by a specified number of rows.
The new column contains `NULL` where the offset points outside the table or group.

**Important:** The offset is applied based on the current row order in the table. For meaningful results, ensure your data is sorted appropriately (e.g., by date/time for time-series analysis) before calling this method.

###### Parameters

###### column

`string`

The name of the original column.

###### newColumn

`string`

The name of the new column to be created with offset values.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

A column name or an array of column names to partition by. The offset is applied independently within each group.

###### offset?

`number`

The distance from the current row to the source row. Positive values read from following rows, negative values read from preceding rows, and `0` reads from the current row. Defaults to `1`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// The default offset of 1 copies the value from the following row (N + 1).
await table.cloneColumnWithOffset("value", "next_value").log();
```

```ts
// Copy the sales value from two rows earlier.
await table.cloneColumnWithOffset("sales", "sales_2_rows_ago", { offset: -2 }).log();
```

```ts
// Copy the temperature from the preceding row within each city.
await table.cloneColumnWithOffset("temperature", "prev_temp_by_city", {
  offset: -1,
  by: "city",
}).log();
```

```ts
// Copy the stock price from the preceding row within each stock symbol and exchange group.
await table.cloneColumnWithOffset("stock_price", "prev_price_by_stock_and_exchange", {
  offset: -1,
  by: ["stock_symbol", "exchange"],
}).log();
```

##### extractDatePart()

> **extractDatePart**(`column`, `parts`): `this`

Defined in: [src/class/SimpleTable.ts:4943](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L4943)

Extracts one or more components from a temporal column into new columns.
Pass a single part to create a column with that part's name, or pass an
object mapping custom new-column names to parts. Existing columns are not
overwritten.

`dayOfWeek` uses Sunday as `0` through Saturday as `6`. `week` follows
ISO week numbering, and `dayOfYear` starts at `1`. DuckDB `DATE`, `TIME`,
`TIMESTAMP`, and `TIMESTAMP WITH TIME ZONE` columns are supported when the
requested component applies to that type: date parts apply to dates and
timestamps, while time parts apply to times and timestamps. `NULL` input
values produce `NULL` extracted values. Parts extracted from
`TIMESTAMP WITH TIME ZONE` values use UTC.

###### Parameters

###### column

`string`

The temporal column from which to extract components.

###### parts

`"day"` \| `"month"` \| `"year"` \| `"quarter"` \| `"week"` \| `"dayOfWeek"` \| `"dayOfYear"` \| `"hour"` \| `"minute"` \| `"second"` \| \{\[`newColumn`: `string`\]: `"day"` \| `"month"` \| `"year"` \| `"quarter"` \| `"week"` \| `"dayOfWeek"` \| `"dayOfYear"` \| `"hour"` \| `"minute"` \| `"second"`; \}

A part to extract using its name as the new column, or an object mapping each custom new-column name to the part it should contain.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a column named 'year' from the 'publishedAt' timestamp
await table.extractDatePart("publishedAt", "year").log();
```

```ts
// Extract multiple components with custom column names
await table.extractDatePart("publishedAt", {
  publicationYear: "year",
  publicationMonth: "month",
}).log();
```

##### hasColumn()

> **hasColumn**(`column`): `Promise`\<`boolean`\>

Defined in: [src/class/SimpleTable.ts:1915](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1915)

Checks if a column with the specified name exists in the table.

###### Parameters

###### column

`string`

The name of the column to check.

###### Returns

`Promise`\<`boolean`\>

A promise that resolves to `true` if the column exists, `false` otherwise.

###### Example

```ts
// Check if the table has a column named "age"
const hasAgeColumn = await table.hasColumn("age");
console.log(hasAgeColumn); // Output: true or false
```

##### removeColumns()

> **removeColumns**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:2723](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2723)

Removes one or more columns from this table.

###### Parameters

###### columns

`string` \| `string`[]

The name or an array of names of the columns to be removed.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Remove 'column1' and 'column2' from the table
await table.removeColumns(["column1", "column2"]).log();
```

```ts
// Remove a single column named 'tempColumn'
await table.removeColumns("tempColumn").log();
```

##### renameColumns()

> **renameColumns**(`names`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2425](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2425)

Renames one or more columns in the table. Each resulting name must be
unique, ignoring ASCII case. You can swap two names in the same call.

###### Parameters

###### names

\{\[`key`: `string`\]: `string`; \}

An object mapping old column names to their new column names (e.g., `{ "oldName": "newName", "anotherOld": "anotherNew" }`).

###### options?

Configuration options.

###### strict?

`boolean`

Throw when a source column is missing. Defaults to `true`. Set to `false` to ignore missing sources. Output names must still be unique.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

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

#### File Operations

##### writeData()

> **writeData**(`file`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9431](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9431)

Writes the table's data to a file in various formats (CSV, JSON, Parquet, DuckDB, SQLite).
Tables with geometry columns must use `writeGeoData()` instead.
If the specified path does not exist, it will be created.
In CSV files, `NULL` values become empty fields, while numeric zero remains numeric (e.g., `0.0`).
DuckDB files use the latest storage format supported by the bundled DuckDB version.

When a single writer overwrites an existing local CSV, the previous file
stays in place until the new export succeeds.

###### Parameters

###### file

`string`

The absolute path to the output file (e.g., `"./output.csv"`, `"./output.json"`).

###### options?

An optional object with configuration options:

###### compression?

`boolean`

A boolean indicating whether to compress the output file. If `true`, CSV and JSON files will be compressed with GZIP, while Parquet files will use ZSTD. Defaults to `false`.

###### dataAsArrays?

`boolean`

For JSON files only. If `true`, JSON files are written as a single object with arrays for each column (e.g., `{ "col1": [v1, v2], "col2": [v3, v4] }`) instead of an array of objects. This can reduce file size for web projects. You can use the `arraysToData` function from the [journalism-format library](https://nshiab.github.io/journalism-format/functions/arraysToData.html) to convert it back.

###### formatDates?

`boolean`

For CSV and JSON files only. If `true`, date and timestamp columns will be formatted as ISO 8601 strings (e.g., `"2025-01-01T01:00:00.000Z"`). Defaults to `false`.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Examples

```ts
// Write data to a CSV file
await table.writeData("./output.csv");
```

```ts
// Write data to a JSON file with GZIP compression.
// The output file will be named output.json.gz.
await table.writeData("./output.json", { compression: true });
```

```ts
// Write data to a Parquet file
await table.writeData("./output.parquet");
```

```ts
// Write data to a DuckDB database file
await table.writeData("./my_database.db");
```

```ts
// Write data to a SQLite database file
await table.writeData("./my_database.sqlite");
```

```ts
// Write JSON data with dates formatted as ISO strings
await table.writeData("./output_dates.json", { formatDates: true });
```

##### writeGeoData()

> **writeGeoData**(`file`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9489](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9489)

Writes the table's geospatial data to a file in GeoJSON, GeoParquet, or Shapefile format.
If the specified path does not exist, it will be created.

###### Parameters

###### file

`string`

The absolute path to the output file (e.g., `"./output.geojson"`, `"./output.geoparquet"`, `"./shapefile-folder/output.shp"`, `"./output.shp.zip"`). A `.shp.zip` extension writes a ZIP archive using fast DEFLATE compression. Creating the archive temporarily requires enough disk space for both the uncompressed Shapefile and the ZIP, and ZIP archives are limited to 4 GB.

###### options?

An optional object with configuration options:

###### compression?

`boolean`

For GeoParquet, if `true`, uses ZSTD compression; otherwise, uses DuckDB's default SNAPPY compression. SNAPPY prioritizes faster compression, while ZSTD typically produces smaller files but takes longer to write. Read performance depends on the data and storage because smaller files can reduce I/O. This option is not supported for GeoJSON or Shapefiles. Defaults to `false`.

###### formatDates?

`boolean`

For GeoJSON, if `true`, formats date and timestamp columns to ISO 8601 strings. Defaults to `false`.

###### metadata?

`unknown`

For GeoJSON, an object to be added as top-level metadata to the GeoJSON output.

###### precision?

`number`

For GeoJSON, the maximum number of figures after the decimal separator to write in coordinates. Defaults to `undefined` (full precision).

###### rewind?

`boolean`

For GeoJSON, if `true`, rewinds the coordinates of polygons to follow the right-hand rule (RFC 7946). Defaults to `false`.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Examples

```ts
// Write geospatial data to a GeoJSON file
await table.writeGeoData("./output.geojson");
```

```ts
// Write geospatial data to a ZSTD-compressed GeoParquet file
await table.writeGeoData("./output.geoparquet", { compression: true });
```

```ts
// Write geospatial data to a Shapefile with all relevant files  in the same folder
await table.writeGeoData("./shapefile-folder/output.shp");
```

```ts
// Write a Shapefile and its related files to output.shp.zip
await table.writeGeoData("./output.shp.zip");
```

```ts
// Write GeoJSON with specific precision and metadata
await table.writeGeoData("./output_high_precision.geojson", {
  precision: 6,
  metadata: { source: "SimpleDataAnalysis" },
});
```

#### Geospatial

##### addBoundingBox()

> **addBoundingBox**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:9232](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9232)

Adds the bounding box coordinates of geometries in a specified column as four new columns: `minLon`, `minLat`, `maxLon`, and `maxLat`.
All four names must be available. Rename or remove any existing columns with these names first.

###### Parameters

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries for which the bounding box will be computed. If omitted, the method will automatically attempt to find a geometry column.

###### decimals?

`number`

The number of decimal places to round the bounding box coordinates. Defaults to `undefined` (no rounding).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the bounding box for geometries in the default column
await table.addBoundingBox().log();
// The table now has minLon, minLat, maxLon, and maxLat columns.
```

```ts
// Compute the bounding box for geometries in 'geom' column and round coordinates to 2 decimal places
await table.addBoundingBox({ column: "geom", decimals: 2 }).log();
// The table now has minLon, minLat, maxLon, and maxLat columns with values rounded to 2 decimal places.
```

##### addGeoClosedStatus()

> **addGeoClosedStatus**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8494](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8494)

Adds a column with boolean values indicating whether geometries are closed (e.g., polygons) or open (e.g., linestrings).

###### Parameters

###### newColumn

`string`

The name of the new column where the boolean results (`TRUE` for closed, `FALSE` for open) will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Check if geometries are closed and store results in a new 'isClosed' column
await table.addGeoClosedStatus("isClosed").log();
```

```ts
// Check closed status of geometries in a specific column named 'boundaryGeom'
await table.addGeoClosedStatus("boundaryClosed", { column: "boundaryGeom" }).log();
```

##### addGeoNoise()

> **addGeoNoise**(`maxDistance`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8578](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8578)

Moves EPSG:4326 point geometries to random locations within a maximum great-circle distance of their original positions.

Points are sampled uniformly within the requested distance using the spherical direct geodesic (destination-point) formula and the same spherical Earth model as DuckDB's `ST_Distance_Sphere()`. This accounts for longitude scale changing with latitude. This method adds random jitter; it does not provide anonymization or differential privacy guarantees.

This method supports only `POINT` geometries in `EPSG:4326`. Null and empty geometries are preserved.

###### Parameters

###### maxDistance

`number`

The maximum great-circle displacement in the selected unit. Must be a finite number greater than or equal to `0` and no greater than half Earth's circumference.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the EPSG:4326 point geometry column. If omitted, the method will automatically attempt to find a geometry column.

###### onlyDuplicates?

`boolean`

If `true`, moves only points whose complete original geometry occurs more than once in the selected geometry column. Every point in a duplicated group is moved. Defaults to `false`.

###### unit?

`"m"` \| `"km"`

The unit of `maxDistance`: `"m"` for metres or `"km"` for kilometres. Defaults to `"m"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Move every point by no more than 500 metres
await table.addGeoNoise(500).log();
```

```ts
// Separate duplicated points by up to 0.1 kilometres
await table.addGeoNoise(0.1, {
  column: "geom",
  unit: "km",
  onlyDuplicates: true,
}).log();
```

##### addGeoType()

> **addGeoType**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8519](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8519)

Adds a column with the geometry type (e.g., `"POINT"`, `"LINESTRING"`, `"POLYGON"`) for each geometry.

###### Parameters

###### newColumn

`string`

The name of the new column where the geometry types will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a new column 'geometryType' with the type of each geometry
await table.addGeoType("geometryType").log();
```

```ts
// Get the geometry type for geometries in a specific column named 'featureGeom'
await table.addGeoType("featureType", { column: "featureGeom" }).log();
```

##### addGeoValidity()

> **addGeoValidity**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8420](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8420)

Adds a column with boolean values indicating the validity of geometries.

###### Parameters

###### newColumn

`string`

The name of the new column where the boolean results (`TRUE` for valid, `FALSE` for invalid) will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries to be checked. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Check if geometries are valid and store results in a new 'isValid' column
// The method will automatically detect the geometry column.
await table.addGeoValidity("isValid").log();
```

```ts
// Check validity of geometries in a specific column named 'myGeom'
await table.addGeoValidity("isValidMyGeom", { column: "myGeom" }).log();
```

##### addVertexCount()

> **addVertexCount**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8446](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8446)

Adds a column with the number of vertices (points) in each geometry.

###### Parameters

###### newColumn

`string`

The name of the new column where the vertex counts will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add a new column 'vertexCount' with the number of vertices for each geometry
// The method will automatically detect the geometry column.
await table.addVertexCount("vertexCount").log();
```

```ts
// Add vertex counts for geometries in a specific column named 'myGeom'
await table.addVertexCount("myGeomVertices", { column: "myGeom" }).log();
```

##### aggregateGeo()

> **aggregateGeo**(`method`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9271](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9271)

Aggregates geometries in a specified column based on a chosen aggregation method.
Each grouping column must be distinct from the other grouping columns and from the geometry column.

###### Parameters

###### method

`"union"` \| `"intersection"`

The aggregation method to apply: `"union"` (combines all geometries into a single multi-geometry) or `"intersection"` (computes the intersection of all geometries).

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

The column name or an array of column names to group by. Geometries are aggregated independently within each group.

###### column?

`string`

The name of the column storing the geometries to be aggregated. If omitted, the method will automatically attempt to find a geometry column.

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### Returns

`this`

A table instance containing the aggregated geometries (either the current table or a new table), so methods can be chained.

###### Examples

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

##### area()

> **area**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8675](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8675)

Computes the area of geometries in square meters (`"m2"`) or optionally square kilometers (`"km2"`).
The input geometry is assumed to be in EPSG:4326 (WGS84).

###### Parameters

###### newColumn

`string`

The name of the new column where the computed areas will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### decimals?

`number`

The number of decimal places to round the computed areas. Defaults to `undefined` (no rounding).

###### unit?

`"m2"` \| `"km2"`

The unit for the computed area: `"m2"` (square meters) or `"km2"` (square kilometers). Defaults to `"m2"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the area of geometries in square meters and store in 'area_m2'
await table.area("area_m2").log();
```

```ts
// Compute the area of geometries in square kilometers and store in 'area_km2'
await table.area("area_km2", { unit: "km2" }).log();
```

```ts
// Compute areas in square kilometers rounded to two decimal places
await table.area("area_km2", { unit: "km2", decimals: 2 }).log();
```

```ts
// Compute the area of geometries in a specific column named 'myGeom'
await table.area("myGeomArea", { column: "myGeom" }).log();
```

##### buffer()

> **buffer**(`newColumn`, `distance`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8812](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8812)

Computes a buffer (a polygon representing a specified distance around a geometry) for geometries in a specified column.
The distance is in the Spatial Reference System (SRS) unit of the input geometries.

###### Parameters

###### newColumn

`string`

An unused column name for the buffered geometries.

###### distance

`number`

The distance for the buffer. This value is in the units of the geometry's SRS.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Create a buffer of 1 unit around geometries in the default column, storing results in 'bufferedGeom'
await table.buffer("bufferedGeom", 1).log();
```

```ts
// Create a buffer of 10 units around geometries in a specific column named 'pointsGeom'
await table.buffer("pointsBuffer", 10, { column: "pointsGeom" }).log();
```

```ts
// Replace the original geometry explicitly after computing the buffer.
await table.buffer("buffered", 10, { column: "geom" })
  .removeColumns("geom")
  .renameColumns({ buffered: "geom" })
  .log();
```

##### centroid()

> **centroid**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9087](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9087)

Computes the centroid of geometries.
The values are returned in the SRS unit of the input geometries.

###### Parameters

###### newColumn

`string`

An unused column name for the computed centroid geometries.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the centroid of geometries in the default column, storing results in 'centerPoint'
await table.centroid("centerPoint").log();
```

```ts
// Compute the centroid of geometries in a specific column named 'areaGeom'
await table.centroid("areaCentroid", { column: "areaGeom" }).log();
```

##### coveredBy()

> **coveredBy**(`column`, `containerColumn`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:8995](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8995)

Returns `TRUE` if every point of a geometry in `column` is covered by a geometry in `containerColumn`, including their boundaries, and `FALSE` otherwise.

###### Parameters

###### column

`string`

The name of the column storing the geometries to be tested for containment.

###### containerColumn

`string`

The name of the column storing the geometries to be tested as containers. Both columns must have the same projection.

###### newColumn

`string`

The name of the new column where the boolean results (`TRUE` when covered, `FALSE` otherwise) will be stored.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Check if geometries in 'pointGeom' are covered by 'polygonGeom', storing results in 'isCovered'
await table.coveredBy("pointGeom", "polygonGeom", "isCovered").log();
```

##### createPoints()

> **createPoints**(`latColumn`, `lonColumn`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8389](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8389)

Creates point geometries from latitude (y) and longitude (x) columns.

###### Parameters

###### latColumn

`string`

The name of the column storing the latitude (y-coordinate) values.

###### lonColumn

`string`

The name of the column storing the longitude (x-coordinate) values.

###### newColumn

`string`

An unused column name for the point geometries.

###### options?

An optional object with configuration options:

###### projection?

`string`

The projection of the coordinates. Defaults to EPSG:4326 (WGS84), passed as `"EPSG:4326"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Create point geometries in a new 'geom' column using latitude (y) and longitude (x) columns.
// The resulting coordinates are ordered as [longitude, latitude], or [x, y].
// The projection is assumed to be EPSG:4326 (WGS84).
await table.createPoints("lat", "lon", "geom").log();
```

```ts
// Create point geometries from coordinates in a projected coordinate system
await table.createPoints("y", "x", "geom", { projection: "EPSG:3347" }).log();
```

##### difference()

> **difference**(`column1`, `column2`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:8934](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8934)

Computes the geometric difference between two geometries, returning the portion of the first geometry that does not intersect the second.

###### Parameters

###### column1

`string`

The name of the column storing the geometries from which the second geometries will be subtracted.

###### column2

`string`

The name of the column storing the geometries to subtract. Both columns must have the same projection.

###### newColumn

`string`

An unused column name for the geometric differences.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Subtract 'geomB' from 'geomA', storing the result in 'geomA_minus_geomB'
await table.difference("geomA", "geomB", "geomA_minus_geomB").log();
```

##### distance()

> **distance**(`column1`, `column2`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9171](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9171)

Computes the distance between geometries in two specified columns.
By default, the distance is calculated in the Spatial Reference System (SRS) unit of the input geometries.
You can optionally specify `"spheroid"` or `"haversine"` methods to get results in meters or kilometers.
If using `"spheroid"` or `"haversine"`, the input geometries must be in EPSG:4326 (WGS84).

###### Parameters

###### column1

`string`

The name of the first column storing geometries.

###### column2

`string`

The name of the second column storing geometries.

###### newColumn

`string`

The name of the new column where the computed distances will be stored.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the distance values. Defaults to `undefined` (no rounding).

###### method?

`"srs"` \| `"haversine"` \| `"spheroid"`

The method to use for distance calculations: `"srs"` (default, uses SRS unit), `"haversine"` (meters, requires EPSG:4326 (WGS84)), or `"spheroid"` (meters, requires EPSG:4326 (WGS84), most accurate but slowest).

###### unit?

`"m"` \| `"km"`

If `method` is `"spheroid"` or `"haversine"`, you can choose between `"m"` (meters, default) or `"km"` (kilometers).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute distance between 'geomA' and 'geomB' in SRS units, store in 'distance_srs'
await table.distance("geomA", "geomB", "distance_srs").log();
```

```ts
// Compute Haversine distance in meters between 'point1' and 'point2', store in 'distance_m'
// Input geometries must be in EPSG:4326 (WGS84).
await table.distance("point1", "point2", "distance_m", { method: "haversine" }).log();
```

```ts
// Compute Haversine distance in kilometers, rounded to 2 decimal places
// Input geometries must be in EPSG:4326 (WGS84).
await table.distance("point1", "point2", "distance_km", { method: "haversine", unit: "km", decimals: 2 }).log();
```

```ts
// Compute Spheroid distance in kilometers
// Input geometries must be in EPSG:4326 (WGS84).
await table.distance("area1", "area2", "distance_spheroid_km", { method: "spheroid", unit: "km" }).log();
```

##### extractLatLon()

> **extractLatLon**(`column`, `latColumn`, `lonColumn`): `this`

Defined in: [src/class/SimpleTable.ts:9035](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9035)

Extracts the latitude (y) and longitude (x) coordinates from point geometries.
The input geometry is assumed to be in EPSG:4326 (WGS84).
Choose two distinct names that do not already exist in the table.

###### Parameters

###### column

`string`

The name of the column storing the point geometries.

###### latColumn

`string`

The name of the new column where the extracted latitude (y-coordinate) values will be stored.

###### lonColumn

`string`

The name of the new column where the extracted longitude (x-coordinate) values will be stored.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Extract latitude (y) and longitude (x) from 'geom' into new 'lat' and 'lon' columns.
await table.extractLatLon("geom", "lat", "lon").log();
```

##### fillHoles()

> **fillHoles**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:8957](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8957)

Fills holes in polygon geometries.

###### Parameters

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Fill holes in geometries in the default geometry column
await table.fillHoles().log();
```

```ts
// Fill holes in geometries in a specific column named 'polygonGeom'
await table.fillHoles("polygonGeom").log();
```

##### fixGeo()

> **fixGeo**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:8469](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8469)

Attempts to make invalid geometries valid without removing any vertices.

###### Parameters

###### column?

`string`

The name of the column storing the geometries to be fixed. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Fix invalid geometries in the default geometry column
await table.fixGeo().log();
```

```ts
// Fix invalid geometries in a specific column named 'myGeom'
await table.fixGeo("myGeom").log();
```

##### flipCoordinates()

> **flipCoordinates**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:8543](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8543)

Flips the coordinate order of geometries in a specified column (e.g., from `[longitude (x), latitude (y)]` to `[latitude (y), longitude (x)]` or vice-versa).
**Warning:** This method should be used with caution as it directly manipulates coordinate order and can affect the accuracy of geospatial operations if not used correctly.

###### Parameters

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Flip coordinates in the default geometry column
await table.flipCoordinates().log();
```

```ts
// Flip coordinates in a specific column named 'myGeom'
await table.flipCoordinates("myGeom").log();
```

##### getBoundingBox()

> **getBoundingBox**(`column?`, `options?`): `Promise`\<\[`number`, `number`, `number`, `number`\]\>

Defined in: [src/class/SimpleTable.ts:9326](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9326)

Returns the bounding box of geometries in `[minLon, minLat, maxLon, maxLat]` order.
By default, the method will try to find the column with the geometries. The input geometry is assumed to be in EPSG:4326 (WGS84).

###### Parameters

###### column?

`string`

The name of the column storing geometries. If omitted, the method will automatically attempt to find a geometry column.

###### options?

###### decimals?

`number`

Nonnegative decimal places for the coordinates. Defaults to no rounding.

###### Returns

`Promise`\<\[`number`, `number`, `number`, `number`\]\>

A promise that resolves to an array `[minLon, minLat, maxLon, maxLat]` representing the bounding box.

###### Examples

```ts
// Get the bounding box of geometries in the default column
const bbox = await table.getBoundingBox();
console.log(bbox); // e.g., [-75.0, 45.0, -73.0, 46.0]
```

```ts
const areaBbox = await table.getBoundingBox("areaGeom", { decimals: 2 });
console.log(areaBbox);
```

##### getProjection()

> **getProjection**(`column`): `Promise`\<`string`\>

Defined in: [src/class/SimpleTable.ts:9746](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9746)

Retrieves the projection of a specified geospatial column.

###### Parameters

###### column

`string`

The name of the geospatial column for which to retrieve the projection.

###### Returns

`Promise`\<`string`\>

A promise that resolves to the projection of the specified column.

###### Example

```ts
// Get the projection of the 'geom' column
const projection = await table.getProjection("geom");
```

##### intersection()

> **intersection**(`column1`, `column2`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:8915](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8915)

Computes the intersection of two sets of geometries, creating new geometries where they overlap.

###### Parameters

###### column1

`string`

The name of the first column storing geometries.

###### column2

`string`

The name of the second column storing geometries. Both columns must have the same projection.

###### newColumn

`string`

An unused column name for the computed intersection geometries.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Compute the intersection of geometries in 'geomA' and 'geomB' columns, storing results in 'intersectGeom'
await table.intersection("geomA", "geomB", "intersectGeom").log();
```

##### intersects()

> **intersects**(`column1`, `column2`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:8976](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8976)

Returns `TRUE` if two geometries intersect (overlap in any way), and `FALSE` otherwise.

###### Parameters

###### column1

`string`

The name of the first column storing geometries.

###### column2

`string`

The name of the second column storing geometries. Both columns must have the same projection.

###### newColumn

`string`

The name of the new column where the boolean results (`TRUE` for intersection, `FALSE` otherwise) will be stored.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Check if geometries in 'geomA' and 'geomB' intersect, storing results in 'doIntersect'
await table.intersects("geomA", "geomB", "doIntersect").log();
```

##### joinGeo()

> **joinGeo**(`rightTable`, `method`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8879](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8879)

Merges the data of this table (considered the left table) with another table (the right table) based on a spatial relationship.
Note that the order of rows in the returned data is not guaranteed to be the same as in the original tables.
When both selected geometries have the same name and both are kept, the right geometry gets the capitalized right table name as a suffix. All retained names, including this generated name, must be distinct, ignoring ASCII case.

###### Parameters

###### rightTable

[`SimpleTable`](#simpletable)

The SimpleTable instance to be joined with this table.

###### method

`"intersect"` \| `"inside"` \| `"withinDistance"`

Use `"intersect"` for geometries that share a point, `"inside"` when the right geometry covers the left geometry, or `"withinDistance"` for geometries within the specified distance.

###### options?

An optional object with configuration options:

###### distance?

`number`

Required if `method` is `"withinDistance"`. The target distance for the spatial join. The unit depends on `distanceMethod`.

###### distanceMethod?

`"srs"` \| `"haversine"` \| `"spheroid"`

The method for distance calculations: `"srs"` (default, uses the SRS unit), `"haversine"` (uses meters, requires EPSG:4326 (WGS84) input), or `"spheroid"` (uses meters, requires EPSG:4326 (WGS84) input, most accurate but slowest).

###### excludeLeftGeometry?

`boolean`

Whether to exclude the selected `leftColumn` geometry from the result. Defaults to `false`.

###### excludeRightGeometry?

`boolean`

Whether to exclude the selected `rightColumn` geometry from the result. Defaults to `false`.

###### leftColumn?

`string`

The name of the column storing geometries in the left table (this table). If omitted, the method attempts to find one.

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### rightColumn?

`string`

The name of the column storing geometries in the right table. If omitted, the method attempts to find one.

###### type?

`"left"` \| `"right"` \| `"inner"` \| `"full"`

The join type (`"inner"`, `"left"`, `"right"`, or `"full"`). Defaults to `"left"`.

###### Returns

`this`

A table instance containing the spatially joined data (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Merge data based on intersecting geometries, overwriting tableA
await tableA.joinGeo(tableB, "intersect").log();
```

```ts
// Merge data where geometries in tableA are inside geometries in tableB
await tableA.joinGeo(tableB, "inside").log();
```

```ts
// Join using both geometries without copying them into the result
await tableA.joinGeo(tableB, "intersect", {
  excludeLeftGeometry: true,
  excludeRightGeometry: true,
}).log();
```

```ts
// Merge data where geometries in tableA are within 10 units (SRS) of geometries in tableB
await tableA.joinGeo(tableB, "withinDistance", { distance: 10 }).log();
```

```ts
// Join EPSG:4326 points less than 10 kilometres (10,000 metres) apart.
await tableA.joinGeo(tableB, "withinDistance", { distance: 10_000, distanceMethod: "haversine" }).log();
```

```ts
// Merge data with specific geometry columns and an inner join type, storing results in a new table
const tableC = await tableA.joinGeo(tableB, "intersect", {
  leftColumn: "geometriesA",
  rightColumn: "geometriesB",
  type: "inner",
  outputTable: true,
}).log();
```

##### length()

> **length**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8722](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8722)

Computes the length of line geometries in meters (`"m"`) or optionally kilometers (`"km"`).
The input geometry is assumed to be in EPSG:4326 (WGS84).

###### Parameters

###### newColumn

`string`

The name of the new column where the computed lengths will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### decimals?

`number`

The number of decimal places to round the computed lengths. Defaults to `undefined` (no rounding).

###### unit?

`"m"` \| `"km"`

The unit for the computed length: `"m"` (meters) or `"km"` (kilometers). Defaults to `"m"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the length of line geometries in meters and store in 'length_m'
await table.length("length_m").log();
```

```ts
// Compute the length of line geometries in kilometers and store in 'length_km'
await table.length("length_km", { unit: "km" }).log();
```

```ts
// Compute lengths in kilometers rounded to two decimal places
await table.length("length_km", { unit: "km", decimals: 2 }).log();
```

```ts
// Compute the length of geometries in a specific column named 'routeGeom'
await table.length("routeLength", { column: "routeGeom" }).log();
```

##### linesToPolygons()

> **linesToPolygons**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:9300](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9300)

Transforms closed linestring geometries into polygon geometries.

###### Parameters

###### column?

`string`

The name of the column storing the linestring geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Transform closed linestrings in the default geometry column into polygons
await table.linesToPolygons().log();
```

```ts
// Transform closed linestrings in a specific column named 'routeLines' into polygons
await table.linesToPolygons("routeLines").log();
```

##### loadGeoData()

> **loadGeoData**(`file`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:910](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L910)

Loads geospatial data from an external file or URL into the table.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

A local `.zip` or `.shp.zip` archive can be read directly.

###### Parameters

###### file

`string`

The path or URL of the external file containing the geospatial data.

###### options?

An optional object with configuration options:

###### columns?

`string`[]

The columns to load. Include the geometry column that should remain in the resulting table, usually `"geom"`. By default, all columns are loaded.

###### conditions?

`string`

A SQL `WHERE` clause expression, without the `WHERE` keyword, to filter source rows before materialization and reprojection. Can reference source columns excluded from `columns`. Geometry conditions use the source coordinate system.

###### toEPSG4326?

`boolean`

If `true`, the method will attempt to reproject the data to EPSG:4326 (WGS84).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load geospatial data from a URL
await table.loadGeoData("https://some-website.com/some-data.geojson").log();
```

```ts
// Load geospatial data from a local file
await table.loadGeoData("./some-data.geojson").log();
```

```ts
// Load only the name and geometry columns
await table
  .loadGeoData("./boundaries.geojson", {
    columns: ["name", "geom"],
  })
  .log();
```

```ts
// Load geospatial data from a shapefile (with relevant files in the same folder) and reproject to EPSG:4326 (WGS84)
await table.loadGeoData("./some-data/some-data.shp", { toEPSG4326: true }).log();
```

```ts
// Load geospatial data from a zipped shapefile and reproject to EPSG:4326 (WGS84)
await table.loadGeoData("./some-data.zip", { toEPSG4326: true }).log();
```

```ts
// Filter on a source property without retaining it in the table
await table
  .loadGeoData("./boundaries.geojson", {
    conditions: "population > 100000",
    columns: ["name", "geom"],
  })
  .log();
```

##### loadOpenStreetMap()

> **loadOpenStreetMap**(`source`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:996](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L996)

Loads OpenStreetMap data into the table from a local `.osm` or `.osm.pbf` file, a remote file URL, or an Overpass bounding-box query. Pass a path or URL string to load an existing file, or pass a bounding box with `filters` to download matching features.

DuckDB's [Osmium community extension](https://duckdb.org/community_extensions/extensions/osmium) materializes the complete result and reconstructs `geom` as EPSG:4326. By default, that canonical result is cached as GeoParquet in `.sda-cache/osm`. Distinct paths, local file fingerprints, normalized URLs, endpoints, queries, and bounding boxes retain independent entries. The cache has no expiration unless `ttl` is set and can be cleared by removing `.sda-cache/osm`. Immutable URLs can safely use the default indefinite cache; mutable URLs should set a TTL.

Bounding-box filters use the standard [Overpass QL filter syntax](https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL#Filters). Equality filters are passed as `[key, value]` tuples and serialized by the method. A raw filter fragment string can be used for advanced Overpass filters.

The default Overpass endpoint is a shared public service. Follow the [Overpass public-instance usage guidelines](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html), and configure another endpoint or run your own instance for high-volume usage.

OpenStreetMap data is licensed under the [Open Data Commons Open Database License](https://www.openstreetmap.org/copyright). Public use requires [OpenStreetMap attribution](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), and distributing OSM or derivative databases can trigger the licence's share-alike requirements.

###### Parameters

###### source

`string` \| \{ `east`: `number`; `north`: `number`; `south`: `number`; `west`: `number`; \}

The local path or remote URL of an existing `.osm` or `.osm.pbf` file, or a bounding box to query through Overpass.

`string`

***

###### Type Literal

\{ `east`: `number`; `north`: `number`; `south`: `number`; `west`: `number`; \}

The local path or remote URL of an existing `.osm` or `.osm.pbf` file, or a bounding box to query through Overpass.

###### east

`number`

The eastern longitude, between -180 and 180 and greater than `west`.

###### north

`number`

The northern latitude, between -90 and 90 and greater than `south`.

###### south

`number`

The southern latitude, between -90 and 90 and less than `north`.

###### west

`number`

The western longitude, between -180 and 180 and less than `east`.

###### options?

Loading options. When `source` is a bounding box, `options.filters` must be provided.

###### cache?

`boolean`

Whether to read and write the processed GeoParquet cache. Defaults to `true`.

###### endpoint?

`string`

The Overpass interpreter endpoint. Defaults to `https://overpass-api.de/api/interpreter`.

###### filters?

`string` \| \[`string`, `string`\] \| \[`string`, `string`\][]

For a bounding-box query, one `[key, value]` tuple or an array of tuples. Array entries are combined as a union. A raw Overpass QL filter fragment string is also accepted.

###### retries?

`number`

Additional network retries after the initial request. Defaults to `3`, for up to four attempts. Network-only; passing it for a local path throws an error.

###### retryDelay?

`number`

Base retry delay in seconds. Defaults to `5`, producing deterministic delays of 5, 10, and 20 seconds. A longer valid `Retry-After` value takes precedence. Network-only; passing it for a local path throws an error.

###### timeout?

`number`

A positive integer timeout in seconds, applied to both the Overpass query and HTTP request. If omitted, the endpoint's default query timeout applies and no HTTP request timeout is set.

###### ttl?

`number`

Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the processed entry reaches that age. Cannot be combined with `cache: false`.

###### verbose?

`boolean`

Whether to log OpenStreetMap cache, network, Osmium, cleanup, and timing lifecycle details. Defaults to `false`. `SimpleDB({ cacheVerbose: true })` also enables these messages and is not overridden by `verbose: false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load an existing local OpenStreetMap PBF file
await table.loadOpenStreetMap("./montreal.osm.pbf").log();
```

```ts
// Filter and project after the complete canonical source has loaded
await table
  .loadOpenStreetMap("./montreal.osm.pbf", { verbose: true })
  .filter("tags['amenity'] = 'school'")
  .selectColumns(["id", "tags", "geom"])
  .log();
```

```ts
// Download features matching one equality filter within a bounding box
await table
  .loadOpenStreetMap(
    { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
    { filters: ["amenity", "school"] },
  )
  .log();
```

```ts
// Download features matching either equality filter
await table.loadOpenStreetMap(
  { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
  {
    filters: [["amenity", "school"], ["amenity", "college"]],
  },
).log();
```

```ts
// Use a raw Overpass filter fragment for an advanced filter
await table.loadOpenStreetMap(
  { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
  { filters: `["amenity"~"school|college"]` },
).log();
```

##### perimeter()

> **perimeter**(`newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8769](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8769)

Computes the perimeter of polygon geometries in meters (`"m"`) or optionally kilometers (`"km"`).
The input geometry is assumed to be in EPSG:4326 (WGS84).

###### Parameters

###### newColumn

`string`

The name of the new column where the computed perimeters will be stored.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### decimals?

`number`

The number of decimal places to round the computed perimeters. Defaults to `undefined` (no rounding).

###### unit?

`"m"` \| `"km"`

The unit for the computed perimeter: `"m"` (meters) or `"km"` (kilometers). Defaults to `"m"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Compute the perimeter of polygon geometries in meters and store in 'perimeter_m'
await table.perimeter("perimeter_m").log();
```

```ts
// Compute the perimeter of polygon geometries in kilometers and store in 'perimeter_km'
await table.perimeter("perimeter_km", { unit: "km" }).log();
```

```ts
// Compute perimeters in kilometers rounded to two decimal places
await table.perimeter("perimeter_km", { unit: "km", decimals: 2 }).log();
```

```ts
// Compute the perimeter of geometries in a specific column named 'landParcelGeom'
await table.perimeter("landParcelPerimeter", { column: "landParcelGeom" }).log();
```

##### randomPoint()

> **randomPoint**(`newColumn`, `tries`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9120](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9120)

Generates a random point within the geometries of a specified column.

###### Parameters

###### newColumn

`string`

An unused column name for the random points.

###### tries

`number`

The number of points to generate within the bounding box of each geometry to find one that is within the geometry itself.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries within which the random points will be generated. If omitted, the method will automatically attempt to find a geometry column.

###### strict?

`boolean`

If `false`, the method will not throw an error if some points cannot be generated. Corresponding rows will have `NULL` in the new column. Defaults to `true`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Generate a random point for each geometry in the default column, trying 100 points
await table.randomPoint("randomPoint", 100).log();
```

```ts
// Generate a random point for each geometry in a specific column named 'areaGeom', trying 50 points
await table.randomPoint("pointInArea", 50, { column: "areaGeom" }).log();
```

```ts
// Generate a random point for each geometry, but don't throw if some points cannot be generated
await table.randomPoint("pointInArea", 1, { strict: false }).log();
```

##### reducePrecision()

> **reducePrecision**(`decimals`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8610](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8610)

Reduces the precision of geometries in a specified column to a given number of decimal places.

###### Parameters

###### decimals

`number`

The number of decimal places to keep in the coordinates of the geometries.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Reduce the precision of geometries in the default column to 3 decimal places
await table.reducePrecision(3).log();
```

```ts
// Reduce the precision of geometries in a specific column named 'myGeom' to 2 decimal places
await table.reducePrecision(2, { column: "myGeom" }).log();
```

##### reproject()

> **reproject**(`crs`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:8635](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8635)

Reprojects the geometries in a specified column to another Spatial Reference System (SRS).

###### Parameters

###### crs

`string`

The target SRS (e.g., `"EPSG:3347"`, or `"EPSG:4326"` for EPSG:4326 (WGS84)).

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Reproject geometries in the default column to EPSG:3347 (NAD83/Statistics Canada Lambert)
await table.reproject("EPSG:3347").log();
```

```ts
// Reproject geometries in a specific column named 'myGeom' to EPSG:3347
await table.reproject("EPSG:3347", { column: "myGeom" }).log();
```

##### simplify()

> **simplify**(`tolerance`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:9061](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9061)

Simplifies polygons and multipolygons while preserving their coverage and geometry types. A higher tolerance results in more significant simplification.

###### Parameters

###### tolerance

`number`

A numeric value representing the simplification tolerance. A higher value leads to greater simplification.

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.

###### simplifyBoundary?

`boolean`

If `true` (default), the boundary of the geometries will also be simplified. If `false`, only the interior of the geometries will be simplified, preserving the original boundary.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Simplify geometries in the default column with a tolerance of 0.1
await table.simplify(0.1).log();
```

```ts
// Simplify geometries in 'myGeom' column, preserving the boundary
await table.simplify(0.05, { column: "myGeom", simplifyBoundary: false }).log();
```

##### union()

> **union**(`column1`, `column2`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:9014](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9014)

Computes the union of two geometries, creating a new geometry that represents the merged area of both.

###### Parameters

###### column1

`string`

The name of the first column storing geometries.

###### column2

`string`

The name of the second column storing geometries. Both columns must have the same projection.

###### newColumn

`string`

An unused column name for the computed union geometries.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Compute the union of geometries in 'geomA' and 'geomB', storing results in 'unionGeom'
await table.union("geomA", "geomB", "unionGeom").log();
```

##### unnestGeo()

> **unnestGeo**(`column?`): `this`

Defined in: [src/class/SimpleTable.ts:9204](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9204)

Unnests geometries recursively, transforming multi-part geometries (e.g., MultiPolygon) into individual single-part geometries (e.g., Polygon).
The parts keep the original geometry column name. Each part retains the other values from its row.

###### Parameters

###### column?

`string`

The name of the column storing the geometries to be unnested. If omitted, the method will automatically attempt to find a geometry column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Unnest geometries in the default column
await table.unnestGeo().log();
```

```ts
// Unnest geometries in a specific column named 'multiGeom'
await table.unnestGeo("multiGeom").log();
```

#### Getting Data

##### getBottom()

> **getBottom**(`count`, `options?`): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:8142](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8142)

Returns the bottom `n` rows of the table, optionally filtered by SQL conditions.
By default, the last row will be returned first. To preserve the original order, use the `originalOrder` option.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### count

`number`

The number of rows to return from the bottom of the table.

###### options?

An optional object with configuration options:

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Books'"`).

###### originalOrder?

`boolean`

A boolean indicating whether the rows should be returned in their original order (`true`) or in reverse order (last row first, `false`). Defaults to `false`.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects representing the bottom `n` rows.

###### Examples

```ts
// Get the last 10 rows (last row first)
const bottom10 = await table.getBottom(10);
console.log(bottom10);
```

```ts
// Get the last 10 rows in their original order
const bottom10OriginalOrder = await table.getBottom(10, { originalOrder: true });
console.log(bottom10OriginalOrder);
```

```ts
// Get the last 5 rows where the 'category' is 'Books' (using JS syntax)
const bottom5Books = await table.getBottom(5, { conditions: `category === 'Books'` });
console.log(bottom5Books);
```

##### getCharacterCount()

> **getCharacterCount**(`column`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7607](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7607)

Returns the total number of characters in a column storing strings.
Counts are based on Unicode code points, not grapheme clusters. A user-perceived character composed of multiple code points, such as some emoji or decomposed accented letters, counts as multiple characters.

###### Parameters

###### column

`string`

The name of the string column to count characters from.

###### Returns

`Promise`\<`number`\>

A promise that resolves to the total number of characters across all rows in the specified column.

###### Example

```ts
// Get the total number of characters in the 'name' column
const totalChars = await table.getCharacterCount("name");
console.log(totalChars); // e.g., 523
```

##### getColumnCount()

> **getColumnCount**(): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7549](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7549)

Returns the number of columns in the table.

###### Returns

`Promise`\<`number`\>

A promise that resolves to a number representing the total count of columns.

###### Example

```ts
// Get the number of columns in the table
const columnCount = await table.getColumnCount();
console.log(columnCount); // e.g., 3
```

##### getColumns()

> **getColumns**(): `Promise`\<`string`[]\>

Defined in: [src/class/SimpleTable.ts:7489](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7489)

Returns a list of all column names in the table.

###### Returns

`Promise`\<`string`[]\>

A promise that resolves to an array of strings, where each string is a column name.

###### Example

```ts
// Get all column names from the table
const columns = await table.getColumns();
console.log(columns); // e.g., ["id", "name", "age"]
```

##### getData()

> **getData**(`options?`): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:8266](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8266)

Returns the data from the table as an array of objects, optionally filtered by SQL conditions.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

Top-level DuckDB `DATE` and `TIMESTAMP` columns are returned as JavaScript
`Date` objects interpreted in UTC. JavaScript `Date` supports only milliseconds.

`TIMESTAMPTZ` and `TIMESTAMPTZ_NS` values are returned as UTC strings,
preserving their microsecond and nanosecond precision. Infinite values are
returned as `"infinity"` or `"-infinity"`.

Top-level `BIGINT`, `UBIGINT`, `HUGEINT`, and `UHUGEINT` columns are
returned as JavaScript numbers. Values outside `Number.MIN_SAFE_INTEGER`
through `Number.MAX_SAFE_INTEGER` throw instead of losing precision.
Use `convert({ columnName: "string" })` before `getData()` to retrieve
their exact digits as strings.

SQL arrays and lists, including float vectors, return their actual elements
as JavaScript arrays. Null cells and null elements remain null.

Nested SQL lists and structs become JavaScript arrays and objects. Within
them, `BIGINT`, `UBIGINT`, `HUGEINT`, `UHUGEINT`, and `DECIMAL` values remain
strings to preserve precision, even for small integers.

###### Parameters

###### options?

An optional object with configuration options:

###### columns?

`string` \| `string`[]

An array of column names to include in the result. If omitted, all columns will be included.

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).

###### limit?

`number`

The maximum number of rows to return. Must be an integer greater than or equal to `0`.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects, where each object represents a row in the table.

###### Examples

```ts
// Get all data from the table
const allData = await table.getData();
console.log(allData);
```

```ts
// Get data filtered by a condition (using JS or SQL syntax)
const booksData = await table.getData({ conditions: `category === 'Book'` });
console.log(booksData);
```

```ts
// Get data filtered by a condition and specific columns
const booksData = await table.getData({ columns: ["title", "author"], conditions: `category === 'Book'` });
console.log(booksData);
```

```ts
// Return at most two rows.
const preview = await table.getData({ limit: 2 });
```

```ts
// Read nested integers without losing digits. SQL creates the nested types.
await sdb.customQuery(`CREATE TABLE nested_example AS SELECT
  [42::BIGINT, 9007199254740993::BIGINT] AS ids,
  {'count': 2::INTEGER, 'amount': 123.450::DECIMAL(6,3)} AS details`);
const nested = await sdb.getTable("nested_example");
const rows = await nested.getData();
// [{ ids: ["42", "9007199254740993"], details: { count: 2, amount: "123.450" } }]
await nested.log();
```

##### getDataAsCSV()

> **getDataAsCSV**(`options?`): `Promise`\<`string`\>

Defined in: [src/class/SimpleTable.ts:8353](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8353)

Returns the data from the table as a CSV string, optionally filtered by SQL conditions.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values are first converted as they are in `getData()`, then
serialized using UTC date and timestamp text.

###### Parameters

###### options?

An optional object with configuration options:

###### columns?

`string` \| `string`[]

An array of column names to include in the CSV. If omitted, all columns will be included.

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).

###### Returns

`Promise`\<`string`\>

A promise that resolves to a CSV-formatted string representation of the table data.

###### Examples

```ts
// Get all data from the table as CSV
const allDataCSV = await table.getDataAsCSV();
console.log(allDataCSV);
```

```ts
// Get data filtered by a condition (using JS syntax or SQL syntax) as CSV
const booksDataCSV = await table.getDataAsCSV({ conditions: `category === 'Book'` });
console.log(booksDataCSV);
```

```ts
// Get data filtered by a condition and specific columns as CSV
const booksDataCSV = await table.getDataAsCSV({ columns: ["title", "author"], conditions: `category === 'Book'` });
console.log(booksDataCSV);
```

##### getDescription()

> **getDescription**(): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:7453](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7453)

Returns descriptive statistical information about the columns, including details like data types, number of null values, and distinct values.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects, each representing descriptive statistics for a column.

###### Example

```ts
// Get and log descriptive information about the table's columns
const description = await table.getDescription();
console.table(description);
```

##### getExtent()

> **getExtent**(`column`, `options?`): `Promise`\<\[`unknown`, `unknown`\]\>

Defined in: [src/class/SimpleTable.ts:7755](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7755)

Returns the extent (minimum and maximum values) of a specific column as an array.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`

The name of the column from which to retrieve the extent.

###### options?

###### decimals?

`number`

Nonnegative decimal places for the numeric bounds. Defaults to no rounding.

###### Returns

`Promise`\<\[`unknown`, `unknown`\]\>

A promise that resolves to an array `[min, max]` containing the minimum and maximum values of the specified column.

###### Example

```ts
console.log(await table.getExtent("price", { decimals: 2 }));
```

##### getFirstRow()

> **getFirstRow**(`options?`): `Promise`\<\{\[`key`: `string`\]: `unknown`; \} \| `null`\>

Defined in: [src/class/SimpleTable.ts:8029](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8029)

Returns the first row of the table, optionally filtered by SQL conditions.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### options?

An optional object with configuration options:

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).

###### Returns

`Promise`\<\{\[`key`: `string`\]: `unknown`; \} \| `null`\>

A promise that resolves to an object representing the first row, or `null` if no rows match the conditions.

###### Examples

```ts
// Get the very first row of the table
const firstRow = await table.getFirstRow();
console.log(firstRow);
```

```ts
// Get the first row where the 'category' is 'Book'
const firstRowBooks = await table.getFirstRow({ conditions: `category === 'Book'` }); // Using JS syntax
console.log(firstRowBooks);
```

##### getGeoData()

> **getGeoData**(`options?`): `Promise`\<\{ `features`: `unknown`[]; `type`: `string`; \}\>

Defined in: [src/class/SimpleTable.ts:9365](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9365)

Returns the table's geospatial data as a GeoJSON FeatureCollection.
Each row becomes a Feature: the selected geometry column becomes its geometry,
and the remaining columns become its properties.
If the table has multiple geometry columns, you must specify which one to use.

###### Parameters

###### options?

An optional object with configuration options:

###### column?

`string`

The name of the column storing the geometries. If omitted, the table must have exactly one geometry column, which will be selected automatically.

###### rewind?

`boolean`

If `true`, rewinds the coordinates of polygons to follow the spherical winding order (important for D3.js). Defaults to `false`.

###### Returns

`Promise`\<\{ `features`: `unknown`[]; `type`: `string`; \}\>

A promise that resolves to a GeoJSON object representing the table's geospatial data.

###### Examples

```ts
// Get GeoJSON data from the default geometry column
const geojson = await table.getGeoData();
console.log(geojson);
```

```ts
// Get GeoJSON data from a specific geometry column named 'myGeometries'
const myGeomJson = await table.getGeoData({ column: "myGeometries" });
console.log(myGeomJson);
```

```ts
// Get GeoJSON data and rewind polygon coordinates for D3.js compatibility
const rewoundGeojson = await table.getGeoData({ rewind: true });
console.log(rewoundGeojson);
```

##### getHash()

> **getHash**(): `Promise`\<`string`\>

Defined in: [src/class/SimpleTable.ts:7686](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7686)

Returns a deterministic hash of the table's ordered schema and contents.
Pending operations are executed before the hash is calculated. Computing
the hash scans the complete table inside DuckDB without transferring its
rows to JavaScript.

###### Returns

`Promise`\<`string`\>

A promise that resolves to a SHA-256 hash string.

###### Example

```ts
const hash = await table.getHash();
console.log(hash); // e.g., "8f14e45fceea..."
```

##### getLastRow()

> **getLastRow**(`options?`): `Promise`\<\{\[`key`: `string`\]: `unknown`; \} \| `null`\>

Defined in: [src/class/SimpleTable.ts:8062](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8062)

Returns the last row of the table, optionally filtered by SQL conditions.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### options?

An optional object with configuration options:

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).

###### Returns

`Promise`\<\{\[`key`: `string`\]: `unknown`; \} \| `null`\>

A promise that resolves to an object representing the last row, or `null` if no rows match the conditions.

###### Examples

```ts
// Get the very last row of the table
const lastRow = await table.getLastRow();
console.log(lastRow);
```

```ts
// Get the last row where the 'category' is 'Book'
const lastRowBooks = await table.getLastRow({ conditions: `category === 'Book'` }); // Using JS syntax
console.log(lastRowBooks);
```

##### getMax()

> **getMax**(`column`, `options?`): `Promise`\<`unknown`\>

Defined in: [src/class/SimpleTable.ts:7738](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7738)

Returns the maximum value from a specific column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`

The name of the column from which to retrieve the maximum value.

###### options?

###### decimals?

`number`

Nonnegative decimal places for the numeric maximum. Defaults to no rounding.

###### Returns

`Promise`\<`unknown`\>

A promise that resolves to the maximum value of the specified column.

###### Example

```ts
console.log(await table.getMax("price", { decimals: 2 }));
```

##### getMean()

> **getMean**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7784](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7784)

Returns the mean (average) value from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the mean value.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the mean value of the specified column.

###### Examples

```ts
// Get the mean of the 'age' column
const meanAge = await table.getMean("age");
console.log(meanAge); // e.g., 35.75
```

```ts
// Get the mean of the 'salary' column, rounded to 2 decimal places
const meanSalary = await table.getMean("salary", { decimals: 2 });
console.log(meanSalary); // e.g., 55000.23
```

##### getMedian()

> **getMedian**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7815](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7815)

Returns the median value from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the median value.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the median value of the specified column.

###### Examples

```ts
// Get the median of the 'age' column
const medianAge = await table.getMedian("age");
console.log(medianAge); // e.g., 30
```

```ts
// Get the median of the 'salary' column, rounded to 2 decimal places
const medianSalary = await table.getMedian("salary", { decimals: 2 });
console.log(medianSalary); // e.g., 50000.00
```

##### getMin()

> **getMin**(`column`, `options?`): `Promise`\<`unknown`\>

Defined in: [src/class/SimpleTable.ts:7721](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7721)

Returns the minimum value from a specific column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`

The name of the column from which to retrieve the minimum value.

###### options?

###### decimals?

`number`

Nonnegative decimal places for the numeric minimum. Defaults to no rounding.

###### Returns

`Promise`\<`unknown`\>

A promise that resolves to the minimum value of the specified column.

###### Example

```ts
console.log(await table.getMin("price", { decimals: 2 }));
```

##### getName()

> **getName**(): `string`

Defined in: [src/class/SimpleTable.ts:7473](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7473)

Returns the name of the table.

###### Returns

`string`

The name of the table as a string.

###### Example

```ts
// Get the table name
const tableName = table.getName();
console.log(tableName); // e.g., "employees"
```

##### getQuantile()

> **getQuantile**(`column`, `quantile`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7966](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7966)

Returns the value of a specific quantile from the values in a given numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to calculate the quantile.

###### quantile

`number`

The quantile to calculate, expressed as a number between 0 and 1 (e.g., `0.25` for the first quartile, `0.5` for the median, `0.75` for the third quartile).

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the quantile value of the specified column.

###### Examples

```ts
// Get the first quartile (25th percentile) of 'column1'
const firstQuartile = await table.getQuantile("column1", 0.25);
console.log(firstQuartile); // e.g., 15.7
```

```ts
// Get the 90th percentile of 'score' values, rounded to 2 decimal places
const ninetiethPercentile = await table.getQuantile("score", 0.9, { decimals: 2 });
console.log(ninetiethPercentile); // e.g., 88.55
```

##### getRow()

> **getRow**(`conditions`, `options?`): `Promise`\<\{\[`key`: `string`\]: `unknown`; \}\>

Defined in: [src/class/SimpleTable.ts:8188](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8188)

Returns a single row that matches the specified conditions. Always throws if no row matches. By default, also throws if more than one row matches.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### conditions

`string`

The conditions to match, specified as a SQL `WHERE` clause.

###### options?

Optional settings:

###### strict?

`boolean`

If `false`, returns the first row when multiple rows match. A missing match always throws. Defaults to `true`.

###### Returns

`Promise`\<\{\[`key`: `string`\]: `unknown`; \}\>

A promise that resolves to an object representing the matched row.

###### Examples

```ts
// Get a row where 'name' is 'John'
const johnsRow = await table.getRow(`name = 'John'`);
console.log(johnsRow);
```

```ts
// Get a row where 'id' is 123 (using JS syntax)
const rowById = await table.getRow(`id === 123`);
console.log(rowById);
```

```ts
// Get the first matching row when multiple rows may match
const flexibleRow = await table.getRow(`status = 'pending'`, { strict: false });
console.log(flexibleRow);
```

###### Throws

If no row matches, or if `strict` is `true` and more than one row matches the conditions.

##### getRowCount()

> **getRowCount**(`options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7633](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7633)

Returns the number of rows in the table.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### options?

An optional object with configuration options:

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).

###### Returns

`Promise`\<`number`\>

A promise that resolves to a number representing the total count of rows.

###### Examples

```ts
// Get the number of rows in the table
const rowCount = await table.getRowCount();
console.log(rowCount); // e.g., 100
```

```ts
// Get the number of rows where 'category' is 'Book'
const bookCount = await table.getRowCount({ conditions: "category = 'Book'" });
console.log(bookCount);
```

##### getSchema()

> **getSchema**(): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:7433](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7433)

Returns the schema of the table, including column names and their data types.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects, where each object represents a column with its name and data type.

###### Example

```ts
// Get the schema of the table
const schema = await table.getSchema();
console.table(schema); // Log the schema in a readable table format
```

##### getSkew()

> **getSkew**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7872](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7872)

Returns the skewness of values from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the skewness.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the skewness value of the specified column.

###### Examples

```ts
// Get the skewness of the 'data' column
const dataSkew = await table.getSkew("data");
console.log(dataSkew); // e.g., 0.5
```

```ts
// Get the skewness of the 'values' column, rounded to 2 decimal places
const valuesSkew = await table.getSkew("values", { decimals: 2 });
console.log(valuesSkew); // e.g., -0.25
```

##### getStdDev()

> **getStdDev**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7903](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7903)

Returns the standard deviation of values from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the standard deviation.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the standard deviation value of the specified column.

###### Examples

```ts
// Get the standard deviation of the 'height' column
const heightStdDev = await table.getStdDev("height");
console.log(heightStdDev); // e.g., 5.2
```

```ts
// Get the standard deviation of the 'score' column, rounded to 3 decimal places
const scoreStdDev = await table.getStdDev("score", { decimals: 3 });
console.log(scoreStdDev); // e.g., 12.345
```

##### getSum()

> **getSum**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7846](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7846)

Returns the sum of values from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the sum.

###### options?

An optional object with configuration options:

###### decimals?

`number`

A nonnegative integer giving the number of decimal places to round the sum to. Defaults to no rounding.

###### Returns

`Promise`\<`number`\>

A promise that resolves to the sum of values in the specified column.

###### Examples

```ts
// Get the sum of the 'quantity' column
const totalQuantity = await table.getSum("quantity");
console.log(totalQuantity); // e.g., 1250
```

```ts
// Round the total to two decimal places.
const totalSales = await table.getSum("sales", { decimals: 2 });
console.log(totalSales);
```

##### getTop()

> **getTop**(`count`, `options?`): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:8096](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8096)

Returns the top `n` rows of the table, optionally filtered by SQL conditions.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### count

`number`

The number of rows to return from the top of the table.

###### options?

An optional object with configuration options:

###### conditions?

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Books'"`).

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects representing the top `n` rows.

###### Examples

```ts
// Get the first 10 rows of the table
const top10 = await table.getTop(10);
console.log(top10);
```

```ts
// Get the first 5 rows where the 'category' is 'Books'
const top5Books = await table.getTop(5, { conditions: `category === 'Books'` }); // Using JS syntax
console.log(top5Books);
```

##### getTypes()

> **getTypes**(): `Promise`\<\{\[`key`: `string`\]: `string`; \}\>

Defined in: [src/class/SimpleTable.ts:7666](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7666)

Returns the data types of all columns in the table.

###### Returns

`Promise`\<\{\[`key`: `string`\]: `string`; \}\>

A promise that resolves to an object where keys are column names and values are their corresponding data types (e.g., `{ "id": "BIGINT", "name": "VARCHAR" }`).

###### Example

```ts
// Get the data types of all columns
const dataTypes = await table.getTypes();
console.log(dataTypes);
```

##### getUniques()

###### Call Signature

> **getUniques**(`column`): `Promise`\<`unknown`[]\>

Defined in: [src/class/SimpleTable.ts:7999](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7999)

Returns unique values from a column, or unique combinations from an array of columns,
without modifying the table. Results are sorted in ascending order by the supplied
columns, in the order provided.
A column name returns an array of values. An array of column names returns an array
of row objects, even when the array contains only one column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`

A column name, or a non-empty array of column names whose unique combinations will be retrieved.

###### Returns

`Promise`\<`unknown`[]\>

A promise that resolves to sorted unique values for a column name, or sorted unique row objects for an array of column names.

###### Examples

```ts
// Get unique values from the 'category' column
const uniqueCategories = await table.getUniques("category");
console.log(uniqueCategories); // e.g., ["Books", "Clothing", "Electronics"]
```

```ts
// Get unique pairs of start and end years, sorted by start year then end year
const uniqueYears = await table.getUniques(["yearStart", "yearEnd"]);
console.log(uniqueYears); // e.g., [{ yearStart: 2020, yearEnd: 2021 }, { yearStart: 2020, yearEnd: 2022 }]
```

###### Call Signature

> **getUniques**(`column`): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleTable.ts:8000](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8000)

Returns unique values from a column, or unique combinations from an array of columns,
without modifying the table. Results are sorted in ascending order by the supplied
columns, in the order provided.
A column name returns an array of values. An array of column names returns an array
of row objects, even when the array contains only one column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`[]

A column name, or a non-empty array of column names whose unique combinations will be retrieved.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to sorted unique values for a column name, or sorted unique row objects for an array of column names.

###### Examples

```ts
// Get unique values from the 'category' column
const uniqueCategories = await table.getUniques("category");
console.log(uniqueCategories); // e.g., ["Books", "Clothing", "Electronics"]
```

```ts
// Get unique pairs of start and end years, sorted by start year then end year
const uniqueYears = await table.getUniques(["yearStart", "yearEnd"]);
console.log(uniqueYears); // e.g., [{ yearStart: 2020, yearEnd: 2021 }, { yearStart: 2020, yearEnd: 2022 }]
```

###### Call Signature

> **getUniques**(`column`): `Promise`\<`unknown`[]\>

Defined in: [src/class/SimpleTable.ts:8001](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8001)

Returns unique values from a column, or unique combinations from an array of columns,
without modifying the table. Results are sorted in ascending order by the supplied
columns, in the order provided.
A column name returns an array of values. An array of column names returns an array
of row objects, even when the array contains only one column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string` \| `string`[]

A column name, or a non-empty array of column names whose unique combinations will be retrieved.

###### Returns

`Promise`\<`unknown`[]\>

A promise that resolves to sorted unique values for a column name, or sorted unique row objects for an array of column names.

###### Examples

```ts
// Get unique values from the 'category' column
const uniqueCategories = await table.getUniques("category");
console.log(uniqueCategories); // e.g., ["Books", "Clothing", "Electronics"]
```

```ts
// Get unique pairs of start and end years, sorted by start year then end year
const uniqueYears = await table.getUniques(["yearStart", "yearEnd"]);
console.log(uniqueYears); // e.g., [{ yearStart: 2020, yearEnd: 2021 }, { yearStart: 2020, yearEnd: 2022 }]
```

##### getValueCount()

> **getValueCount**(): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7649](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7649)

Returns the total number of values in the table (number of columns multiplied by the number of rows).

###### Returns

`Promise`\<`number`\>

A promise that resolves to a number representing the total count of values.

###### Example

```ts
// Get the total number of values in the table
const valueCount = await table.getValueCount();
console.log(valueCount); // e.g., 300 (if 3 columns and 100 rows)
```

##### getValues()

> **getValues**(`column`): `Promise`\<`unknown`[]\>

Defined in: [src/class/SimpleTable.ts:7704](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7704)

Returns all values from a specific column.
Temporal values use the same JavaScript representations as `getData()`.

###### Parameters

###### column

`string`

The name of the column from which to retrieve values.

###### Returns

`Promise`\<`unknown`[]\>

A promise that resolves to an array containing all values from the specified column.

###### Example

```ts
// Get all values from the 'productName' column
const productNames = await table.getValues("productName");
console.log(productNames); // e.g., ["Laptop", "Mouse", "Keyboard"]
```

##### getVariance()

> **getVariance**(`column`, `options?`): `Promise`\<`number`\>

Defined in: [src/class/SimpleTable.ts:7934](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7934)

Returns the variance of values from a specific numeric column.

###### Parameters

###### column

`string`

The name of the numeric column from which to retrieve the variance.

###### options?

An optional object with configuration options:

###### decimals?

`number`

The number of decimal places to round the result to. Defaults to `undefined` (no rounding).

###### Returns

`Promise`\<`number`\>

A promise that resolves to the variance value of the specified column.

###### Examples

```ts
// Get the variance of the 'data' column
const dataVariance = await table.getVariance("data");
console.log(dataVariance); // e.g., 25.5
```

```ts
// Get the variance of the 'values' column, rounded to 2 decimal places
const valuesVariance = await table.getVariance("values", { decimals: 2 });
console.log(valuesVariance); // e.g., 10.23
```

##### stream()

> **stream**(`options?`): `AsyncGenerator`\<\{\[`key`: `string`\]: `unknown`; \}, `void`, `undefined`\>

Defined in: [src/class/SimpleTable.ts:8312](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L8312)

Streams the table rows one by one as an async iterator, without
materializing the whole table in memory. Values are converted to
JavaScript types the same way as `getData()`.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

The underlying DuckDB result is streamed chunk by chunk, so tables
larger than the available memory can be iterated. A `for await...of` loop
closes the stream automatically, even if you break early. Run other
queries on the same database after the loop ends.

###### Parameters

###### options?

An optional object with configuration options:

###### columns?

`string` \| `string`[]

The column name or an array of column names to include. If omitted, all columns are streamed.

###### conditions?

`string`

A SQL `WHERE` clause condition to filter the rows.

###### Returns

`AsyncGenerator`\<\{\[`key`: `string`\]: `unknown`; \}, `void`, `undefined`\>

An async generator yielding one row object at a time.

###### Examples

```ts
// Stream all rows
for await (const row of table.stream()) {
  console.log(row);
}
```

```ts
// Stream specific columns and rows
for await (const row of table.stream({ columns: "temperature", conditions: `temperature > 20` })) {
  console.log(row);
}
```

#### Graph Operations

##### commonNeighbors()

> **commonNeighbors**(`sourceColumn`, `targetColumn`, `nodeA`, `nodeB`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3211](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3211)

Finds the neighbors shared by two different nodes. The `direction` option
lets you find neighbors from source to target, from target to source, or
in either direction. The result has one `node` column, sorted in
ascending order.

If either node ID is unknown, or the nodes have no shared neighbors, the
result has no rows. Each shared neighbor appears once, even if
connections are repeated. A self-connection can make one of the requested
nodes a shared neighbor. Using the same ID for both requested nodes
throws an error.

The next three examples each start with this data:

| origin | destination |
| --- | --- |
| A | C |
| A | C |
| B | C |
| B | C |
| D | A |
| D | B |

By default, the method finds shared neighbors from source to target. Both
A and B connect to C:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### nodeA

`string` \| `number` \| `bigint`

The first node ID.

###### nodeB

`string` \| `number` \| `bigint`

The second node ID, which must differ from `nodeA`.

###### options?

An optional object with direction and result configuration.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await connections
  .commonNeighbors("origin", "destination", "A", "B")
  .log();
```

| node |
| --- |
| C |

C appears only once, even though the input repeats the connections.

With `direction: "incoming"`, the method follows connections from target
to source. D connects to both A and B:

```ts
await connections
  .commonNeighbors("origin", "destination", "A", "B", { direction: "incoming" })
  .log();
```

| node |
| --- |
| D |

With `direction: "both"`, the method finds shared neighbors in either
direction:

```ts
await connections
  .commonNeighbors("origin", "destination", "A", "B", { direction: "both" })
  .log();
```

| node |
| --- |
| C |
| D |

A self-connection can make a requested node a shared neighbor. For this
input, A is a neighbor of both itself and B:

| source | target |
| --- | --- |
| A | A |
| B | A |

```ts
await connections
  .commonNeighbors("source", "target", "A", "B")
  .log();
```

| node |
| --- |
| A |

##### connectedComponents()

> **connectedComponents**(`sourceColumn`, `targetColumn`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3517](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3517)

Groups nodes that are connected to one another, directly or through other
nodes. By default, connection direction is ignored. With the `mode`
option set to "strong", nodes belong to the same group only if each can
reach all the others by following connections from source to target.

The result has `componentId` and `node` columns. Without `startTimeColumn`
or `endTimeColumn`, each node appears once, and rows are sorted by node.
Groups are numbered from zero in order of their smallest node ID.

Use the `startTimeColumn` or `endTimeColumn` options to follow connections
in chronological order. The `minGapMs` option sets the minimum gap between
consecutive connections, in milliseconds. With both time columns, gaps are
measured from one connection's end to the next connection's start; with one
column, between their timestamps. The `strictOrdering` option defaults to
`true`, rejecting zero-duration gaps. These options require an explicitly
supplied `mode: "strong"`.

With these options, nodes are grouped when each can reach all the others
in chronological order. Groups can overlap, so a node may appear in
several rows with different `componentId` values.

For the first example, we start with this data:

| origin | destination |
| --- | --- |
| A | B |
| C | D |

By default, the method groups connected nodes without considering
direction. B and D are included even though they only appear as
destinations:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### options?

An optional object with component, time, and result configuration.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### mode?

`"weak"` \| `"strong"`

Whether to find `"weak"` or `"strong"` components. Defaults to `"weak"`. Using `startTimeColumn` or `endTimeColumn` requires explicitly setting `mode: "strong"`.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await table
  .connectedComponents("origin", "destination")
  .log();
```

| componentId | node |
| ---: | --- |
| 0 | A |
| 0 | B |
| 1 | C |
| 1 | D |

The next two examples each start with this chain of connections:

| source | target |
| --- | --- |
| A | B |
| B | C |

By default, all three nodes belong to the same group:

```ts
await graph
  .connectedComponents("source", "target")
  .log();
```

| componentId | node |
| ---: | --- |
| 0 | A |
| 0 | B |
| 0 | C |

With the `mode` option set to "strong", each node forms its own group. A
can reach B and C, but neither can get back to A:

```ts
await graph
  .connectedComponents("source", "target", {
    mode: "strong",
  })
  .log();
```

| componentId | node |
| ---: | --- |
| 0 | A |
| 1 | B |
| 2 | C |

Adding C -> A would let every node reach the others, so all three would
belong to the same group in "strong" mode too.

Chronological strong groups can overlap. The next example uses one
instantaneous timestamp column:

| time | source | target |
| --- | --- | --- |
| 2025-01-01 08:00 | B | C |
| 2025-01-01 09:00 | C | B |
| 2025-01-01 10:00 | A | B |
| 2025-01-01 11:00 | B | A |

A and B can reach each other, as can B and C, but A cannot reach C after
its first event. This produces the maximal groups `{A, B}` and `{B, C}`:

```ts
await transactions
  .connectedComponents("source", "target", {
    mode: "strong",
    startTimeColumn: "time",
  })
  .log();
```

| componentId | node |
| ---: | --- |
| 0 | A |
| 0 | B |
| 1 | B |
| 1 | C |

##### degree()

> **degree**(`sourceColumn`, `targetColumn`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3101](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3101)

Counts the incoming and outgoing connections for every node found in the
source and target columns. By default, each input row is counted separately,
even when several rows connect the same two nodes. Set the `count` option to
`"neighbors"` to count distinct neighboring nodes instead. Use the `weight`
option to sum values from a numeric column instead of counting connections.
The `weight` option cannot be combined with `count: "neighbors"`.

The result has `node`, `incoming`, `outgoing`, and `total` columns. The
`total` is the sum of `incoming` and `outgoing`. Results are sorted by
highest total first, then by node in ascending order when totals are equal.
A self-connection contributes once to incoming and once to outgoing, so
it contributes twice to the total. With `count: "neighbors"`, a neighbor
connected in both directions also contributes once in each direction.
Endpoint IDs must be non-null strings or whole numbers in compatible
columns. Supplied weights must be non-null, finite, and non-negative.

The next three examples each start with these flights:

| origin | destination | passengers |
| --- | --- | ---: |
| Montreal | Toronto | 100 |
| Montreal | Toronto | 200 |
| Montreal | Vancouver | 50 |
| Toronto | Montreal | 150 |

By default, the method counts connections and overwrites the input table:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### options?

An optional object with counting and result configuration.

###### count?

`"neighbors"` \| `"edges"`

Whether to count connection rows (`"edges"`) or distinct adjacent nodes (`"neighbors"`). Defaults to `"edges"`.

###### decimals?

`number`

Nonnegative decimal places for each weighted sum. Defaults to no rounding.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### weight?

`string`

The name of the numeric edge-weight column to sum. This requires edge counting.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await flights
  .degree("origin", "destination")
  .log();
```

| node | incoming | outgoing | total |
| --- | ---: | ---: | ---: |
| Montreal | 1 | 3 | 4 |
| Toronto | 2 | 1 | 3 |
| Vancouver | 1 | 0 | 1 |

With `count: "neighbors"`, the two Montreal-to-Toronto flights count as
one outgoing neighbor for Montreal:

```ts
await flights
  .degree("origin", "destination", { count: "neighbors" })
  .log();
```

| node | incoming | outgoing | total |
| --- | ---: | ---: | ---: |
| Montreal | 1 | 2 | 3 |
| Toronto | 1 | 1 | 2 |
| Vancouver | 1 | 0 | 1 |

With `weight: "passengers"`, the method adds passenger counts for each
city's incoming and outgoing flights:

```ts
await flights
  .degree("origin", "destination", { weight: "passengers" })
  .log();
```

| node | incoming | outgoing | total |
| --- | ---: | ---: | ---: |
| Montreal | 150 | 350 | 500 |
| Toronto | 300 | 150 | 450 |
| Vancouver | 50 | 0 | 50 |

A self-connection is counted once in each direction. For this input:

| source | target |
| --- | --- |
| A | A |
| A | B |

```ts
await connections
  .degree("source", "target")
  .log();
```

| node | incoming | outgoing | total |
| --- | ---: | ---: | ---: |
| A | 1 | 2 | 3 |
| B | 1 | 0 | 1 |

```ts
await table.degree("from", "to", { weight: "cost", decimals: 2 }).log();
```

##### distances()

> **distances**(`sourceColumn`, `targetColumn`, `startNodes`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3924](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3924)

Finds the shortest routes from each starting node to every reachable
node. Without options, shortest means the fewest connections. Use `weight`
to report total cost and `elapsedTime` to report duration including waiting
between connections. Use `minimize` to choose which metric defines shortest.

Each row contains `start`, `node`, and `steps`, plus `total` when `weight`
is supplied and `elapsedTimeMs` when enabled. Routes tied on the chosen
metric produce separate rows only when their reported summaries differ;
identical summaries appear once.

Routes cannot repeat nodes except for a final return to the start. A start
appears in its own results only through an actual return or self-connection,
never with zero steps. With `direction: "both"`, a return can follow the
same connection out and back. Use `shortestPath()` to inspect individual
connections between two different nodes.

Reporting weight or elapsed time can require substantial time and memory
on dense networks because many routes may need to be explored.

The next five examples each start with this data:

| origin | destination | minutes |
| --- | --- | ---: |
| A | B | 4 |
| B | C | 1 |
| D | B | 2 |

By default, the method follows connections from source to target and
counts how many connections are needed:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### startNodes

`string` \| `number` \| `bigint` \| (`string` \| `number` \| `bigint`)[]

One starting node ID or a non-empty array of distinct IDs. Unknown IDs and starts with no connections to follow produce no rows. Empty arrays and duplicate IDs throw an error.

###### options?

An optional object with direction, time, and result configuration.

###### decimals?

`number`

Nonnegative decimal places for total weights. Defaults to no rounding.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`. Chronological traversal supports only `"outgoing"` and `"incoming"`.

###### elapsedTime?

`boolean`

Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns. Optimization compares native timestamp precision before conversion to milliseconds.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds; does not apply before the first connection. With both time columns, measured from one connection's end to the next's start; with one column, between timestamps. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### minimize?

`"weight"` \| `"steps"` \| `"elapsedTime"`

The metric used to select optimal routes: `"steps"`, `"weight"`, or `"elapsedTime"`. Defaults to `"weight"` when only `weight` is enabled, `"elapsedTime"` when only elapsed-time reporting is enabled, and `"steps"` when neither is enabled. Required when both are enabled. `"steps"` is always available; the other metrics require their corresponding options.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### weight?

`string`

The name of the numeric column used as the cost of each connection. Values must be non-null, finite, and non-negative. Adds `total`, the cumulative sum of those costs. If omitted, no `total` column is generated.

###### Returns

[`SimpleTable`](#simpletable)

The table of distinct optimal summaries with `start`, `node`, and `steps`, plus `total` when `weight` is supplied and `elapsedTimeMs` when enabled, so methods can be chained. Sorted by start, the chosen metric, node, then remaining metrics in the order steps, total, elapsed time.

###### Examples

```ts
await connections
  .distances("origin", "destination", "A")
  .log();
```

| start | node | steps |
| --- | --- | ---: |
| A | B | 1 |
| A | C | 2 |

With `weight: "minutes"`, `total` is the sum of travel times:

```ts
await connections
  .distances("origin", "destination", "A", { weight: "minutes" })
  .log();
```

| start | node | steps | total |
| --- | --- | ---: | ---: |
| A | B | 1 | 4 |
| A | C | 2 | 5 |

With `direction: "incoming"`, connections are followed from target to
source. Starting at C:

```ts
await connections
  .distances("origin", "destination", "C", { direction: "incoming" })
  .log();
```

| start | node | steps |
| --- | --- | ---: |
| C | B | 1 |
| C | A | 2 |
| C | D | 2 |

With `direction: "both"`, connections can be followed in either
direction:

```ts
await connections
  .distances("origin", "destination", "A", { direction: "both" })
  .log();
```

| start | node | steps |
| --- | --- | ---: |
| A | B | 1 |
| A | A | 2 |
| A | C | 2 |
| A | D | 2 |

A appears with 2 steps because A → B → A follows a connection out
and back.

An array of starting nodes gives separate distances for each start:

```ts
await connections
  .distances("origin", "destination", ["D", "A"], {
    weight: "minutes",
  })
  .log();
```

| start | node | steps | total |
| --- | --- | ---: | ---: |
| A | B | 1 | 4 |
| A | C | 2 | 5 |
| D | B | 1 | 2 |
| D | C | 2 | 3 |

A direct self-connection and a longer return route can both lead back
to the start. This example uses different data:

| origin | destination | minutes |
| --- | --- | ---: |
| A | A | 10 |
| A | B | 2 |
| B | A | 3 |

The shortest return to A takes 5 minutes through B, compared with
10 minutes for the direct self-connection:

```ts
await connections
  .distances("origin", "destination", "A", { weight: "minutes" })
  .log();
```

| start | node | steps | total |
| --- | --- | ---: | ---: |
| A | B | 1 | 2 |
| A | A | 2 | 5 |

Chronological options can rule out a cheaper sequence that departs too
early. Here, B → C leaves before A → B arrives, while B → D meets the
one-hour minimum exactly:

| origin | destination | departureTime | arrivalTime | minutes |
| --- | --- | --- | --- | ---: |
| A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 2 |
| B | C | 2025-01-01 09:00 | 2025-01-01 10:00 | 1 |
| B | D | 2025-01-01 11:00 | 2025-01-01 12:00 | 3 |

```ts
await scheduledFlights
  .distances("origin", "destination", "A", {
    startTimeColumn: "departureTime",
    endTimeColumn: "arrivalTime",
    minGapMs: 60 * 60 * 1000,
    weight: "minutes",
  })
  .log();
```

| start | node | steps | total |
| --- | --- | ---: | ---: |
| A | B | 1 | 2 |
| A | D | 2 | 5 |

For the next four examples, `flights` contains these rows, with departure
and arrival stored as timestamps on the same day:

| flightId | origin | destination | departure | arrival | price |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
| F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
| F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |

Find the fastest journey from A to each reachable destination, including
layovers:

```ts
await flights
  .distances("origin", "destination", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
  })
  .log();
```

| start | node | steps | elapsedTimeMs |
| --- | --- | ---: | ---: |
| A | B | 1 | 3600000 |
| A | C | 1 | 10800000 |

The direct flight to C takes three hours (10,800,000 milliseconds).
The route through B takes four hours including its layover.

Find the fastest journeys from A while also adding up their prices:

```ts
await flights
  .distances("origin", "destination", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
    minimize: "elapsedTime",
  })
  .log();
```

| start | node | steps | total | elapsedTimeMs |
| --- | --- | ---: | ---: | ---: |
| A | B | 1 | 40 | 3600000 |
| A | C | 1 | 120 | 10800000 |

Use `minimize: "weight"` to find the cheapest journeys instead. The
selected route to C now takes two steps through B and costs 80:

```ts
await flights
  .distances("origin", "destination", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
    minimize: "weight",
  })
  .log();
```

| start | node | steps | total | elapsedTimeMs |
| --- | --- | ---: | ---: | ---: |
| A | B | 1 | 40 | 3600000 |
| A | C | 2 | 80 | 14400000 |

Choose the fewest connections while still reporting price and elapsed
time. The direct flight to C has one step, even though it costs more:

```ts
await flights
  .distances("origin", "destination", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
    minimize: "steps",
  })
  .log();
```

| start | node | steps | total | elapsedTimeMs |
| --- | --- | ---: | ---: | ---: |
| A | B | 1 | 40 | 3600000 |
| A | C | 1 | 120 | 10800000 |

When two routes to C both take two steps but have different prices,
minimizing steps while reporting price returns both summaries:

```ts
await connections
  .loadArray([
    { origin: "A", destination: "B", price: 20 },
    { origin: "B", destination: "C", price: 30 },
    { origin: "A", destination: "D", price: 40 },
    { origin: "D", destination: "C", price: 40 },
  ])
  .distances("origin", "destination", "A", {
    weight: "price",
    minimize: "steps",
  })
  .filter("node = 'C'")
  .log();
```

| start | node | steps | total |
| --- | --- | ---: | ---: |
| A | C | 2 | 50 |
| A | C | 2 | 80 |

```ts
await table.distances("from", "to", "A", { weight: "cost", decimals: 2 }).log();
```

##### findCycles()

> **findCycles**(`sourceColumn`, `targetColumn`, `edgeId`, `startNodes`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:4890](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L4890)

Finds all cycles starting and ending at each node in `startNodes`.
Pass one node ID or an array of node IDs. A cycle cannot visit the same
node twice, except to return to its start, or reuse a connection.
Different cycles can share nodes. The `direction` option lets you
follow connections from source to target, from target to source, or in
either direction. By default, connections are followed from source to
target.

Each connection needs a unique, non-null ID. Pass the name of the column
containing these IDs as the `edgeId` argument. If your table is missing
an ID column, you can easily create one with `addId()`.

The result starts with the `start`, `pathId`, `step`, `weight`, and
`total` columns, followed by all original columns. The `start` column
identifies the requested starting node. Steps start at one and follow
the search direction. The `weight` column is the connection cost, and
`total` is the sum of those costs up to and including the current step.
Without the `weight` option, each connection costs one.

If an input column is already named `start`, `pathId`, `step`, `weight`,
or `total` (regardless of capitalization), the method throws an error.
Rename it with `renameColumns()` first.

Each row is one connection, including the final connection back to the
start. Weights must be non-null, finite, and non-negative.

If a cycle can start at several requested nodes, each starting node
produces a separate result. The `pathId` starts at zero for each starting
node; `start` and `pathId` together identify a cycle. Passing an empty
array or duplicate IDs in `startNodes` throws an error. Unknown IDs or
starts with no cycles produce no rows.

With `direction: "both"`, a cycle and its reverse are returned once per
starting node, choosing the smaller sequence of connection IDs. Within
each start, cycles are numbered by connection-ID sequence. Rows are
sorted by `start`, then `pathId`, then `step`.

Use the `startTimeColumn` or `endTimeColumn` options to follow connections
in chronological order. The `minGapMs` option sets the minimum gap between
consecutive connections, in milliseconds. With both time columns, gaps are
measured from one connection's end to the next connection's start; with one
column, between their timestamps. The `strictOrdering` option defaults to
`true`, rejecting zero-duration gaps. These options only work with
`direction: "outgoing"` or `direction: "incoming"`.

Time rules are checked from each requested starting node. A cycle may
therefore work from one starting node but not another. No gap is checked
from the final connection back to the first. Incoming searches follow
connections backward in chronological order.

A self-connection forms a one-step cycle. With `direction: "both"`, two
separate connections between the same nodes can form a two-step cycle. A
single connection cannot be followed out and back to create a cycle.
Cycles using different connections remain separate, even if they visit
the same nodes. If there are no cycles, the result has no rows.

There is no limit on cycle length or the number of cycles returned.
Finding all cycles can take a long time and use substantial memory.

The next four examples each start with these connections:

| edgeId | source | target |
| --- | --- | --- |
| E1 | A | B |
| E2 | B | C |
| E3 | C | A |

By default, connections are followed from source to target:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### edgeId

`string`

The name of the column uniquely identifying each connection (edge).

###### startNodes

`string` \| `number` \| `bigint` \| (`string` \| `number` \| `bigint`)[]

One starting node ID or an array of IDs. Finds cycles that start and end at each requested node.

###### options?

An optional object with direction, time, cost, and result configuration.

###### decimals?

`number`

Nonnegative decimal places for cumulative weights. Defaults to no rounding.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### elapsedTime?

`boolean`

Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### weight?

`string`

The name of the numeric column used as the cost of each connection. If omitted, each connection costs one.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await triangle
  .findCycles("source", "target", "edgeId", "A")
  .log();
```

| start | pathId | step | weight | total | edgeId | source | target |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| A | 0 | 1 | 1 | 1 | E1 | A | B |
| A | 0 | 2 | 1 | 2 | E2 | B | C |
| A | 0 | 3 | 1 | 3 | E3 | C | A |

Requesting both A and B returns the cycle separately for each start:

```ts
await triangle
  .findCycles("source", "target", "edgeId", ["A", "B"])
  .log();
```

| start | pathId | step | weight | total | edgeId | source | target |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| A | 0 | 1 | 1 | 1 | E1 | A | B |
| A | 0 | 2 | 1 | 2 | E2 | B | C |
| A | 0 | 3 | 1 | 3 | E3 | C | A |
| B | 0 | 1 | 1 | 1 | E2 | B | C |
| B | 0 | 2 | 1 | 2 | E3 | C | A |
| B | 0 | 3 | 1 | 3 | E1 | A | B |

With `direction: "incoming"`, connections are followed from target to
source:

```ts
await triangle
  .findCycles("source", "target", "edgeId", "A", { direction: "incoming" })
  .log();
```

| start | pathId | step | weight | total | edgeId | source | target |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| A | 0 | 1 | 1 | 1 | E3 | C | A |
| A | 0 | 2 | 1 | 2 | E2 | B | C |
| A | 0 | 3 | 1 | 3 | E1 | A | B |

With `direction: "both"`, either direction is allowed. This cycle appears
once, in the direction that starts with E1:

```ts
await triangle
  .findCycles("source", "target", "edgeId", "A", { direction: "both" })
  .log();
```

| start | pathId | step | weight | total | edgeId | source | target |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| A | 0 | 1 | 1 | 1 | E1 | A | B |
| A | 0 | 2 | 1 | 2 | E2 | B | C |
| A | 0 | 3 | 1 | 3 | E3 | C | A |

Two separate connections between A and B form a cycle with `direction:
"both"`. The self-connection at C forms another cycle. For this input:

| edgeId | source | target | cost |
| --- | --- | --- | ---: |
| P1 | A | B | 1 |
| P2 | A | B | 2 |
| L1 | C | C | 4 |

```ts
await parallelAndLoop
  .findCycles("source", "target", "edgeId", ["A", "C"], {
    direction: "both",
    weight: "cost",
  })
  .log();
```

| start | pathId | step | weight | total | edgeId | source | target | cost |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| A | 0 | 1 | 1 | 1 | P1 | A | B | 1 |
| A | 0 | 2 | 2 | 3 | P2 | A | B | 2 |
| C | 0 | 1 | 4 | 4 | L1 | C | C | 4 |

With the `weight` option, total is a running total of the selected
values. For these flights:

| flightId | origin | destination | minutes |
| --- | --- | --- | ---: |
| F1 | A | B | 1 |
| F2 | B | C | 2 |
| F3 | C | A | 3 |

```ts
await flights
  .findCycles("origin", "destination", "flightId", "A", {
    weight: "minutes",
  })
  .log();
```

| start | pathId | step | weight | total | flightId | origin | destination | minutes |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| A | 0 | 1 | 1 | 1 | F1 | A | B | 1 |
| A | 0 | 2 | 2 | 3 | F2 | B | C | 2 |
| A | 0 | 3 | 3 | 6 | F3 | C | A | 3 |

For an input without connection IDs, use `addId()` first:

| source | target |
| --- | --- |
| A | B |
| B | C |
| C | A |

```ts
await unnumberedConnections
  .addId("edgeId", { prefix: "edge-" })
  .findCycles("source", "target", "edgeId", "A")
  .log();
```

| start | pathId | step | weight | total | source | target | edgeId |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- |
| A | 0 | 1 | 1 | 1 | A | B | edge-0 |
| A | 0 | 2 | 1 | 2 | B | C | edge-1 |
| A | 0 | 3 | 1 | 3 | C | A | edge-2 |

For these instantaneous events, requesting A and B as starting nodes
returns only the cycle B → C → A → B. Starting at A would break
chronological order:

| flightId | origin | destination | departureTime |
| --- | --- | --- | --- |
| F1 | B | C | 2025-01-01 09:00 |
| F2 | C | A | 2025-01-01 10:00 |
| F3 | A | B | 2025-01-01 11:00 |

```ts
await timedFlights
  .findCycles("origin", "destination", "flightId", ["A", "B"], {
    startTimeColumn: "departureTime",
  })
  .log();
```

| start | pathId | step | weight | total | flightId | origin | destination | departureTime |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| B | 0 | 1 | 1 | 1 | F1 | B | C | 2025-01-01 09:00:00 |
| B | 0 | 2 | 1 | 2 | F2 | C | A | 2025-01-01 10:00:00 |
| B | 0 | 3 | 1 | 3 | F3 | A | B | 2025-01-01 11:00:00 |

Searching the same events from B in the incoming direction follows
connections backward, from the latest to the earliest:

```ts
await timedFlights
  .findCycles("origin", "destination", "flightId", "B", {
    direction: "incoming",
    startTimeColumn: "departureTime",
  })
  .log();
```

| start | pathId | step | weight | total | flightId | origin | destination | departureTime |
| --- | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
| B | 0 | 1 | 1 | 1 | F3 | A | B | 2025-01-01 11:00:00 |
| B | 0 | 2 | 1 | 2 | F2 | C | A | 2025-01-01 10:00:00 |
| B | 0 | 3 | 1 | 3 | F1 | B | C | 2025-01-01 09:00:00 |

For the next two examples, `flights` contains these rows, with departure
and arrival stored as timestamps on the same day:

| flightId | origin | destination | departure | arrival | price |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
| F2 | B | A | 2025-01-01 12:00 | 2025-01-01 13:00 | 60 |

Report elapsed time for every cycle, including layovers:

```ts
await flights
  .findCycles("origin", "destination", "flightId", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
  })
  .log();
```

| start | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| A | 0 | 1 | 1 | 1 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
| A | 0 | 2 | 1 | 2 | 14400000 | F2 | B | A | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 60 |

The return journey takes four hours (14,400,000 milliseconds),
including the two-hour layover at B.

Add up prices while continuing to report elapsed time for every cycle:

```ts
await flights
  .findCycles("origin", "destination", "flightId", "A", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
  })
  .log();
```

| start | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| A | 0 | 1 | 40 | 40 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
| A | 0 | 2 | 60 | 100 | 14400000 | F2 | B | A | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 60 |

```ts
await table.findCycles("from", "to", "id", "A", { weight: "cost", decimals: 2 }).log();
```

##### neighbors()

> **neighbors**(`sourceColumn`, `targetColumn`, `startNodes`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:2983](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2983)

Finds the distinct nodes directly connected to one or more starting nodes.
The `direction` option lets you find neighbors from source to target,
from target to source, or in either direction. The result has `start` and
`node` columns, sorted in ascending order by `start`, then `node`.

Unknown starting IDs and starts with no neighbors in the selected
direction produce no rows.
A self-connection includes the starting node once. Empty start arrays and
duplicate starting IDs throw an error.

The next three examples each start with this data:

| origin | destination |
| --- | --- |
| A | B |
| A | B |
| C | A |

By default, the method finds neighbors from source to target:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### startNodes

`string` \| `number` \| `bigint` \| (`string` \| `number` \| `bigint`)[]

One starting node ID or an array of distinct starting node IDs.

###### options?

An optional object with direction and result configuration.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await table
  .neighbors("origin", "destination", "A")
  .log();
```

| start | node |
| --- | --- |
| A | B |

B appears only once, even though the input has two connections from A to B.

With `direction: "incoming"`, the method finds neighbors from target to
source. Here, C connects to A:

```ts
await table
  .neighbors("origin", "destination", "A", { direction: "incoming" })
  .log();
```

| start | node |
| --- | --- |
| A | C |

With `direction: "both"`, the method finds neighbors in either direction:

```ts
await table
  .neighbors("origin", "destination", "A", { direction: "both" })
  .log();
```

| start | node |
| --- | --- |
| A | B |
| A | C |

Multiple starts are evaluated independently. For this input:

| source | target | cost |
| --- | --- | ---: |
| Montreal | Ottawa | 2 |
| Ottawa | Toronto | 3 |

```ts
await table
  .neighbors("source", "target", ["Montreal", "Ottawa"])
  .log();
```

| start | node |
| --- | --- |
| Montreal | Ottawa |
| Ottawa | Toronto |

##### paths()

> **paths**(`sourceColumn`, `targetColumn`, `edgeId`, `start`, `end`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:4550](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L4550)

Finds all routes between two different nodes. A route cannot visit the
same node twice, to avoid loops. Different routes can still share the
same nodes.

The `direction` option lets you follow connections from source to target,
from target to source, or in either direction.

Each connection needs a unique, non-null ID. Pass the name of the column
containing these IDs as the `edgeId` argument. If your table is missing
an ID column, you can easily create one with `addId()`.

The result starts with the `pathId`, `step`, `weight`, and `total`
columns, followed by all original columns. Steps start at one and follow
the search direction. The `weight` column is the connection cost, and
`total` is the sum of those costs up to and including the current step.
Without the `weight` option, each connection costs one.

If an input column is already named `pathId`, `step`, `weight`, or `total`
(regardless of capitalization), the method throws an error. Rename it
with `renameColumns()` first.

Each row is one connection along a route.

Use the `startTimeColumn` or `endTimeColumn` options to follow connections
in chronological order. The `minGapMs` option sets the minimum gap between
consecutive connections, in milliseconds. With both time columns, gaps are
measured from one connection's end to the next connection's start; with one
column, between their timestamps. The `strictOrdering` option defaults to
`true`, rejecting zero-duration gaps. These options only work with
`direction: "outgoing"` or `direction: "incoming"`.

The minimum gap applies only between consecutive connections, not before
the first connection.

Routes are numbered from zero by comparing their sequences of connection
IDs, element by element. Rows are sorted by `pathId`, then `step`.

Unknown IDs or nodes with no route between them produce no rows. The
start and end must differ. Self-connections are ignored. Weights must
be non-null, finite, and non-negative.

There is no limit on route length or the number of routes returned.
Finding all routes can take a long time and use substantial memory.

For the first example, we start with these connections:

| edgeId | source | target |
| --- | --- | --- |
| E1 | A | B |
| E2 | A | C |
| E3 | B | D |
| E4 | C | D |

By default, connections are followed from source to target. Both routes
from A to D are returned:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### edgeId

`string`

The name of the column uniquely identifying each connection (edge).

###### start

`string` \| `number` \| `bigint`

The starting node ID.

###### end

`string` \| `number` \| `bigint`

The ending node ID, which must differ from `start`.

###### options?

An optional object with direction, time, and result configuration.

###### decimals?

`number`

Nonnegative decimal places for cumulative weights. Defaults to no rounding.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### elapsedTime?

`boolean`

Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### weight?

`string`

The name of the numeric column used as the cost of each connection. If omitted, each connection costs one.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await connections
  .paths("source", "target", "edgeId", "A", "D")
  .log();
```

| pathId | step | weight | total | edgeId | source | target |
| ---: | ---: | ---: | ---: | --- | --- | --- |
| 0 | 1 | 1 | 1 | E1 | A | B |
| 0 | 2 | 1 | 2 | E3 | B | D |
| 1 | 1 | 1 | 1 | E2 | A | C |
| 1 | 2 | 1 | 2 | E4 | C | D |

For an input without connection IDs, use `addId()` first:

| source | target |
| --- | --- |
| A | B |
| B | D |

The generated IDs identify the connections in the result:

```ts
await unnumberedConnections
  .addId("edgeId", { prefix: "edge-" })
  .paths("source", "target", "edgeId", "A", "D")
  .log();
```

| pathId | step | weight | total | source | target | edgeId |
| ---: | ---: | ---: | ---: | --- | --- | --- |
| 0 | 1 | 1 | 1 | A | B | edge-0 |
| 0 | 2 | 1 | 2 | B | D | edge-1 |

The next three examples each start with these flights. The direct flight
takes ten minutes; the route through B takes three:

| flightId | origin | destination | minutes |
| --- | --- | --- | ---: |
| F1 | A | D | 10 |
| F2 | A | B | 1 |
| F3 | B | D | 2 |

With `weight: "minutes"`, both routes are returned with their travel
times:

```ts
await flights
  .paths("origin", "destination", "flightId", "A", "D", {
    weight: "minutes",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | minutes |
| ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| 0 | 1 | 10 | 10 | F1 | A | D | 10 |
| 1 | 1 | 1 | 1 | F2 | A | B | 1 |
| 1 | 2 | 2 | 3 | F3 | B | D | 2 |

Without the `weight` option, the same routes are returned and total
counts connections:

```ts
await flights
  .paths("origin", "destination", "flightId", "A", "D")
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | minutes |
| ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| 0 | 1 | 1 | 1 | F1 | A | D | 10 |
| 1 | 1 | 1 | 1 | F2 | A | B | 1 |
| 1 | 2 | 1 | 2 | F3 | B | D | 2 |

With `direction: "incoming"`, the search runs from D to A. Steps follow
that direction, while the original origin and destination values stay
unchanged:

```ts
await flights
  .paths("origin", "destination", "flightId", "D", "A", {
    direction: "incoming",
    weight: "minutes",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | minutes |
| ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| 0 | 1 | 10 | 10 | F1 | A | D | 10 |
| 1 | 1 | 2 | 2 | F3 | B | D | 2 |
| 1 | 2 | 1 | 3 | F2 | A | B | 1 |

Chronological routes enforce the connection time between every pair of
steps. For the next two examples, the 09:00 flight leaves before F1
arrives, while F3 meets the one-hour minimum exactly:

| flightId | origin | destination | departureTime | arrivalTime | cost |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 2 |
| F2 | B | C | 2025-01-01 09:00 | 2025-01-01 10:00 | 9 |
| F3 | B | D | 2025-01-01 11:00 | 2025-01-01 12:00 | 3 |

The route from A to D contains F1 and F3:

```ts
await scheduledFlights
  .paths("origin", "destination", "flightId", "A", "D", {
    startTimeColumn: "departureTime",
    endTimeColumn: "arrivalTime",
    minGapMs: 60 * 60 * 1000,
    weight: "cost",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 2 | 2 | F1 | A | B | 2025-01-01 08:00:00 | 2025-01-01 10:00:00 | 2 |
| 0 | 2 | 3 | 5 | F3 | B | D | 2025-01-01 11:00:00 | 2025-01-01 12:00:00 | 3 |

Searching backward from D finds the same physical journey. The steps and
cumulative totals follow the incoming search from D to A:

```ts
await scheduledFlights
  .paths("origin", "destination", "flightId", "D", "A", {
    direction: "incoming",
    startTimeColumn: "departureTime",
    endTimeColumn: "arrivalTime",
    minGapMs: 60 * 60 * 1000,
    weight: "cost",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 3 | 3 | F3 | B | D | 2025-01-01 11:00:00 | 2025-01-01 12:00:00 | 3 |
| 0 | 2 | 2 | 5 | F1 | A | B | 2025-01-01 08:00:00 | 2025-01-01 10:00:00 | 2 |

For the next two examples, `flights` contains these rows, with departure
and arrival stored as timestamps on the same day:

| flightId | origin | destination | departure | arrival | price |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
| F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
| F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |

Report elapsed time for every path, including layovers:

```ts
await flights
  .paths("origin", "destination", "flightId", "A", "C", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
  })
  .log();
```

| pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 1 | 1 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
| 0 | 2 | 1 | 2 | 14400000 | F2 | B | C | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 40 |
| 1 | 1 | 1 | 1 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |

The route through B takes four hours (14,400,000 milliseconds),
including its two-hour layover. The direct flight takes three hours.

Add up prices while continuing to report elapsed time for every path:

```ts
await flights
  .paths("origin", "destination", "flightId", "A", "C", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
  })
  .log();
```

| pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 40 | 40 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
| 0 | 2 | 40 | 80 | 14400000 | F2 | B | C | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 40 |
| 1 | 1 | 120 | 120 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |

```ts
await table.paths("from", "to", "id", "A", "B", { weight: "cost", decimals: 2 }).log();
```

##### reachable()

> **reachable**(`sourceColumn`, `targetColumn`, `startNodes`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3369](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3369)

Finds all nodes you can reach from one or more starting nodes, following
one or more connections. The `direction` option lets you follow
connections from source to target, from target to source, or in either
direction. The result has `start` and `node` columns, sorted by `start`,
then `node`.

A starting node appears in its own results only if following connections
leads back to it, such as a self-connection or a cycle. Each reachable
node appears only once per start. With `direction: "both"`, following
the same connection out and back also reaches the starting node.

Unknown starting IDs and starts with no connections to follow produce
no rows. Empty start arrays and duplicate starting IDs throw an error.

Use the `startTimeColumn` or `endTimeColumn` options to follow connections
in chronological order. The `minGapMs` option sets the minimum gap between
consecutive connections, in milliseconds. With both time columns, gaps are
measured from one connection's end to the next connection's start; with one
column, between their timestamps. The `strictOrdering` option defaults to
`true`, rejecting zero-duration gaps. These options only work with
`direction: "outgoing"` or `direction: "incoming"`.

The next four examples each start with this data:

| origin | destination |
| --- | --- |
| A | B |
| A | C |
| B | D |
| C | D |
| D | A |

By default, the method follows connections from source to target. A
appears in its own results because A → B → D → A leads back to it:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### startNodes

`string` \| `number` \| `bigint` \| (`string` \| `number` \| `bigint`)[]

One starting node ID or an array of distinct starting node IDs.

###### options?

An optional object with direction, time, and result configuration.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await connections
  .reachable("origin", "destination", "A")
  .log();
```

| start | node |
| --- | --- |
| A | A |
| A | B |
| A | C |
| A | D |

With `direction: "incoming"`, connections are followed from target to
source. Starting at B:

```ts
await connections
  .reachable("origin", "destination", "B", { direction: "incoming" })
  .log();
```

| start | node |
| --- | --- |
| B | A |
| B | B |
| B | C |
| B | D |

With `direction: "both"`, connections can be followed in either
direction:

```ts
await connections
  .reachable("origin", "destination", "B", { direction: "both" })
  .log();
```

| start | node |
| --- | --- |
| B | A |
| B | B |
| B | C |
| B | D |

With multiple starting nodes, each has its own results:

```ts
await connections
  .reachable("origin", "destination", ["B", "A"])
  .log();
```

| start | node |
| --- | --- |
| A | A |
| A | B |
| A | C |
| A | D |
| B | A |
| B | B |
| B | C |
| B | D |

Chronological options retain only journeys with valid connection times.
Here, A → B arrives at 10:00, so the 09:00 connection to C is unavailable,
while the 11:00 connection to D meets the one-hour minimum gap:

| origin | destination | departureTime | arrivalTime |
| --- | --- | --- | --- |
| A | B | 2025-01-01 08:00 | 2025-01-01 10:00 |
| B | C | 2025-01-01 09:00 | 2025-01-01 10:00 |
| B | D | 2025-01-01 11:00 | 2025-01-01 12:00 |

The departure and arrival columns are timestamps:

```ts
await flights
  .reachable("origin", "destination", "A", {
    startTimeColumn: "departureTime",
    endTimeColumn: "arrivalTime",
    minGapMs: 60 * 60 * 1000,
  })
  .log();
```

| start | node |
| --- | --- |
| A | B |
| A | D |

##### shortestPath()

> **shortestPath**(`sourceColumn`, `targetColumn`, `edgeId`, `start`, `end`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:4247](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L4247)

Finds the shortest route between two different nodes. If several routes
tie for shortest, all of them are returned. By default, the shortest
route uses the fewest connections. Use the `weight` option to find the
route with the smallest sum of values from a numeric column, such as
travel time. A route cannot visit the same node twice, to avoid loops.
Different routes can still share the same nodes.

The `direction` option lets you follow connections from source to target,
from target to source, or in either direction.

Each connection needs a unique, non-null ID. Pass the name of the column
containing these IDs as the `edgeId` argument. If your table is missing
an ID column, you can easily create one with `addId()`.

The result starts with `pathId`, `step`, and `weight`, followed by the
optional metric columns and all original columns. Steps start at one and
follow the search direction. The `weight` column is the connection cost,
or one when no `weight` option is supplied. Supplying `weight` also adds
`total`, the sum of those costs up to and including the current step.
Enabling `elapsedTime` adds cumulative `elapsedTimeMs`, including gaps.

If an input column conflicts with a generated result column (regardless
of capitalization), the method throws an error. Rename it with
`renameColumns()` first. `total` is reserved only when `weight` is supplied,
and `elapsedTimeMs` only when elapsed-time reporting is enabled.

Each row is one connection along a route.

Use the `startTimeColumn` or `endTimeColumn` options to follow connections
in chronological order. The `minGapMs` option sets the minimum gap between
consecutive connections, in milliseconds. With both time columns, gaps are
measured from one connection's end to the next connection's start; with one
column, between their timestamps. The `strictOrdering` option defaults to
`true`, rejecting zero-duration gaps. These options only work with
`direction: "outgoing"` or `direction: "incoming"`.

The minimum gap applies only between consecutive connections, not before
the first connection.

Use `minimize: "steps"` to choose the fewest connections even when weight
or elapsed-time reporting is enabled. Without an explicit `minimize`, the
method minimizes weight when only `weight` is enabled, elapsed time when
only `elapsedTime` is enabled, and steps when neither is enabled. With
both enabled, specify `"steps"`, `"weight"`, or `"elapsedTime"` explicitly.
Elapsed-time reporting requires both time columns.

All routes tied on the selected metric are returned, even if their other
metrics differ. Each route reports its own weights and elapsed times.

Routes are numbered from zero by comparing their sequences of connection
IDs, element by element. Rows are sorted by `pathId`, then `step`.

Unknown IDs or nodes with no route between them produce no rows. The
start and end must differ. Self-connections are ignored. Weights must
be non-null, finite, and non-negative.

There is no limit on route length or the number of tied routes returned.
Finding many tied routes can take a long time and use substantial memory.

The first example uses this table:

| edgeId | source | target |
| --- | --- | --- |
| E1 | A | B |
| E2 | A | C |
| E3 | B | D |
| E4 | C | D |
| E5 | D | E |

By default, the method finds routes from source to target with the fewest
connections. Two routes from A to E tie at three connections each:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each connection's source node ID.

###### targetColumn

`string`

The name of the column containing each connection's target node ID.

###### edgeId

`string`

The name of the column uniquely identifying each connection (edge).

###### start

`string` \| `number` \| `bigint`

The starting node ID.

###### end

`string` \| `number` \| `bigint`

The ending node ID, which must differ from `start`.

###### options?

An optional object with direction, time, and result configuration.

###### decimals?

`number`

Nonnegative decimal places for cumulative weights. Defaults to no rounding.

###### direction?

`"outgoing"` \| `"incoming"` \| `"both"`

The direction in which to follow connections. Defaults to `"outgoing"`.

###### elapsedTime?

`boolean`

Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.

###### endTimeColumn?

`string`

The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.

###### minGapMs?

`number`

The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.

###### minimize?

`"weight"` \| `"steps"` \| `"elapsedTime"`

The metric used to select optimal routes: `"steps"`, `"weight"`, or `"elapsedTime"`. Defaults to `"weight"` when only `weight` is enabled, `"elapsedTime"` when only elapsed-time reporting is enabled, and `"steps"` when neither is enabled. Required when both are enabled. `"steps"` is always available; the other metrics require their corresponding options.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### startTimeColumn?

`string`

The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.

###### strictOrdering?

`boolean`

Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.

###### weight?

`string`

The name of the numeric column used as the cost of each connection. Adds `total`, the cumulative sum of those costs. If omitted, no `total` column is generated.

###### Returns

[`SimpleTable`](#simpletable)

The table of route connections with optional cumulative `total` and `elapsedTimeMs` metrics, so methods can be chained.

###### Examples

```ts
await connections
  .shortestPath("source", "target", "edgeId", "A", "E")
  .log();
```

| pathId | step | weight | edgeId | source | target |
| ---: | ---: | ---: | --- | --- | --- |
| 0 | 1 | 1 | E1 | A | B |
| 0 | 2 | 1 | E3 | B | D |
| 0 | 3 | 1 | E5 | D | E |
| 1 | 1 | 1 | E2 | A | C |
| 1 | 2 | 1 | E4 | C | D |
| 1 | 3 | 1 | E5 | D | E |

For an input without connection IDs, use `addId()` first:

| source | target |
| --- | --- |
| A | B |
| B | E |

The generated IDs identify the connections in the result:

```ts
await unnumberedConnections
  .addId("edgeId", { prefix: "edge-" })
  .shortestPath("source", "target", "edgeId", "A", "E")
  .log();
```

| pathId | step | weight | source | target | edgeId |
| ---: | ---: | ---: | --- | --- | --- |
| 0 | 1 | 1 | A | B | edge-0 |
| 0 | 2 | 1 | B | E | edge-1 |

The next two examples each start with these flights. The direct flight
takes ten minutes; the route through B and D takes three:

| flightId | origin | destination | minutes |
| --- | --- | --- | ---: |
| F1 | A | E | 10 |
| F2 | A | B | 1 |
| F3 | B | D | 1 |
| F4 | D | E | 1 |

With `weight: "minutes"`, the route with the shortest travel time is
chosen:

```ts
await flights
  .shortestPath("origin", "destination", "flightId", "A", "E", {
    weight: "minutes",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | minutes |
| ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
| 0 | 1 | 1 | 1 | F2 | A | B | 1 |
| 0 | 2 | 1 | 2 | F3 | B | D | 1 |
| 0 | 3 | 1 | 3 | F4 | D | E | 1 |

Without the `weight` option, the direct flight is shortest because it
uses only one connection:

```ts
await flights
  .shortestPath("origin", "destination", "flightId", "A", "E")
  .log();
```

| pathId | step | weight | flightId | origin | destination | minutes |
| ---: | ---: | ---: | --- | --- | --- | ---: |
| 0 | 1 | 1 | F1 | A | E | 10 |

With time options, the cheaper route through B is ruled out because F2
leaves before F1 arrives. The route through C meets the one-hour minimum
gap:

| flightId | origin | destination | departureTime | arrivalTime | cost |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 1 |
| F2 | B | E | 2025-01-01 09:00 | 2025-01-01 10:00 | 1 |
| F3 | A | C | 2025-01-01 08:00 | 2025-01-01 09:00 | 2 |
| F4 | C | E | 2025-01-01 10:00 | 2025-01-01 11:00 | 2 |

```ts
await scheduledFlights
  .shortestPath("origin", "destination", "flightId", "A", "E", {
    startTimeColumn: "departureTime",
    endTimeColumn: "arrivalTime",
    minGapMs: 60 * 60 * 1000,
    weight: "cost",
  })
  .log();
```

| pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 2 | 2 | F3 | A | C | 2025-01-01 08:00:00 | 2025-01-01 09:00:00 | 2 |
| 0 | 2 | 2 | 4 | F4 | C | E | 2025-01-01 10:00:00 | 2025-01-01 11:00:00 | 2 |

With `direction: "incoming"`, connections are followed from target to
source. The original source and target values remain unchanged. For
this input:

| edgeId | source | target |
| --- | --- | --- |
| F1 | A | B |

```ts
await reverseExample
  .shortestPath("source", "target", "edgeId", "B", "A", {
    direction: "incoming",
  })
  .log();
```

| pathId | step | weight | edgeId | source | target |
| ---: | ---: | ---: | --- | --- | --- |
| 0 | 1 | 1 | F1 | A | B |

For the next three examples, `flights` contains these rows, with departure
and arrival stored as timestamps on the same day:

| flightId | origin | destination | departure | arrival | price |
| --- | --- | --- | --- | --- | ---: |
| F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
| F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
| F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |
| F4 | A | D | 2025-01-01 09:00 | 2025-01-01 09:30 | 60 |
| F5 | D | C | 2025-01-01 10:30 | 2025-01-01 11:00 | 80 |

Find the fastest journey from A to C, including layovers:

```ts
await flights
  .shortestPath("origin", "destination", "flightId", "A", "C", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
  })
  .log();
```

| pathId | step | weight | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 1 | 1800000 | F4 | A | D | 2025-01-01 09:00:00 | 2025-01-01 09:30:00 | 60 |
| 0 | 2 | 1 | 7200000 | F5 | D | C | 2025-01-01 10:30:00 | 2025-01-01 11:00:00 | 80 |

The route through D takes two hours (7,200,000 milliseconds), including
a one-hour layover. The direct flight takes three hours.

Find the fastest journey while also adding up its price:

```ts
await flights
  .shortestPath("origin", "destination", "flightId", "A", "C", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
    minimize: "elapsedTime",
  })
  .log();
```

| pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 60 | 60 | 1800000 | F4 | A | D | 2025-01-01 09:00:00 | 2025-01-01 09:30:00 | 60 |
| 0 | 2 | 80 | 140 | 7200000 | F5 | D | C | 2025-01-01 10:30:00 | 2025-01-01 11:00:00 | 80 |

Use `minimize: "weight"` to find the cheapest journey instead.
All ties on the chosen metric are returned.

Choose the fewest flights while still reporting price and elapsed time.
The direct flight takes one step, although the route through D is faster:

```ts
await flights
  .shortestPath("origin", "destination", "flightId", "A", "C", {
    startTimeColumn: "departure",
    endTimeColumn: "arrival",
    minGapMs: 60 * 60 * 1000,
    elapsedTime: true,
    weight: "price",
    minimize: "steps",
  })
  .log();
```

| pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
| ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
| 0 | 1 | 120 | 120 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |

```ts
await table.shortestPath("from", "to", "id", "A", "B", { weight: "cost", decimals: 2 }).log();
```

##### topologicalSort()

> **topologicalSort**(`sourceColumn`, `targetColumn`, `options?`): [`SimpleTable`](#simpletable)

Defined in: [src/class/SimpleTable.ts:3609](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L3609)

Orders nodes so each prerequisite comes before the nodes that depend on
it. Each input row means the source node must come before the target
node. For example, A → B means A must come before B.

The result has `node`, `componentId`, and `order` columns, sorted by
`componentId`, then `order`. Nodes connected directly or through other
nodes belong to the same group, ignoring connection direction.
Groups are numbered from zero, with the group containing the smallest
node ID first.

Within each group, `order` starts at one. When several nodes are ready,
the method chooses the smallest node ID first: numeric order for numbers
and character order for strings. All nodes in the source and target
columns are included.

If dependencies form a loop, there is no valid order and the method
throws an error. A node depending on itself also causes an error. An
empty input produces no rows.

For this example, we start with these connections:

| source | target |
| --- | --- |
| A | B |
| B | C |
| D | C |

A must come before B, and both B and D must come before C:

###### Parameters

###### sourceColumn

`string`

The name of the column containing each prerequisite node ID.

###### targetColumn

`string`

The name of the column containing each dependent node ID.

###### options?

An optional object with result configuration.

###### outputTable?

`string` \| `boolean`

If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.

###### Returns

[`SimpleTable`](#simpletable)

The result table, so methods can be chained.

###### Examples

```ts
await table
  .topologicalSort("source", "target")
  .log();
```

| node | componentId | order |
| --- | ---: | ---: |
| A | 0 | 1 |
| B | 0 | 2 |
| D | 0 | 3 |
| C | 0 | 4 |

C comes last because it depends on both B and D. A comes before D
because both are initially ready and A has the smaller ID. After A,
B is ready and comes before D for the same reason.

With two independent groups, each has its own order starting at one.
This example starts with different data:

| source | target |
| --- | --- |
| A | D |
| B | C |

```ts
await table
  .topologicalSort("source", "target")
  .log();
```

| node | componentId | order |
| --- | ---: | ---: |
| A | 0 | 1 |
| D | 0 | 2 |
| B | 1 | 1 |
| C | 1 | 2 |

#### Importing Data

##### insertRows()

> **insertRows**(`rows`): `this`

Defined in: [src/class/SimpleTable.ts:1529](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1529)

Inserts rows, provided as an array of JavaScript objects, into the table.

###### Parameters

###### rows

`object`[]

An array of objects, where each object represents a row to be inserted and its properties correspond to column names.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Insert new rows into the table
const newRows = [
  { letter: "c", number: 3 },
  { letter: "d", number: 4 }
];
await table.insertRows(newRows).log();
```

##### insertTables()

> **insertTables**(`tables`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1560](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1560)

Inserts all rows from one or more other tables into this table. If tables do not have the same columns, an error will be thrown unless the `unifyColumns` option is set to `true`.

###### Parameters

###### tables

[`SimpleTable`](#simpletable) \| [`SimpleTable`](#simpletable)[]

The name(s) of the table(s) or SimpleTable instance(s) from which rows will be inserted.

###### options?

An optional object with configuration options:

###### unifyColumns?

`boolean`

A boolean indicating whether to unify the columns of the tables. If `true`, missing columns in a table will be filled with `NULL` values. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Insert all rows from 'tableB' into 'tableA'.
await tableA.insertTables("tableB").log();
```

```ts
// Insert all rows from 'tableB' and 'tableC' into 'tableA'.
await tableA.insertTables(["tableB", "tableC"]).log();
```

```ts
// Insert rows from multiple tables, unifying columns. Missing columns will be filled with NULL.
await tableA.insertTables(["tableB", "tableC"], { unifyColumns: true }).log();
```

##### loadArray()

> **loadArray**(`rows`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:500](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L500)

Loads an array of JavaScript objects into the table. Types are inferred for
numbers, bigints, strings, booleans, and Date values. Array and object cells
require an explicit supported type in columnTypes. Types can also be
specified for scalar columns instead of inferred from their values.
Inferred bigints use signed 64-bit `BIGINT`; values outside that range throw
when written instead of wrapping.

JavaScript `Date` values are inferred as DuckDB `TIMESTAMP` values. Their
instant is preserved, but JavaScript `Date` does not retain the timezone or
offset originally used to construct it.

Declare `JSON` for general nested data, `FLOAT[n]` for a fixed-size float
vector, or `GEOMETRY('EPSG:4326')` for GeoJSON geometries in WGS84.

###### Parameters

###### rows

`object`[]

An array of objects, where each object represents a row and its properties represent columns.

###### options?

Options for loading the array, captured when called.

###### columnTypes?

\{\[`key`: `string`\]: `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| `"date"` \| `"VARCHAR"` \| `"BIGINT"` \| `"DOUBLE"` \| `"json"` \| `"DATE"` \| `"TIMESTAMP"` \| `"TIME"` \| `"TIMESTAMP WITH TIME ZONE"` \| `"integer"` \| `` `float[${number}]` `` \| `` `FLOAT[${number}]` `` \| `"float"` \| `"time"` \| `"datetime"` \| `"datetimeTz"` \| `"double"` \| `"varchar"` \| `"timestamp"` \| `"timestamp with time zone"` \| `"JSON"` \| `"INTEGER"` \| `"BOOLEAN"` \| `"GEOMETRY('EPSG:4326')"` \| `"geometry('EPSG:4326')"`; \}

Types for specific columns. Required for array and object cells; omitted scalar columns are inferred, and all-null columns default to VARCHAR. Values must be compatible with the selected type without losing information.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load scalar columns without columnTypes; strings and numbers are inferred.
const data = [
  { letter: "a", number: 1 },
  { letter: "b", number: 2 }
];
await table.loadArray(data).log();
```

```ts
// Choose a numeric type when all-null values provide nothing to infer.
await table.loadArray(
  [{ name: "A", value: null }, { name: "B", value: null }],
  { columnTypes: { value: "DOUBLE" } },
).log();
```

```ts
// Store the Date as a UTC timestamp with JavaScript's millisecond precision.
// The original -04:00 offset is not retained.
await table.loadArray([{
  observedAt: new Date("2024-04-07T13:00:00-04:00"),
}]).log();
```

```ts
// Declare JSON to load nested objects and variable-length arrays directly.
await table.loadArray([{
  name: "Station",
  metadata: { active: true, tags: ["weather", "urban"] },
  measurements: [1, 2.5, null],
}], { columnTypes: { metadata: "JSON", measurements: "JSON" } }).log();
```

```ts
// Declare FLOAT[3] to store each three-element array as a fixed-size vector.
await table.loadArray([{ vector: [1, 2, 3] }], {
  columnTypes: { vector: "FLOAT[3]" },
}).log();
```

```ts
// Declare a geometry type to store WGS84 GeoJSON as a spatial column.
await table.loadArray([{
  name: "Montreal",
  geom: { type: "Point", coordinates: [-73.57, 45.50] },
}], { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } }).log();
```

##### loadData()

> **loadData**(`files`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:627](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L627)

Loads data from one or more local or remote files into the table.
Supported file formats include CSV, JSON, Parquet, and Excel.

With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### files

`string` \| `string`[]

The path(s) or URL(s) of the file(s) containing the data to be loaded.

###### options?

An optional object with configuration options:

###### allText?

`boolean`

A boolean indicating whether all columns should be treated as text. Applicable to CSV files. Defaults to `false`.

###### autoDetect?

`boolean`

A boolean indicating whether to automatically detect the data format. Defaults to `true`.

###### columns?

`string`[]

An array of column names to load. A nonempty array keeps only the listed columns, which can reduce memory usage and improve load times. Combining a nonempty list with Excel files throws an error. If an invalid column name is provided, DuckDB will throw its native error. An empty array behaves the same as omitting the option (loads all columns).

###### columnTypes?

\{\[`key`: `string`\]: `string`; \}

Maps column names to their expected data types. Excel ignores this option. Use `loadGeoData()` for geometry types.

###### compression?

`"none"` \| `"gzip"` \| `"zstd"`

The compression type of the file. Applicable to CSV files. Defaults to `none`.

###### conditions?

`string`

A SQL `WHERE` clause expression, without the `WHERE` keyword, to filter source rows before applying `limit`. Can reference source columns excluded from `columns`.

###### delim?

`string`

The delimiter used in the file. Applicable to CSV and DSV files. By default, the delimiter is inferred.

###### encoding?

`string`

The encoding of the file. Applicable to CSV files. Defaults to `utf-8`.

###### fileType?

`"json"` \| `"csv"` \| `"dsv"` \| `"parquet"` \| `"excel"`

The type of file to load ("csv", "dsv", "json", "parquet", "excel"). Defaults to being inferred from the file extension.

###### header?

`boolean`

A boolean indicating whether the file has a header row. Applicable to CSV files. Defaults to `true`.

###### ignoreErrors?

`boolean`

If `true`, parsing errors encountered will be ignored, and rows with errors will be skipped. Defaults to `false`.

###### includeFilename?

`boolean`

Set to `true` to expose the source path in a `filename` column for CSV, DSV, JSON, and Parquet files. If `columns` is nonempty, include `"filename"` in that list to keep it. Defaults to `false`.

###### jsonFormat?

`"array"` \| `"unstructured"` \| `"newlineDelimited"`

The format of JSON files ("unstructured", "newlineDelimited", "array"). By default, the format is inferred.

###### limit?

`number`

A number indicating the maximum number of matching rows to load, after applying `conditions` if provided. Defaults to all matching rows.

###### nullPadding?

`boolean`

If `true`, when a row has fewer columns than expected, the remaining columns on the right will be padded with `NULL` values. Defaults to `false`.

###### records?

`boolean`

A boolean indicating whether each line in a newline-delimited JSON file represents a record. Applicable to JSON files. By default, it's inferred.

###### sheet?

`string`

A string indicating a specific sheet to import from an Excel file. By default, the first sheet is imported.

###### skip?

`number`

The number of lines to skip at the beginning of the file. Applicable to CSV files. Defaults to `0`.

###### strict?

`boolean`

If `true`, an error will be thrown when encountering any issues. If `false`, structurally incorrect files will be parsed tentatively. Defaults to `true`.

###### unifyColumns?

`boolean`

A boolean indicating whether to unify columns across multiple files when their structures differ. Missing columns will be filled with `NULL` values. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load data from a single local CSV file
await table.loadData("./some-data.csv").log();
```

```ts
// Load data from a remote Parquet file
await table.loadData("https://some-website.com/some-data.parquet").log();
```

```ts
// Load data from multiple local JSON files
await table.loadData([
  "./some-data1.json",
  "./some-data2.json",
  "./some-data3.json"
]).log();
```

```ts
// Load multiple CSV files and unify columns that differ between files
await table.loadData("./data/*.csv", { unifyColumns: true }).log();
```

```ts
// Keep the source filename when loading multiple files
await table
  .loadData("./data/*.csv", { includeFilename: true })
  .log();
```

```ts
// Load only specific columns from a CSV file
await table.loadData("./employees.csv", { columns: ["name", "salary"] }).log();
```

```ts
// Cast salary and load up to 100 matching employee names
await table
  .loadData("./employees.parquet", {
    columnTypes: { salary: "DOUBLE" },
    conditions: "salary > 100000",
    columns: ["name"],
    limit: 100,
  })
  .log();
```

##### loadFilePaths()

> **loadFilePaths**(`patterns`): `this`

Defined in: [src/class/SimpleTable.ts:683](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L683)

Loads the absolute paths of local files that match one or more glob patterns
into a single `path` column. Use `*` to match within one folder and `**` to
search at any depth.

Relative patterns start from the current working directory when you call
this method. For example, if you run your script from `/project`,
`./documents/*.pdf` searches `/project/documents`.

###### Parameters

###### patterns

`string` \| `string`[]

A local glob pattern or an array of local glob patterns.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
await table.loadFilePaths("./documents/*.pdf").log();
```

```ts
// Find all files under documents and JPGs directly inside photos.
await table.loadFilePaths(["./documents/**", "./photos/*.jpg"]).log();
```

##### loadHtmlTable()

> **loadHtmlTable**(`url`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:733](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L733)

Loads a simple HTML table from a web page. A first row made entirely of
`<th>` cells supplies the column names. Data rows are loaded as strings.

Provide `columns` to rename the headers or load a table whose first row
contains data. The number of names must match the number of cells per row.

###### Parameters

###### url

`string`

The HTTP or HTTPS URL of the web page.

###### options?

Options for choosing the table and naming its columns.

###### columns?

`string`[]

Custom column names. Required when the table has no header row.

###### id?

`string`

The HTML `id` of a table or an element containing tables. A table with this ID is selected at index `0`.

###### index?

`number`

The zero-based table index within the page or the element selected by `id`. Defaults to `0`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load the first table on the page.
await table.loadHtmlTable("https://example.com/results").log();
```

```ts
// Load the second table on the page.
await table.loadHtmlTable("https://example.com/results", { index: 1 }).log();
```

```ts
// Load the table with this HTML ID.
await table.loadHtmlTable("https://example.com/results", { id: "results-table" }).log();
```

```ts
// Load the second table in the section and name its columns.
await table
  .loadHtmlTable("https://example.com/results", {
    id: "results-section",
    index: 1,
    columns: ["city", "population"],
  })
  .log();
```

##### loadSample()

> **loadSample**(`sample`): `this`

Defined in: [src/class/SimpleTable.ts:1590](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1590)

Fetches sample data from the simple-data-analysis-core GitHub repository.

###### Parameters

###### sample

`"fires"` \| `"recipes"` \| `"temperatures"` \| `"temperaturesCities"` \| `"canada"` \| `"firesGeo"`

The name of the sample to load.

Tabular data:
- "fires": [firesCanada2023.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/firesCanada2023.csv)
- "recipes": [recipes.parquet](https://github.com/nshiab/simple-data-analysis-core/raw/refs/heads/main/test/data/files/recipes.parquet)
- "temperatures": [dailyTemperatures.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/data/files/dailyTemperatures.csv)
- "temperaturesCities": [cities.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/data/files/cities.csv)

Geospatial data:
- "canada": [CanadianProvincesAndTerritories.json](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/CanadianProvincesAndTerritories.json)
- "firesGeo": [firesCanada2023.geojson](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/firesCanada2023.geojson)

###### Returns

`this`

###### Example

```ts
// Load the fires sample data
await table.loadSample("fires").log();
```

##### loadStatCanData()

> **loadStatCanData**(`pid`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:774](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L774)

Downloads a complete Statistics Canada table and loads it into this table.

Results are cached as Parquet files in `.sda-cache/statcan` by default.
Cached data does not expire unless a TTL is provided.

###### Parameters

###### pid

`string`

The Statistics Canada Product ID. Eight-digit PIDs, ten-digit view PIDs, and hyphenated table identifiers are accepted.

###### options?

Optional retrieval and cache settings.

###### cache?

`boolean`

Whether to read and write the cache. Defaults to `true`.

###### lang?

`"en"` \| `"fr"`

The language of the table data. Defaults to `"en"`.

###### ttl?

`number`

Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the entry reaches that age.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
await sdb
  .newTable("population")
  .loadStatCanData("17-10-0005-01")
  .filter("GEO = 'Canada'")
  .log();
```

```ts
// Refresh French data when the cached table is at least one day old.
await table
  .loadStatCanData("17-10-0005", {
    lang: "fr",
    ttl: 24 * 60 * 60,
  })
  .log();
```

##### loadYahooFinanceData()

> **loadYahooFinanceData**(`symbol`, `startDate`, `endDate`, `interval`): `this`

Defined in: [src/class/SimpleTable.ts:842](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L842)

Downloads historical market data from Yahoo Finance and loads it into this
table as `datetime`, `open`, `high`, `low`, `close`, `adjustedClose`, and
`volume` columns. `datetime` contains Yahoo's timestamps as JavaScript
`Date` values. Unavailable values are preserved as `null`.

All range boundaries are evaluated in UTC. Use ISO date-time strings ending
in `Z`. Yahoo trading sessions may occur on a different UTC date from their
exchange-local date, so choose the range appropriate for the market and
interval. Avoid numeric constructors such as `new Date(2025, 2, 15)`, which
use the runtime's local timezone.

This method uses an undocumented Yahoo Finance endpoint and is not
affiliated with or endorsed by Yahoo. It is provided for educational,
research, and journalistic purposes. Before using it, review Yahoo's terms
and any applicable data-provider restrictions.

###### Parameters

###### symbol

`string`

The stock or index symbol, such as `"AAPL"` or `"^GSPTSE"`.

###### startDate

`Date`

The inclusive UTC start of the requested range.

###### endDate

`Date`

The inclusive UTC end of the requested range. The UTC day,
hour, or minute containing this instant is included, according to
`interval`.

###### interval

`"1d"` \| `"1h"` \| `"1m"`

The interval between observations: daily, hourly, or every
minute.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Request daily observations using explicit UTC boundaries.
await table
  .loadYahooFinanceData(
    "^GSPTSE",
    new Date("2025-03-01T00:00:00Z"),
    new Date("2025-03-15T00:00:00Z"),
    "1d",
  )
  .log();
```

```ts
// Include the UTC hours from 13:00 through 16:00.
await table
  .loadYahooFinanceData(
    "AAPL",
    new Date("2025-03-14T13:00:00Z"),
    new Date("2025-03-14T16:00:00Z"),
    "1h",
  )
  .log();
```

###### Throws

If either date is invalid or `endDate` is before `startDate`.

###### Throws

If Yahoo rejects the request or returns no data.

###### See

 - https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html
 - https://help.yahoo.com/kb/finance/SLN2310.html

#### Logging

##### log()

> **log**(`options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9671](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9671)

Logs up to a specified number of rows from the table to the console. By default, the first 10 rows are logged.
You can optionally log the column types and filter the data based on conditions.
The footer reports the total number of matching rows and, only when some rows
are omitted, the number actually shown (for example, `100 rows in total / showing 15 rows`).
SQL dates and timestamps retain their native precision for display, including
temporal infinities. Lists and objects are stringified using the same nested
representations as `getData()`, then truncated according to `charsToLog`.
Unsafe top-level large integers throw, just as with `getData()`.
Type annotations describe the SQL type and the JavaScript extraction type
before display formatting; nulls do not determine the column's annotation.
Colors reflect the SQL value's meaning, so exact decimal strings use numeric
coloring. Column width is independent of the content truncation budget.

With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### options?

`number` \| `"all"` \| \{ `conditions?`: `string`; `count?`: `number` \| `"all"`; `types?`: `boolean`; \} = `{}`

Either the number of rows to log (a specific number or `"all"`) or an object with configuration options:

`number`

***

`"all"`

***

###### Type Literal

\{ `conditions?`: `string`; `count?`: `number` \| `"all"`; `types?`: `boolean`; \}

Either the number of rows to log (a specific number or `"all"`) or an object with configuration options:

###### conditions?

`string`

A SQL `WHERE` clause condition to filter the data before logging. Defaults to no condition.

###### count?

`number` \| `"all"`

The maximum number of rows to log. Defaults to 10 or the value set in the SimpleDB instance. Use `"all"` to log all rows.

###### types?

`boolean`

Whether to log the column types along with the data. Defaults to the value set in the SimpleDB instance.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Examples

```ts
// Log the first 10 rows (default behavior)
await table.log();
```

```ts
// Log the first 50 rows
await table.log(50);
```

```ts
// Log all rows
await table.log("all");
```

```ts
// Log the first 20 rows and include column types
await table.log({ count: 20, types: true });
```

```ts
// Log rows where 'status' is 'active' (using JS syntax for conditions)
await table.log({ conditions: `status === 'active'` });
```

##### logBottom()

> **logBottom**(`count?`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9974](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9974)

Logs the bottom `n` rows of the table to the console. By default, the last row will be returned first. To preserve the original order, use the `originalOrder` option.

Uses the same precision-preserving temporal display, nested stringification,
numeric coloring, and `charsToLog` truncation as `log()`. Unsafe top-level
large integers throw, just as with `getData()`.

###### Parameters

###### count?

`number`

The number of rows to log from the bottom of the table. Defaults to the table's `rowsToLog` option if not specified.

###### options?

An optional object with logging preferences.

###### originalOrder?

`boolean`

If true, the rows are displayed in their original order (top to bottom). Defaults to false.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Examples

```ts
// Log bottom rows with default count (uses table's rowsToLog option)
await table.logBottom();
```

```ts
// Log the last 10 rows (displayed with last row first)
await table.logBottom(10);
```

```ts
// Log the last 5 rows in original order (top to bottom)
await table.logBottom(5, { originalOrder: true });
```

##### logColumns()

> **logColumns**(`options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9916](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9916)

Logs the columns in the table to the console. You can optionally include their data types.

###### Parameters

###### options?

An optional object with configuration options:

###### types?

`boolean`

If `true`, logs the column names along with their data types. Defaults to `false`.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the columns.

###### Examples

```ts
// Log only the column names
await table.logColumns();
```

```ts
// Log column names along with their types
await table.logColumns({ types: true });
```

##### logDescription()

> **logDescription**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9723](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9723)

Logs descriptive information about the columns in the table to the console. This includes details such as data types, number of null values, and number of distinct values for each column.
It internally calls the `getDescription` method to retrieve the descriptive statistics.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Example

```ts
// Log descriptive information for all columns in the table
await table.logDescription();
```

##### logExtent()

> **logExtent**(`column`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9991](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9991)

Logs the extent (minimum and maximum values) of a numeric column to the console.

###### Parameters

###### column

`string`

The name of the numeric column for which to log the extent.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table, so methods can be chained.

###### Example

```ts
// Log the extent of the 'price' column
await table.logExtent("price");
```

##### logProjections()

> **logProjections**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9771](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9771)

Logs the projections of the geospatial data (if any) to the console.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the projections.

###### Example

```ts
// Log the geospatial projections of the table
await table.logProjections();
```

##### logRowCount()

> **logRowCount**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9938](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9938)

Logs the total number of rows in the table to the console.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the row count.

###### Example

```ts
// Log the total number of rows in the table
await table.logRowCount();
```

##### logTypes()

> **logTypes**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9801](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9801)

Logs the types of all columns in the table to the console.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the column types.

###### Example

```ts
// Log the data types of all columns in the table
await table.logTypes();
```

##### logUniques()

###### Call Signature

> **logUniques**(`column`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9830](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9830)

Logs a column's sorted unique values as an array without modifying the table.
If your terminal's runtime truncates the array, use `stringify` to see every value.
Pass an array of column names to display unique combinations as a table with
the same options and defaults as `log()` instead.

###### Parameters

###### column

`string`

The name of the column whose unique values will be logged.

###### options?

An optional object with configuration options:

###### stringify?

`boolean`

If `true`, logs the values as complete formatted JSON. Defaults to `false`. Only available with a column name, not an array of column names.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the unique values.

###### Examples

```ts
// Logs unique values for the column "name"
await table.logUniques("name");
```

```ts
// Logs unique values for the column "name" and stringifies them
await table.logUniques("name", { stringify: true });
```

###### Call Signature

> **logUniques**(`column`, `options?`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:9870](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L9870)

Logs unique combinations as a table without modifying the source table.
Combinations are sorted in ascending order by the columns in the order provided.
An array containing one column also produces a table.
Accepts the same options and defaults as `log()`, including a default of 10 rows
unless configured otherwise. The `stringify` option is only available when
passing a column name as a string.

With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### column

`string`[]

A non-empty array of column names whose unique combinations will be logged.

###### options?

`number` \| `"all"` \| \{ `conditions?`: `string`; `count?`: `number` \| `"all"`; `types?`: `boolean`; \}

The number of rows to log, `"all"`, or an object with the same configuration options as `log()`:

`number`

***

`"all"`

***

###### Type Literal

\{ `conditions?`: `string`; `count?`: `number` \| `"all"`; `types?`: `boolean`; \}

The number of rows to log, `"all"`, or an object with the same configuration options as `log()`:

###### conditions?

`string`

A SQL `WHERE` clause condition using the selected columns to filter the combinations before logging.

###### count?

`number` \| `"all"`

The maximum number of combinations to log. Defaults to 10 or the table's `rowsToLog` setting. Use `"all"` to log all combinations.

###### types?

`boolean`

Whether to include column types. Defaults to the table's `typesToLog` setting.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the SimpleTable instance after logging the unique combinations.

###### Examples

```ts
// Log unique combinations of start and end years as a table
await table.logUniques(["yearStart", "yearEnd"]);
```

```ts
// Log up to 20 combinations with their column types
await table.logUniques(["yearStart", "yearEnd"], { count: 20, types: true });
```

```ts
// Log all combinations where the start year is at least 2020
await table.logUniques(["yearStart", "yearEnd"], {
  count: "all",
  conditions: "yearStart >= 2020",
});
```

#### Other

##### charsToLog

> **charsToLog**: `number` \| `undefined`

Defined in: [src/class/Simple.ts:32](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L32)

The maximum number of characters to display for text and stringified nested cells, including the truncation marker. This does not control column width. Set to Infinity to show the entire text.

###### Example

```ts
const sdb = new SimpleDB({ charsToLog: 150 });
await sdb.newTable().loadArray([{ text: "x".repeat(200) }]).log();
```

###### Default Value

`75`

###### Inherited from

`Simple.charsToLog`

##### connection

> **connection**: `DuckDBConnection`

Defined in: [src/class/Simple.ts:40](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L40)

A connection to a DuckDB database.

###### Inherited from

`Simple.connection`

##### db

> **db**: `DuckDBInstance`

Defined in: [src/class/Simple.ts:36](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L36)

A DuckDB database instance.

###### Inherited from

`Simple.db`

##### defaultTableName

> **defaultTableName**: `boolean`

Defined in: [src/class/Simple.ts:46](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L46)

A flag indicating if the table name was assigned by default.

###### Default Value

`false`

###### Inherited from

`Simple.defaultTableName`

##### rowsToLog

> **rowsToLog**: `number`

Defined in: [src/class/Simple.ts:14](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L14)

The number of rows to display when logging a table.

###### Default Value

`10`

###### Inherited from

`Simple.rowsToLog`

##### runQuery

> **runQuery**: (`query`, `connection`, `returnData`, `options`) => `Promise`\<`object`[] \| `null`\>

Defined in: [src/class/Simple.ts:73](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L73)

A function for running SQL queries. Subclasses can wrap this seam to observe
execution while forwarding every argument. To run custom SQL, use
`SimpleDB.customQuery()` instead.

###### Parameters

###### query

`string`

The exact SQL statement to execute.

###### connection

`DuckDBConnection`

The DuckDB connection that executes the statement.

###### returnData

`boolean`

Whether to convert and return result rows.

###### options

Error-attribution, binding, and observability options.

###### explainSQL

`boolean`

Whether to log a supported DuckDB query plan before execution.

###### logSQL

`boolean`

Whether to log the SQL immediately before execution.

###### method

`string` \| `null`

The SDA method responsible for the query, when available.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

The method arguments recorded for error attribution.

###### table?

`string` \| `null`

The table associated with returned values and warnings.

###### values?

`DuckDBValue`[]

Data values bound to placeholders in the SQL statement.

###### Returns

`Promise`\<`object`[] \| `null`\>

The converted rows when requested, otherwise `null`.

###### Example

```ts
const original = table.runQuery;
table.runQuery = (query, connection, returnData, options) => {
  console.log(query);
  return original(query, connection, returnData, options);
};
```

###### Inherited from

`Simple.runQuery`

##### typesToLog

> **typesToLog**: `boolean`

Defined in: [src/class/Simple.ts:20](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L20)

A flag indicating whether to include data types when logging a table.

###### Default Value

`false`

###### Inherited from

`Simple.typesToLog`

#### Properties

##### indexes

> **indexes**: (\{ `column`: `string`; `kind`: `"vss"`; `name`: `string`; `options`: \{ `efConstruction?`: `number`; `efSearch?`: `number`; `M?`: `number`; \}; \} \| \{ `idColumn`: `string`; `kind`: `"fts"`; `name`: `string`; `options`: \{ `ignore?`: `string`; `lower?`: `boolean`; `stemmer?`: `string`; `stopwords?`: `string`; `stripAccents?`: `boolean`; \}; `textColumn`: `string`; \})[]

Defined in: [src/class/SimpleTable.ts:254](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L254)

The definitions of the indexes belonging to the table, if any. Do not
mutate this array directly.

###### Example

```ts
console.log(table.indexes);
// [{ kind: "vss", name: "vss_cosine_index_articles", ... }]
```

###### Default Value

`[]`

##### sdb

> **sdb**: [`SimpleDB`](#simpledb)

Defined in: [src/class/SimpleTable.ts:292](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L292)

The SimpleDB instance that created this table.

##### name

###### Get Signature

> **get** **name**(): `string`

Defined in: [src/class/SimpleTable.ts:239](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L239)

Name of the table in the database.

###### Example

```ts
console.log(table.name); // e.g., "employees"
```

###### Returns

`string`

#### Restructuring Data

##### longer()

> **longer**(`columns`, `namesTo`, `valuesTo`): `this`

Defined in: [src/class/SimpleTable.ts:2486](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2486)

Restructures this table by stacking (unpivoting) columns. This is useful for tidying up data from a wide format to a long format.

For example, given a table showing employee counts per department per year:

| Department | 2021 | 2022 | 2023 |
| :--------- | :--- | :--- | :--- |
| Accounting | 10   | 9    | 15   |
| Sales      | 52   | 75   | 98   |

We can restructure it by putting all year columns into a new column named `Year` and their corresponding employee counts into a new column named `Employees`.

The table will then look like this:

| Department | Year | Employees |
| :--------- | :--- | :-------- |
| Accounting | 2021 | 10        |
| Accounting | 2022 | 9         |
| Accounting | 2023 | 15        |
| Sales      | 2021 | 52        |
| Sales      | 2022 | 75        |
| Sales      | 2023 | 98        |

Choose two distinct new names, including when stacking columns that
will disappear from the result.

###### Parameters

###### columns

`string`[]

An array of strings representing the names of the columns to be stacked (unpivoted).

###### namesTo

`string`

The name of the new column that will contain the original column names (e.g., "Year").

###### valuesTo

`string`

The name of the new column that will contain the values from the stacked columns (e.g., "Employees").

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Restructure the table by stacking year columns into 'year' and 'employees'
await table.longer(["2021", "2022", "2023"], "year", "employees").log();
```

##### sort()

> **sort**(`order?`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1851](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1851)

Sorts the rows of the table based on specified column(s) and order(s).
If no columns are specified, all columns are sorted from left to right in ascending order.

Order-preserving transformations after a sort retain that order. Operations such as joins, grouping, aggregation, and sampling do not guarantee input order; chain `sort()` after them when deterministic output order matters.

###### Parameters

###### order?

\{\[`key`: `string`\]: `"asc"` \| `"desc"`; \} \| `null` = `null`

An object mapping column names to their sorting order: `"asc"` for ascending or `"desc"` for descending. If `null`, all columns are sorted ascendingly.

###### options?

An optional object with configuration options:

###### lang?

\{\[`key`: `string`\]: `string`; \}

An object mapping column names to language codes for collation (e.g., `{ column1: "fr" }`). See DuckDB Collations documentation for more details: https://duckdb.org/docs/sql/expressions/collations.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Sort all columns from left to right in ascending order
await table.sort().log();
```

```ts
// Sort 'column1' in ascending order
await table.sort({ column1: "asc" }).log();
```

```ts
// Sort 'column1' ascendingly, then 'column2' descendingly
await table.sort({ column1: "asc", column2: "desc" }).log();
```

```ts
// Sort 'column1' considering French accents
await table.sort({ column1: "asc" }, { lang: { column1: "fr" } }).log();
```

##### wider()

> **wider**(`namesFrom`, `valuesFrom`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2536](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2536)

Restructures this table by unstacking (pivoting) values, transforming data from a long format to a wide format.

For example, given a table showing employee counts per department per year:

| Department | Year | Employees |
| :--------- | :--- | :-------- |
| Accounting | 2021 | 10        |
| Accounting | 2022 | 9         |
| Accounting | 2023 | 15        |
| Sales      | 2021 | 52        |
| Sales      | 2022 | 75        |
| Sales      | 2023 | 98        |

Pivoting `Year` creates one column per year with the associated employee counts:

| Department | 2021 | 2022 | 2023 |
| :--------- | :--- | :--- | :--- |
| Accounting | 10   | 9    | 15   |
| Sales      | 52   | 75   | 98   |

Each combination of the pivot value and the remaining grouping columns
must identify at most one row. If several rows map to the same output
cell, pass `options.stat` to combine them or remove the duplicate rows.
A `NULL` pivot value does not create a column. Headers must be distinct
from one another and the remaining grouping columns, ignoring ASCII case.

###### Parameters

###### namesFrom

`string`

The name of the column containing the values that will be transformed into new column headers (e.g., "Year").

###### valuesFrom

`string`

The name of the column containing the values to be spread across the new columns (e.g., "Employees").

###### options?

An optional object with configuration options:

###### decimals?

`number`

Nonnegative decimal places for numeric pivot values. Defaults to no rounding.

###### stat?

`"min"` \| `"max"` \| `"count"` \| `"mean"` \| `"median"` \| `"sum"` \| `"first"`

The function applied to the rows for each pivot cell: `"sum"`, `"count"`, `"min"`, `"max"`, `"mean"`, `"median"`, or `"first"`. If omitted, each cell uses its source value and multiple rows for the same cell cause an error.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
await table.wider("Year", "Employees").log();
```

```ts
// Average sales when several rows map to the same cell, then round the result.
await table.wider("year", "sales", { stat: "mean", decimals: 2 }).log();
```

#### Selecting or Filtering Data

##### filter()

> **filter**(`conditions`): `this`

Defined in: [src/class/SimpleTable.ts:2182](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2182)

Filters rows from this table based on SQL conditions. Note that it's often faster to use the `removeRows` method for simple removals.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### conditions

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"column1 > 10 AND column2 = 'value'"`).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Keep only rows where the 'fruit' column is not 'apple'
await table.filter(`fruit != 'apple'`).log();
```

```ts
// Keep rows where 'price' is greater than 100 AND 'quantity' is greater than 0
await table.filter(`price > 100 && quantity > 0`).log(); // Using JS syntax
```

```ts
// Keep rows where 'category' is 'Electronics' OR 'Appliances'
await table.filter(`category === 'Electronics' || category === 'Appliances'`).log(); // Using JS syntax
```

```ts
// Keep rows where 'lastPurchaseDate' is on or after '2023-01-01'
await table.filter(`lastPurchaseDate >= '2023-01-01'`).log();
```

##### keepValues()

> **keepValues**(`columnsAndValues`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2258](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2258)

Keeps rows in this table that have specific values in specified columns, removing all other rows.
By default, a row must match every specified column.

###### Parameters

###### columnsAndValues

\{\[`key`: `string`\]: `unknown`; \}

An object where keys are column names and values are the specific values (or an array of values) to keep in those columns. Use `null` to keep rows where a column is `NULL`.

###### options?

Optional configuration for matching across columns.

###### match?

`"all"` \| `"any"`

Use `"all"` (default) to keep rows that match every specified column or `"any"` to keep rows that match at least one.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Keep only rows where 'job' is 'accountant' or 'developer', AND 'city' is 'Montreal'
await table.keepValues({ job: ["accountant", "developer"], city: "Montreal" }).log();
```

```ts
// Keep rows where 'job' is 'accountant' or 'developer', OR 'city' is 'Montreal'
await table.keepValues({ job: ["accountant", "developer"], city: "Montreal" }, { match: "any" }).log();
```

```ts
// Keep only rows where 'status' is 'active'
await table.keepValues({ status: "active" }).log();
```

```ts
// Keep only rows where 'status' is NULL
await table.keepValues({ status: null }).log();
```

##### keepValuesStat()

> **keepValuesStat**(`column`, `stat`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2310](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2310)

Keeps the full rows whose value in a column matches its minimum or maximum.
All tied rows are kept. Null values are ignored, so a group with only null
values in the target column contributes no rows.

###### Parameters

###### column

`string`

The column whose values are compared with the statistic.

###### stat

`"min"` \| `"max"`

Use `"min"` to keep the lowest values or `"max"` to keep the highest values.

###### options?

Optional configuration for grouping rows.

###### by?

`string` \| `string`[]

A column name or an array of column names to group by. If omitted, the statistic is computed across the whole table.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Keep the rows with the lowest price across the whole table.
await table.keepValuesStat("price", "min").log();
```

Keep the highest-spending year or tied years in each division.

**Input**

| division | year | spending |
| --- | ---: | ---: |
| Parks | 2022 | 120 |
| Parks | 2023 | 120 |
| Parks | 2024 | 95 |
| Transit | 2024 | 85 |

```ts
await table.keepValuesStat("spending", "max", { by: "division" }).log();
```

**Rows kept** (order may vary)

The Parks rows for 2022 and 2023 tie at 120, so the method keeps both.

| division | year | spending |
| --- | ---: | ---: |
| Parks | 2022 | 120 |
| Parks | 2023 | 120 |
| Transit | 2024 | 85 |

##### removeDuplicates()

> **removeDuplicates**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:2050](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2050)

Removes duplicate rows from this table, keeping only unique rows.
Note that the resulting data order might differ from the original.

###### Parameters

###### options?

An optional object with configuration options:

###### on?

`string` \| `string`[]

A column name or an array of column names to consider when identifying duplicates. If specified, duplicates are determined based only on the values in these columns. If omitted, all columns are considered.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Remove duplicate rows based on all columns
await table.removeDuplicates().log();
```

```ts
// Remove duplicate rows based only on the 'email' column
await table.removeDuplicates({ on: "email" }).log();
```

```ts
// Remove duplicate rows based on 'firstName' and 'lastName' columns
await table.removeDuplicates({ on: ["firstName", "lastName"] }).log();
```

##### removeMissing()

> **removeMissing**(`options?`): `this`

Defined in: [src/class/SimpleTable.ts:2093](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2093)

Removes rows with missing values from this table.
By default, missing values include SQL `NULL`, as well as string representations like `"NULL"`, `"null"`, `"NaN"`, `"undefined"`, and empty strings `""`.

###### Parameters

###### options?

An optional object with configuration options:

###### columns?

`string` \| `string`[]

A string or an array of strings specifying the columns to consider for missing values. If omitted, all columns are considered.

###### invert?

`boolean`

A boolean indicating whether to invert the condition. If `true`, only rows containing missing values will be kept. Defaults to `false`.

###### missingValues?

(`string` \| `number`)[]

An array of values to be treated as missing values instead of the default ones. Defaults to `["undefined", "NaN", "null", "NULL", ""]`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Remove rows with missing values in any column
await table.removeMissing().log();
```

```ts
// Remove rows with missing values only in 'firstName' or 'lastName' columns
await table.removeMissing({ columns: ["firstName", "lastName"] }).log();
```

```ts
// Keep only rows with missing values in any column
await table.removeMissing({ invert: true }).log();
```

```ts
// Remove rows where 'age' is missing or is equal to -1
await table.removeMissing({ columns: "age", missingValues: [-1] }).log();
```

##### removeRows()

> **removeRows**(`conditions`): `this`

Defined in: [src/class/SimpleTable.ts:2393](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2393)

Removes rows from this table based on SQL conditions. This method is similar to `filter()`, but removes rows instead of keeping them.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### conditions

`string`

The filtering conditions specified as a SQL `WHERE` clause (e.g., `"fruit = 'apple'"`).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Remove rows where the 'fruit' column is 'apple'
await table.removeRows(`fruit = 'apple'`).log();
```

```ts
// Remove rows where 'quantity' is less than 5
await table.removeRows(`quantity < 5`).log();
```

```ts
// Remove rows where 'price' is less than 100 AND 'quantity' is 0
await table.removeRows(`price < 100 && quantity === 0`).log(); // Using JS syntax
```

```ts
// Remove rows where 'category' is 'Electronics' OR 'Appliances'
await table.removeRows(`category === 'Electronics' || category === 'Appliances'`).log(); // Using JS syntax
```

##### removeValues()

> **removeValues**(`columnsAndValues`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2354](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2354)

Removes rows from this table that have specific values in specified columns.
By default, a row is removed if it matches at least one specified column.

###### Parameters

###### columnsAndValues

\{\[`key`: `string`\]: `unknown`; \}

An object where keys are column names and values are the specific values (or an array of values) to match in those columns. Include `null` to match `NULL` values in a column.

###### options?

Optional configuration for matching across columns.

###### match?

`"all"` \| `"any"`

Use `"any"` (default) to remove rows that match at least one specified column or `"all"` to remove rows that match every specified column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Remove rows where 'job' is 'accountant' or 'developer', OR 'city' is 'Montreal'
await table.removeValues({ job: ["accountant", "developer"], city: "Montreal" }).log();
```

```ts
// Remove rows where 'job' is 'accountant' or 'developer', AND 'city' is 'Montreal'
await table.removeValues({ job: ["accountant", "developer"], city: "Montreal" }, { match: "all" }).log();
```

```ts
// Remove rows where 'status' is 'inactive'
await table.removeValues({ status: "inactive" }).log();
```

```ts
// Remove rows where 'status' is NULL
await table.removeValues({ status: null }).log();
```

##### sample()

> **sample**(`count`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1967](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1967)

Selects random rows from the table, removing all others. You can optionally specify a seed to ensure repeatable sampling.

To spot-check results, pass a confidence level and a target margin of error.
The method calculates how many rows to draw for you to review.

To estimate an average, also pass the numeric `column`. The sample is sized
and drawn using rows with finite values in that column.

###### Parameters

###### count

`string` \| `number` \| \{ `column?`: `string`; `confidenceLevel`: `90` \| `95` \| `99`; `marginOfError`: `number`; \}

A row count, a percentage string such as `"10%"`, or settings for estimating a percentage or an average.

`string`

***

`number`

***

###### Type Literal

\{ `column?`: `string`; `confidenceLevel`: `90` \| `95` \| `99`; `marginOfError`: `number`; \}

A row count, a percentage string such as `"10%"`, or settings for estimating a percentage or an average.

###### column?

`string`

The numeric column whose average you want to estimate.

###### confidenceLevel

`90` \| `95` \| `99`

The confidence level as a percentage. Use `90`, `95`, or `99`.

###### marginOfError

`number`

The target margin of error. Use `1` to `100` percentage points for a percentage, or a positive number in the column's units for an average.

###### options?

An optional object with configuration options:

###### seed?

`number`

A number specifying the seed for repeatable sampling. Using the same seed will always yield the same random rows. Defaults to a random seed.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Select 100 random rows from the table
await table.sample(100).log();
```

```ts
// Select 10% of the rows randomly
await table.sample("10%").log();
```

```ts
// Select random rows with a specific seed for repeatable results
await table.sample("10%", { seed: 123 }).log();
```

```ts
// Draw 278 of 1,000 rows to spot-check classification results.
await table.sample({ confidenceLevel: 95, marginOfError: 5 }, { seed: 123 }).log();
```

```ts
// Sample repair costs to estimate the average within $100 at 95% confidence.
await table.sample({ column: "repairCost", confidenceLevel: 95, marginOfError: 100 }).log();
```

##### searchText()

> **searchText**(`text`, `columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2214](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2214)

Keeps rows where any selected text column contains a search term.

###### Parameters

###### text

`string` \| `string`[]

One word or phrase, or a list of alternatives. A row matches if it contains any of them.

###### columns

`string` \| `string`[]

The name of one text column or a list of text columns to search.

###### options?

Search settings.

###### caseSensitive?

`boolean`

When `true`, uppercase and lowercase letters must match. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Case-insensitive search for "council" in the title
await table.searchText("council", "title").log();
```

```ts
// Case-sensitive search for "city council" in the title or description
await table.searchText("city council", ["title", "description"], { caseSensitive: true }).log();
```

```ts
// Case-insensitive search for either "council" or "committee" in the title
await table.searchText(["council", "committee"], "title").log();
```

##### selectColumns()

> **selectColumns**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:1880](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1880)

Selects specific columns in the table, removing all others. Select each
column only once. DuckDB treats ASCII case variants as the same name.

###### Parameters

###### columns

`string` \| `string`[]

The name or an array of names of the columns to be selected.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Select only the 'firstName' and 'lastName' columns, removing all other columns.
await table.selectColumns(["firstName", "lastName"]).log();
```

```ts
// Select only the 'productName' column.
await table.selectColumns("productName").log();
```

##### selectRows()

> **selectRows**(`count`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2017](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2017)

Selects a specified number of rows from this table. An offset can be applied to skip initial rows, and the results can be output to a new table.

###### Parameters

###### count

`string` \| `number`

The number of rows to select.

###### options?

An optional object with configuration options:

###### offset?

`number`

The number of rows to skip from the beginning of the table before selecting. Defaults to `0`.

###### outputTable?

`string` \| `boolean`

If `true`, the selected rows will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be modified. Defaults to `false`.

###### Returns

`this`

A table instance containing the selected rows (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Select the first 100 rows of the current table
await table.selectRows(100).log();
```

```ts
// Select 100 rows after skipping the first 50 rows
await table.selectRows(100, { offset: 50 }).log();
```

```ts
// Select 50 rows and store them in a new table with a generated name
const newTable = await table.selectRows(50, { outputTable: true }).log();
```

```ts
// Select 75 rows and store them in a new table named "top_customers"
const topCustomersTable = await table.selectRows(75, { outputTable: "top_customers" }).log();
```

##### skip()

> **skip**(`count`): `this`

Defined in: [src/class/SimpleTable.ts:1897](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1897)

Skips the first `n` rows of the table, effectively removing them.

###### Parameters

###### count

`number`

The number of rows to skip from the beginning of the table.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Skip the first 10 rows of the table
await table.skip(10).log();
```

#### Table Management

##### clone()

> **clone**(`nameOrOptions?`): `this`

Defined in: [src/class/SimpleTable.ts:1665](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1665)

Returns a new table with the same structure and data as this table. The data can be optionally filtered, limited to a specific number of rows, and offset.
With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

If `conditions`, `limit`, and `offset` are all used, they are applied in this order: `conditions` (WHERE clause) first, then `offset`, and finally `limit` (LIMIT).

Note that cloning large tables can be a slow operation.

###### Parameters

###### nameOrOptions?

`string` \| \{ `columns?`: `string` \| `string`[]; `conditions?`: `string`; `limit?`: `number`; `name?`: `string`; `offset?`: `number`; \} = `{}`

Either a string specifying the name of the new table, or an optional object with configuration options. If not provided, a default name (e.g., "table1", "table2") will be generated.

`string`

***

###### Type Literal

\{ `columns?`: `string` \| `string`[]; `conditions?`: `string`; `limit?`: `number`; `name?`: `string`; `offset?`: `number`; \}

Either a string specifying the name of the new table, or an optional object with configuration options. If not provided, a default name (e.g., "table1", "table2") will be generated.

###### columns?

`string` \| `string`[]

An array of column names to include in the cloned table. If not provided, all columns will be included.

###### conditions?

`string`

A SQL `WHERE` clause condition to filter the data during cloning. Defaults to no condition (clones all rows).

###### limit?

`number`

The number of rows to include in the cloned table. If provided, only the first X rows (potentially after filtering and offset) will be cloned.

###### name?

`string`

The name of the new table to be created in the database. If not provided, a default name (e.g., "table1", "table2") will be generated.

###### offset?

`number`

The number of rows to skip before starting to clone rows.

###### Returns

`this`

A new table instance containing the cloned data, so methods can be chained.

###### Examples

```ts
// Clone tableA to a new table with a default generated name (e.g., "table1")
const tableB = await tableA.clone().log();
```

```ts
// Clone tableA to a new table named "my_cloned_table" using string parameter
const tableB = await tableA.clone("my_cloned_table").log();
```

```ts
// Clone tableA to a new table named "my_cloned_table" using options object
const tableB = await tableA.clone({ name: "my_cloned_table" }).log();
```

```ts
// Clone tableA, including only rows where 'column1' is greater than 10
const tableB = await tableA.clone({ conditions: `column1 > 10` }).log();
```

```ts
// Clone tableA with only specific columns
const tableB = await tableA.clone({ columns: ["name", "age", "city"] }).log();
```

```ts
// Clone only the first 10 rows of tableA
const tableB = await tableA.clone({ limit: 10 }).log();
```

```ts
// Clone 10 rows after skipping the first 5 rows
const tableB = await tableA.clone({ limit: 10, offset: 5 }).log();
```

```ts
// Clone tableA to a specific table name with filtered data, specific columns, and limited rows
const tableB = await tableA.clone({
  name: "filtered_data",
  conditions: `status = 'active' AND created_date >= '2023-01-01'`,
  columns: ["name", "status", "created_date"],
  limit: 100
}).log();
```

##### removeTable()

> **removeTable**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:2700](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2700)

Removes the table from the database. After this operation, invoking methods on this SimpleTable instance will result in an error.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves after the table is removed.

###### Example

```ts
// Remove the current table from the database
await table.removeTable();
```

##### renameTable()

> **renameTable**(`name`): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:365](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L365)

Renames the current table.
The new name must not belong to another registered table, ignoring ASCII letter case.

###### Parameters

###### name

`string`

The new name for the table.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the renamed table.

###### Example

```ts
// Rename the table to "new_employees"
await table.renameTable("new_employees");
await table.log();
```

##### run()

> **run**(): `Promise`\<[`SimpleTable`](#simpletable)\>

Defined in: [src/class/SimpleTable.ts:346](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L346)

Executes all queued methods across every table in the database, not just
this table. Sync builder methods (like `filter()` or `convert()`) only
queue their operation; execution happens when an async observer method
(like `getData()`, `log()`, or `writeData()`) is awaited. Use `run()`
when a chain ends in pure mutations with nothing to observe and you want
the work done now.

Because the whole database is flushed in program order, this behaves
identically to `SimpleDB.run()`; call `sdb.run()` when your intent is to
flush the database rather than this specific table.

###### Returns

`Promise`\<[`SimpleTable`](#simpletable)\>

A promise that resolves to the table once the queued methods have been executed.

###### Example

```ts
// Nothing is observed after convert(), so run() executes the chain.
await table
  .loadData("data.csv")
  .convert({ price: "number" })
  .run();
await table.log();
```

##### setTypes()

> **setTypes**(`types`): `this`

Defined in: [src/class/SimpleTable.ts:398](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L398)

Sets the data types for columns in a new table. If the table already exists, it will be replaced.
To convert the types of an existing table, use the `.convert()` method instead.

###### Parameters

###### types

\{\[`key`: `string`\]: `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| `"date"` \| `"json"` \| `"integer"` \| `` `float[${number}]` `` \| `` `FLOAT[${number}]` `` \| `` `geometry('${string}')` `` \| `` `GEOMETRY('${string}')` `` \| `"float"` \| `"time"` \| `"datetime"` \| `"datetimeTz"` \| `"double"` \| `"varchar"` \| `"timestamp"` \| `"timestamp with time zone"` \| `"JSON"`; \}

An object specifying the column names and their target data types (JavaScript or SQL types), including JSON, FLOAT[n] vectors, and GEOMETRY with a CRS.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Set types for a new table
await table.setTypes({
  name: "string",
  salary: "integer",
  raise: "float",
}).log();
```

```ts
// Create an empty table with JSON, embedding, and geometry columns.
await table.setTypes({
  details: "JSON",
  embedding: "FLOAT[3]",
  geom: "GEOMETRY('EPSG:4326')",
}).log();
```

#### Table Operations

##### crossJoin()

> **crossJoin**(`rightTable`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5027](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5027)

Performs a cross join operation with another table. A cross join returns the Cartesian product of the rows from both tables, meaning all possible pairs of rows will be in the resulting table.
This means that if the left table has `n` rows and the right table has `m` rows, the result will have `n * m` rows.
Rename or remove shared column names before joining. DuckDB ignores ASCII case in column names.

###### Parameters

###### rightTable

[`SimpleTable`](#simpletable)

The SimpleTable instance to cross join with.

###### options?

An optional object with configuration options:

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### Returns

`this`

A table instance containing the cross-joined data (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Perform a cross join with 'tableB', overwriting the current table (tableA)
await tableA.crossJoin(tableB).log();
```

```ts
// Perform a cross join with 'tableB' and store the results in a new table with a generated name
const tableC = await tableA.crossJoin(tableB, { outputTable: true }).log();
```

```ts
// Perform a cross join with 'tableB' and store the results in a new table named 'tableC'
const tableC = await tableA.crossJoin(tableB, { outputTable: "tableC" }).log();
```

##### fuzzyJoin()

> **fuzzyJoin**(`rightTable`, `leftColumn`, `rightColumn`, `threshold`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5142](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5142)

Performs a fuzzy left join between this table (considered the left table) and another table
(the right table) based on string similarity between two text columns. The
[RapidFuzz](https://query.farm/products/extensions/rapidfuzz/) DuckDB extension is
installed and loaded automatically. It scores non-ASCII text by character.

Results are ordered by the left column, then by descending similarity when a score column is requested. By default, the right column supplies the second sort key.
Both keys are retained. The two tables and the optional similarity column must have distinct column names, ignoring ASCII case.

###### Parameters

###### rightTable

[`SimpleTable`](#simpletable)

The SimpleTable instance to be joined with this table.

###### leftColumn

`string`

The name of the column in this (left) table containing the text to compare.

###### rightColumn

`string`

The name of the column in the right table containing the text to compare.

###### threshold

`number`

The minimum similarity score (0–100) required for two rows to be joined. For `method: "ratio"`, a length-based pre-filter is automatically applied based on the threshold to improve performance without losing accuracy.

###### options?

An optional object with configuration options:

###### method?

`"ratio"` \| `"partial_ratio"` \| `"token_sort_ratio"` \| `"token_set_ratio"`

The rapidfuzz similarity algorithm to use. Defaults to `"ratio"`.
  - `"ratio"`: Overall similarity.
  - `"partial_ratio"`: Best partial/substring similarity.
  - `"token_sort_ratio"`: Similarity after sorting tokens (words), useful for reordered words.
  - `"token_set_ratio"`: Similarity based on sets of tokens, ignoring duplicates and word order.

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### prefilterPrefixLength?

`number`

An optional prefix length. Only strings sharing the same first N characters are compared. Note that prefix filtering is lossy (e.g. "John" vs. "Phon" will not match despite high similarity).

###### similarityColumn?

`string`

If provided, a column with this name is added to the result containing the similarity score (0–100). If omitted, the score is not included in the output.

###### Returns

`this`

A table instance containing the fuzzy-joined data (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Fuzzy left join tableA with tableB on 'name' (left) and 'standardName' (right) with a threshold of 80
// A length-based pre-filter is automatically applied.
await tableA.fuzzyJoin(tableB, "name", "standardName", 80).log();
```

```ts
// Fuzzy join with a prefix-based pre-filter and a threshold of 80
await tableA.fuzzyJoin(tableB, "name", "standardName", 80, {
  prefilterPrefixLength: 3, // Must share the same first 3 characters
}).log();
```

```ts
// Fuzzy join with a custom threshold and method, storing results in a new table
const tableC = await tableA.fuzzyJoin(tableB, "name", "standardName", 90, {
  method: "token_sort_ratio",
  outputTable: "tableC",
}).log();
```

```ts
// Fuzzy join with a custom similarity column name and a threshold of 80
await tableA.fuzzyJoin(tableB, "name", "standardName", 80, {
  similarityColumn: "matchScore",
}).log();
```

##### join()

> **join**(`rightTable`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5067](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5067)

Merges the data of this table (considered the left table) with another table (the right table) based on a common column or multiple columns.
Note that the order of rows in the returned data is not guaranteed to be the same as in the original tables.
Each join key appears once, with the left table's spelling. Other column names must be distinct across the two tables, even when they differ only in ASCII case.

###### Parameters

###### rightTable

[`SimpleTable`](#simpletable)

The SimpleTable instance to be joined with this table.

###### options?

An optional object with configuration options:

###### on?

`string` \| `string`[]

The column(s) to join on. If omitted, the method automatically searches for a column name that exists in both tables. Can be a single string or an array of strings for multiple join keys.

###### outputTable?

`string` \| `boolean`

If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.

###### type?

`"left"` \| `"right"` \| `"inner"` \| `"full"`

The type of join operation to perform. Possible values are `"inner"`, `"left"` (default), `"right"`, or `"full"`.

###### Returns

`this`

A table instance containing the joined data (either the current table or a new table), so methods can be chained.

###### Examples

```ts
// Perform a left join with 'tableB' on a common column (auto-detected), overwriting tableA
await tableA.join(tableB).log();
```

```ts
// Perform an inner join with 'tableB' on the 'id' column, storing results in a new table named 'tableC'
const tableC = await tableA.join(tableB, { on: "id", type: 'inner', outputTable: "tableC" }).log();
```

```ts
// Perform a join on multiple columns ('name' and 'category')
await tableA.join(tableB, { on: ["name", "category"] }).log();
```

#### Text Processing

##### addCharacterCount()

> **addCharacterCount**(`column`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:7569](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7569)

Adds a new column containing the number of characters in each string in the specified column.
Counts are based on Unicode code points, not grapheme clusters. A user-perceived character composed of multiple code points, such as some emoji or decomposed accented letters, counts as multiple characters.
`NULL` input values produce `NULL` counts.

###### Parameters

###### column

`string`

The name of the column containing the strings to count.

###### newColumn

`string`

The name of the new column where the character counts will be stored.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Add a character count for each value in the 'name' column
await table.addCharacterCount("name", "nameCharacterCount").log();
```

##### addWordCount()

> **addWordCount**(`column`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:7588](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7588)

Adds a new column containing the word count for each string in the specified column.
A word is any contiguous sequence of non-whitespace characters. Spaces, tabs, and line breaks separate words. Punctuation is not removed, so a standalone punctuation sequence counts as a word. Text without whitespace counts as one word, regardless of language. Empty or whitespace-only strings produce `0`, and `NULL` input values produce `NULL` counts.

###### Parameters

###### column

`string`

The name of the column containing the strings to count.

###### newColumn

`string`

The name of the new column where the word counts will be stored.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Add a word count for each value in the 'article' column
await table.addWordCount("article", "wordCount").log();
```

##### normalizeString()

> **normalizeString**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7528](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7528)

Normalizes string values in a column by:
1. Stripping accents
2. Optionally stripping punctuation (default: true)
3. Converting to lowercase
4. Normalizing whitespace (multiple spaces/tabs/newlines → single space)
5. Trimming leading/trailing whitespace

Produces identical output to `journalism-format`'s `normalizeString()` function
for all common cases including accented Latin characters.

###### Parameters

###### column

`string`

The column containing the text to normalize

###### newColumn

`string`

An unused column name for the normalized results.

###### options?

Configuration options

###### stripPunctuation?

`boolean`

Strip punctuation and underscores (default: true)

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Normalize text column and store in new column
await table.normalizeString("recipeName", "recipeNameNormalized").log();
// "Épicerie Parisienne!" → "epicerie parisienne"
```

```ts
// Keep punctuation for emails and URLs
await table.normalizeString("email", "emailNormalized", { stripPunctuation: false }).log();
// "User@Example.com" → "user@example.com"
await table.normalizeString("url", "urlNormalized", { stripPunctuation: false }).log();
// "https://Example.com/path" → "https://example.com/path"
```

#### Text Search

##### bm25()

> **bm25**(`text`, `idColumn`, `textColumn`, `count`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1461](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1461)

Searches a text column using DuckDB's BM25 ranking function, which scores
matches using factors including term frequency and document length.

This method creates the required index with DuckDB's [FTS extension](https://duckdb.org/docs/stable/core_extensions/full_text_search).
It reuses the table's existing FTS index unless `overwriteIndex` is `true`.
DuckDB FTS indexes do not update automatically when the source table
changes; use `overwriteIndex: true` to rebuild the index after modifying
the table.

###### Parameters

###### text

`string`

The search query text to match against the text column.

###### idColumn

`string`

The name of the column containing unique identifiers for each row.

###### textColumn

`string`

The name of the column containing the text to search.

###### count

`number`

The number of top-ranked results to return.

###### options?

An optional object with configuration options:

###### b?

`number`

The BM25 b parameter controlling document length normalization (0-1 range). Defaults to 0.75.

###### conjunctive?

`boolean`

If `true`, all terms in the query string must be present in order for a document to be retrieved. Defaults to `false`.

###### ignore?

`string`

The regular expression of patterns to be ignored. Defaults to "(\\.|[^a-z])+".

###### k?

`number`

The BM25 k parameter controlling term frequency saturation. Defaults to 1.2.

###### lower?

`boolean`

A boolean indicating whether to convert all text to lowercase. Defaults to true.

###### minScore?

`number`

A threshold to filter out results with a BM25 score below this value.

###### outputTable?

`string`

The name of a new table where the results will be stored. If not provided, the current table will be replaced with the search results.

###### overwriteIndex?

`boolean`

If `true`, drops and recreates the FTS index even if it already exists. Defaults to `false`.

###### scoreColumn?

`string`

An unused column name for the BM25 score. Omit to leave the score out.

###### stemmer?

`"arabic"` \| `"basque"` \| `"catalan"` \| `"danish"` \| `"dutch"` \| `"english"` \| `"finnish"` \| `"french"` \| `"german"` \| `"greek"` \| `"hindi"` \| `"hungarian"` \| `"indonesian"` \| `"irish"` \| `"italian"` \| `"lithuanian"` \| `"nepali"` \| `"norwegian"` \| `"porter"` \| `"portuguese"` \| `"romanian"` \| `"russian"` \| `"serbian"` \| `"spanish"` \| `"swedish"` \| `"tamil"` \| `"turkish"` \| `"none"`

The language stemmer to apply for word normalization. Supports multiple languages or "none" to disable stemming. Defaults to 'porter'.

###### stopwords?

`string`

The table containing the stopwords to use for the FTS index. Supports multiple languages or "none" to disable stopwords. Defaults to "english".

###### stripAccents?

`boolean`

A boolean indicating whether to remove accents. Defaults to true.

###### verbose?

`boolean`

If `true`, logs FTS index creation status. Defaults to `false`.

###### Returns

`this`

A table instance containing the search results, ordered by relevance (best matches first), so methods can be chained.

###### Examples

```ts
// Load a dataset of recipes
const dishes = await table
  .loadData("recipes.parquet")
  .bm25("italian food", "Dish", "Recipe", 5)
  .log();
// Logs the five most relevant dishes.
```

```ts
// Search with a specific language stemmer
await table.bm25("french food", "Dish", "Recipe", 5, {
  stemmer: "french",
}).log();
```

```ts
// Recreate the index with different settings and perform search
await table.bm25("italian food", "Dish", "Recipe", 5, {
  stemmer: "english",
  overwriteIndex: true,
}).log();
```

```ts
// Save results to a new table without modifying the original
const italianDishes = await table.bm25("italian food", "Dish", "Recipe", 5, {
  outputTable: "italian_results",
}).log();

// Original table remains unchanged
const allDishes = await table.getValues("Dish");
console.log(allDishes.length); // 336 (all dishes)

// New table contains only search results
const italianOnly = await italianDishes.getValues("Dish");
console.log(italianOnly.length); // 5 (top results)
```

```ts
// Multiple searches reuse the same index for better performance
// The first search creates the index
const italian = await table.bm25("italian food", "Dish", "Recipe", 5, {
  outputTable: "italian",
}).log();

// The second search reuses the existing index, so it's faster
const french = await table.bm25("french food", "Dish", "Recipe", 5, {
  outputTable: "french",
}).log();
```

```ts
// Filter results by a minimum BM25 score and include the score in the output
await table.bm25("spicy noodles", "Dish", "Recipe", 10, {
  minScore: 5.5,
  scoreColumn: "bm25_score",
}).log();
```

```ts
// Use the conjunctive option to require all terms
await table.bm25("italian sauce", "Dish", "Recipe", 5, {
  conjunctive: true,
}).log();
```

##### createFtsIndex()

> **createFtsIndex**(`idColumn`, `textColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1076](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1076)

Creates a full-text search (FTS) index on a specified text column using DuckDB's [FTS extension](https://duckdb.org/docs/stable/core_extensions/full_text_search).

If an FTS index already exists on the table, this method will skip creation and log a message (when verbose is enabled), unless the `overwrite` option is set to `true`.
The index definition is recorded in [indexes](#indexes). The [bm25](#bm25)
method requires an FTS index and creates one automatically when needed.
DuckDB FTS indexes do not update automatically when the table changes; use
`overwrite: true` to rebuild the index after modifying the table.

###### Parameters

###### idColumn

`string`

The column containing the document identifiers.

###### textColumn

`string`

The column containing the text to search.

###### options?

An optional object with configuration options:

###### ignore?

`string`

The regular expression of patterns to be ignored. Defaults to "(\\.|[^a-z])+".

###### lower?

`boolean`

A boolean indicating whether to convert all text to lowercase. Defaults to true.

###### overwrite?

`boolean`

A boolean indicating whether to overwrite the existing FTS index. Defaults to false.

###### stemmer?

`"arabic"` \| `"basque"` \| `"catalan"` \| `"danish"` \| `"dutch"` \| `"english"` \| `"finnish"` \| `"french"` \| `"german"` \| `"greek"` \| `"hindi"` \| `"hungarian"` \| `"indonesian"` \| `"irish"` \| `"italian"` \| `"lithuanian"` \| `"nepali"` \| `"norwegian"` \| `"porter"` \| `"portuguese"` \| `"romanian"` \| `"russian"` \| `"serbian"` \| `"spanish"` \| `"swedish"` \| `"tamil"` \| `"turkish"` \| `"none"`

The stemmer to use for the FTS index. Supports multiple languages or "none" to disable stemming. Defaults to "porter".

###### stopwords?

`string`

The table containing the stopwords to use for the FTS index. Supports multiple languages or "none" to disable stopwords. Defaults to "english".

###### stripAccents?

`boolean`

A boolean indicating whether to remove accents. Defaults to true.

###### verbose?

`boolean`

If `true`, logs FTS index creation status. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load a dataset and create an FTS index for later searches
await table
  .loadData("recipes.parquet")
  .createFtsIndex("Dish", "Recipe").log();
```

```ts
// Create an index with a specific language stemmer
await table.createFtsIndex("Dish", "Recipe", {
  stemmer: "french",
}).log();
```

```ts
// Recreate an existing index with different settings
await table.createFtsIndex("Dish", "Recipe", {
  stemmer: "english",
  overwrite: true,
}).log();
```

```ts
// Create index with verbose logging
await table.createFtsIndex("Dish", "Recipe", {
  verbose: true,
}).log();
// Logs: 'Creating FTS index on "Recipe" column...'
// Logs: "FTS index created successfully."
```

#### Updating Data

##### addNoise()

> **addNoise**(`columns`, `max`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6121](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6121)

Adds independently generated uniform random noise to numeric values in one or more columns.
Each changed value receives an offset between `-max` and `max`. Selected integer and decimal columns become `DOUBLE` columns so fractional noise is retained. This method adds random jitter; it does not provide anonymization or differential privacy guarantees.

###### Parameters

###### columns

`string` \| `string`[]

The numeric column name or array of numeric column names to which noise will be added. When multiple columns are provided, each value receives an independent random offset.

###### max

`number`

The maximum absolute offset, expressed in each column's units. Must be a finite number greater than or equal to `0`.

###### options?

An optional object with configuration options:

###### onlyDuplicates?

`boolean`

If `true`, adds noise only to values that occur more than once in their column. Each selected column is evaluated independently, and every occurrence of a duplicated value is changed. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Add an offset between -0.01 and 0.01 to every value
await table.addNoise("measurement", 0.01).log();
```

```ts
// Add noise independently to duplicated x values and duplicated y values
await table.addNoise(["x", "y"], 0.1, {
  onlyDuplicates: true,
}).log();
```

##### capitalize()

> **capitalize**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:5349](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5349)

Capitalizes the first letter of each string in the specified columns and converts the rest of the string to lowercase.

###### Parameters

###### columns

`string` \| `string`[]

The column name or an array of column names to be capitalized.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Capitalize strings in 'column1' (e.g., "hello world" becomes "Hello world")
await table.capitalize("column1").log();
```

```ts
// Capitalize strings in 'column1' and 'column2'
await table.capitalize(["column1", "column2"]).log();
```

##### concatenate()

> **concatenate**(`columns`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5599](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5599)

Concatenates values from specified columns into a new column.

###### Parameters

###### columns

`string`[]

An array of column names whose values will be concatenated.

###### newColumn

`string`

The name of the new column to store the concatenated values.

###### options?

An optional object with configuration options:

###### separator?

`string`

The string used to separate concatenated values. Defaults to an empty string (`""`).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Concatenate 'firstName' and 'lastName' into a new 'fullName' column
await table.concatenate(["firstName", "lastName"], "fullName").log();
```

```ts
// Concatenate 'city' and 'country' into 'location', separated by a comma and space
await table.concatenate(["city", "country"], "location", { separator: ", " }).log();
```

##### convert()

> **convert**(`types`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2654](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2654)

Converts data types of specified columns to target types (JavaScript or SQL types).

When converting non-standard timestamp, date, or time strings, provide a `datetimeFormat` option using [DuckDB's format specifiers](https://duckdb.org/docs/sql/functions/dateformat).
Strings converted to `datetimeTz` or `timestamp with time zone` use an
explicit `Z` or numeric offset when present; strings without an offset are
interpreted as UTC. Returned `TIMESTAMP WITH TIME ZONE` values are rendered
as UTC strings.

When converting timestamps, dates, or times to/from numbers, the numerical representation will be in milliseconds since the Unix epoch (1970-01-01 00:00:00 UTC).

When converting strings to numbers, commas (often used as thousand separators) will be automatically removed before conversion.

Use `DECIMAL(precision, scale)` for a fixed number of decimal places.
Precision is the total number of digits. Scale is the number of digits
after the decimal point. Values are rounded to the requested scale.

###### Parameters

###### types

\{\[`key`: `string`\]: `"string"` \| `"number"` \| `"bigint"` \| `"boolean"` \| `"date"` \| `"json"` \| `"integer"` \| `` `float[${number}]` `` \| `` `FLOAT[${number}]` `` \| `` `geometry('${string}')` `` \| `` `GEOMETRY('${string}')` `` \| `"float"` \| `"time"` \| `"datetime"` \| `"datetimeTz"` \| `"double"` \| `"varchar"` \| `"timestamp"` \| `"timestamp with time zone"` \| `"JSON"` \| `` `DECIMAL(${number},${number})` `` \| `` `decimal(${number},${number})` ``; \}

An object mapping column names to their target types, including DECIMAL, JSON, FLOAT[n] vectors, and GEOMETRY with a CRS.

###### options?

An optional object with configuration options:

###### datetimeFormat?

`string`

A string specifying the format for date and time conversions. Uses `strftime` and `strptime` functions from DuckDB. For format specifiers, see [DuckDB's documentation](https://duckdb.org/docs/sql/functions/dateformat).

###### strict?

`boolean`

If `false`, values that cannot be converted will be replaced by `NULL` instead of throwing an error. Defaults to `true`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Convert 'column1' to string and 'column2' to integer (JavaScript types)
await table.convert({ column1: "string", column2: "integer" }).log();
```

```ts
// Convert 'column1' to VARCHAR and 'column2' to BIGINT (SQL types)
await table.convert({ column1: "varchar", column2: "bigint" }).log();
```

```ts
// Convert strings in 'column3' to datetime using a specific format
await table.convert({ column3: "datetime" }, { datetimeFormat: "%Y-%m-%d" }).log();
```

```ts
// Both values identify instants and are rendered in UTC.
await table
  .loadArray([
    { observedAt: "2024-04-07T13:00:00-04:00" },
    { observedAt: "2024-04-07T17:00:00Z" },
  ])
  .convert({ observedAt: "datetimeTz" }).log();
```

```ts
// Convert datetime values in 'column3' to strings using a specific format
await table.convert({ column3: "string" }, { datetimeFormat: "%Y-%m-%d %H:%M:%S" }).log();
```

```ts
// Convert 'amount' to float, replacing unconvertible values with NULL
await table.convert({ amount: "float" }, { strict: false }).log();
```

```ts
// "12.345" would round to 12.35.
// The conversion throws because "1000" is too large and "unknown" is invalid.
await table.loadArray([{ cost: "12.345" }, { cost: "1000" }, { cost: "unknown" }])
  .convert({ cost: "DECIMAL(5,2)" }).log();
```

```ts
// "12.345" becomes 12.35. "1000" and "unknown" both become NULL.
await table.loadArray([{ cost: "12.345" }, { cost: "1000" }, { cost: "unknown" }])
  .convert({ cost: "DECIMAL(5,2)" }, { strict: false }).log();
```

```ts
// Convert numbers to decimals. 12 becomes 12.00 and 12.125 becomes 12.13.
await table.loadArray([{ cost: 12 }, { cost: 12.125 }])
  .convert({ cost: "DECIMAL(5,2)" }).log();
```

```ts
// Convert two decimal columns back to text and numbers.
// The decimal 12.30 becomes "12.30" as text or 12.3 as a number.
// Use text when you need to keep every digit.
await table.convert({ exactCost: "string", numericCost: "number" }).log();
```

```ts
// Parse JSON, a fixed-size float vector, and WKT geometry from text.
await table.loadArray([{
  details: '{"count":3}',
  embedding: "[0.25,0.5,0.75]",
  geom: "POINT (-73 45)",
}])
  .convert({ details: "JSON", embedding: "FLOAT[3]", geom: "GEOMETRY('EPSG:4326')" })
  .log();
```

##### fill()

> **fill**(`columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1804](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1804)

Fills `NULL` values in specified columns. By default, each `NULL` is replaced with the last non-`NULL` value from the preceding row. When `interpolate` is `true`, `NULL` values are replaced using linear interpolation (or extrapolation at the ends). Pass `interpolateBy` with a real numeric or date column name to use it as the X-axis, so that interpolated values are proportional to the actual distances between X-axis values rather than treating every row as equidistant. When `interpolateBy` is set, `interpolate` is automatically assumed `true`.

###### Parameters

###### columns

`string` \| `string`[]

The column(s) for which to fill `NULL` values.

###### options?

An optional object with configuration options:

###### by?

`string` \| `string`[]

A column name or an array of column names to partition by. The fill is applied independently within each group.

###### interpolate?

`boolean`

If `true`, replaces `NULL` values with linearly interpolated values using DuckDB's `fill()` window function. When `interpolateBy` is not set, row positions are used as the X-axis, treating rows as equidistant. For `NULL` values at the ends, linear extrapolation is used. Both the column values and the X-axis values must support arithmetic. If `false` or omitted, the previous non-`NULL` value is used instead. Automatically assumed `true` when `interpolateBy` is set.

###### interpolateBy?

`string`

A column name to use as the X-axis for interpolation instead of equidistant row positions. When provided, `interpolate` is automatically assumed `true`. Use this when rows are not evenly spaced (e.g., timestamps or non-uniform numeric indices) so that interpolated values are proportional to the actual distance between X-axis values.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Fill NULL values in 'column1' with the previous non-NULL value
await table.fill("column1").log();
```

```ts
// Fill NULL values in multiple columns
await table.fill(["columnA", "columnB"]).log();
```

```ts
// Fill NULL values in 'value' independently within each 'group'
await table.fill("value", { by: "group" }).log();
```

```ts
// Fill NULL values in 'value' using linear interpolation
await table.fill("value", { interpolate: true }).log();
```

```ts
// Fill NULL values in 'value' using linear interpolation, independently within each 'group'
await table.fill("value", { by: "group", interpolate: true }).log();
```

```ts
// Fill NULL values in 'value' using linear interpolation proportional to 'x' distances
await table.fill("value", { interpolate: true, interpolateBy: "x" }).log();
```

```ts
// interpolateBy implies interpolate: true, so this is equivalent to the previous example
await table.fill("value", { interpolateBy: "x" }).log();
```

##### firstChars()

> **firstChars**(`column`, `count`): `this`

Defined in: [src/class/SimpleTable.ts:5517](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5517)

Extracts a specific number of characters from the beginning (left side) of string values in the specified column.

###### Parameters

###### column

`string`

The name of the column containing the strings to be modified.

###### count

`number`

The number of characters to extract from the left side of each string.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Replace strings in 'productCode' with their first two characters
// e.g., "ABC-123" becomes "AB"
await table.firstChars("productCode", 2).log();
```

##### fuzzyClean()

> **fuzzyClean**(`column`, `newColumn`, `threshold`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5218](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5218)

Normalizes string values in a column by detecting fuzzy duplicates and replacing them with a single canonical value.

Similar strings are grouped into clusters. Matching is transitive: if `"New York"` is similar to `"New Yorke"` and
`"New Yorke"` is similar to `"New Yorkk"`, all three land in the same cluster even if `"New York"` and `"New Yorkk"`
would not match directly. Each cluster is then collapsed to one representative value based on the `strategy` option.

Similarity is computed using the [RapidFuzz](https://query.farm/products/extensions/rapidfuzz/)
DuckDB extension, which is installed and loaded automatically. It scores non-ASCII text by
character.

###### Parameters

###### column

`string`

The name of the column containing the strings to normalize.

###### newColumn

`string`

An unused name for the normalized values.

###### threshold

`number`

The minimum similarity score (0–100) for two strings to be considered duplicates. For `method: "ratio"`, a length-based pre-filter is automatically applied based on the threshold to improve performance without losing accuracy.

###### options?

An optional object with configuration options:

###### method?

`"ratio"` \| `"partial_ratio"` \| `"token_sort_ratio"` \| `"token_set_ratio"`

The rapidfuzz similarity algorithm to use. Defaults to `"ratio"`.
  - `"ratio"`: Overall similarity.
  - `"partial_ratio"`: Best partial/substring similarity.
  - `"token_sort_ratio"`: Similarity after sorting tokens (words), useful for reordered words.
  - `"token_set_ratio"`: Similarity based on sets of tokens, ignoring duplicates and word order.

###### prefilterPrefixLength?

`number`

An optional prefix length. Only strings sharing the same first N characters are compared. Note that prefix filtering is lossy (e.g. "John" vs. "Phon" will not match despite high similarity).

###### strategy?

`"mostCommon"` \| `"longestString"` \| `"shortestString"` \| `"mostCentral"` \| `"maxScore"`

The strategy for choosing the canonical value within each cluster of similar strings. Defaults to `"mostCommon"`.
  - `"mostCommon"`: Keep the value that appears most frequently in the original column.
  - `"longestString"`: Keep the longest string in the cluster.
  - `"shortestString"`: Keep the shortest string in the cluster.
  - `"mostCentral"`: Keep the string with the highest total similarity score to all other cluster members (the most "central" string).
  - `"maxScore"`: Keep the string that participates in the single highest-scoring pairwise match within the cluster.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Normalize 'city' into a new 'cityClean' column, keeping the most common string per cluster with a threshold of 80
// A length-based pre-filter is automatically applied.
await table.fuzzyClean("city", "cityClean", 80).log();
```

```ts
// Normalize with a prefix-based pre-filter and a threshold of 80
await table.fuzzyClean("city", "cityClean", 80, {
  prefilterPrefixLength: 5, // Must share the same first 5 characters
}).log();
```

```ts
// Normalize 'companyName' into a new column using token_sort_ratio and a threshold of 90
await table.fuzzyClean("companyName", "companyNameClean", 90, { method: "token_sort_ratio" }).log();
```

```ts
// Keep the longest category in each cluster with a threshold of 80.
await table.fuzzyClean("category", "cleanCategory", 80, { strategy: "longestString" }).log();
```

##### lastChars()

> **lastChars**(`column`, `count`): `this`

Defined in: [src/class/SimpleTable.ts:5536](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5536)

Extracts a specific number of characters from the end (right side) of string values in the specified column.

###### Parameters

###### column

`string`

The name of the column containing the strings to be modified.

###### count

`number`

The number of characters to extract from the right side of each string.

###### Returns

`this`

The table, so methods can be chained.

###### Example

```ts
// Replace strings in 'productCode' with their last two characters
// e.g., "ABC-123" becomes "23"
await table.lastChars("productCode", 2).log();
```

##### lower()

> **lower**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:5303](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5303)

Converts string values in the specified columns to lowercase.

###### Parameters

###### columns

`string` \| `string`[]

The column name or an array of column names to be converted to lowercase.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Convert strings in 'column1' to lowercase
await table.lower("column1").log();
```

```ts
// Convert strings in 'column1' and 'column2' to lowercase
await table.lower(["column1", "column2"]).log();
```

##### nest()

> **nest**(`column`, `by`): `this`

Defined in: [src/class/SimpleTable.ts:6038](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6038)

Collects a column's values into one DuckDB list per group.

Each output row contains the grouping columns and a list in the original
value column. The list keeps the input order, duplicate values, and nulls.
Use [unnest()](#unnest) to expand the list into rows again.

###### Parameters

###### column

`string`

The column containing the values to collect into lists.

###### by

`string` \| `string`[]

One or more grouping column names, distinct from the value column.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Team A gets scores [12, 18]. Team B gets [15].
await table
  .loadArray([
    { team: "A", score: 12 },
    { team: "B", score: 15 },
    { team: "A", score: 18 },
  ])
  .nest("score", "team")
  .log();
```

```ts
// Collect tags for each country and city.
await table
  .loadArray([
    { country: "Canada", city: "Montréal", tag: "red" },
    { country: "Canada", city: "Montréal", tag: "blue" },
  ])
  .nest("tag", ["country", "city"])
  .log();
```

##### pad()

> **pad**(`columns`, `length`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5415](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5415)

Pads the strings in the specified columns to a target length.

The columns must contain string (VARCHAR) values. An error is thrown if any
column is of a different type. `null` values remain `null`. If any string
already exceeds the target length, an error is thrown (no silent truncation).

###### Parameters

###### columns

`string` \| `string`[]

The column name(s) containing strings to be padded.

###### length

`number`

The target length of the padded strings.

###### options?

An optional object with configuration options:

###### character?

`string`

The character to use for padding. Defaults to `'0'`.

###### side?

`"left"` \| `"right"`

Which side to pad. `'left'` (default) or `'right'`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Left-pad 'id' column to 3 characters with zeros (default)
await table.pad("id", 3).log();
// Result: '1' -> '001', '23' -> '023', null -> null
```

```ts
// Right-pad 'code' column to 5 characters with spaces
await table.pad("code", 5, { side: "right", character: " " }).log();
// Result: '123' -> '123  ', '45' -> '45   ', null -> null
```

```ts
// Left-pad multiple columns to 5 characters with dashes
await table.pad(["id", "code"], 5, { side: "left", character: "-" }).log();
// Result: '1' -> '----1', '23' -> '---23'
```

###### Throws

If any column is not of string (VARCHAR) type.

###### Throws

If any string value exceeds the target length.

##### repeatRows()

> **repeatRows**(`column`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5997](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5997)

Repeats rows based on the values in a column.

If a row has a value of 3 in the specified column, it will be repeated 3 times. If the value is 0 or negative, the row will be removed.

###### Parameters

###### column

`string`

The name of the column containing the number of times each row should be repeated.

###### options?

An optional object with configuration options:

###### index?

`string`

The name of a new column to store the index of the repeated row (starting at 0).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Before: [{ id: 1, count: 2, category: "A" }, { id: 2, count: 3, category: "B" }]
await table.repeatRows("count").log();
// After:  [{ id: 1, count: 2, category: "A" }, { id: 1, count: 2, category: "A" },
//          { id: 2, count: 3, category: "B" }, { id: 2, count: 3, category: "B" }, { id: 2, count: 3, category: "B" }]
```

```ts
// With an index column
await table.repeatRows("count", { index: "copyId" }).log();
// After:  [{ id: 1, count: 2, category: "A", copyId: 0 }, { id: 1, count: 2, category: "A", copyId: 1 },
//          { id: 2, count: 3, category: "B", copyId: 0 }, { id: 2, count: 3, category: "B", copyId: 1 }, { id: 2, count: 3, category: "B", copyId: 2 }]
```

##### replace()

> **replace**(`columns`, `replacements`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5273](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5273)

Replaces specified strings in the selected columns.
Use `["all"]` to target a column literally named `all`.

###### Parameters

###### columns

`string` \| `string`[]

The column name, an array of column names, or `"all"` to apply the replacement to every column in the table.

###### replacements

\{\[`key`: `string`\]: `string`; \}

An object mapping old strings to new strings (e.g., `{ "oldValue": "newValue" }`).

###### options?

An optional object with configuration options:

###### entireString?

`boolean`

A boolean indicating whether the entire cell content must match the `oldString` for replacement to occur. Defaults to `false` (replaces substrings).

###### regex?

`boolean`

A boolean indicating whether the `oldString` should be treated as a regular expression for global replacement. Cannot be used with `entireString: true`. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Replace all occurrences of "kilograms" with "kg" in 'column1'
await table.replace("column1", { "kilograms": "kg" }).log();
```

```ts
// Replace "kilograms" with "kg" and "liters" with "l" in 'column1' and 'column2'
await table.replace(["column1", "column2"], { "kilograms": "kg", "liters": "l" }).log();
```

```ts
// Replace only if the entire string in 'column1' is "kilograms"
await table.replace("column1", { "kilograms": "kg" }, { entireString: true }).log();
```

```ts
// Replace any sequence of one or more digits with a hyphen in 'column1' using regex
await table.replace("column1", { "\\d+": "-" }, { regex: true }).log();
```

```ts
// Replace "%" with "" in all columns
await table.replace("all", { "%": "" }).log();
```

##### replaceNulls()

> **replaceNulls**(`columns`, `value`): `this`

Defined in: [src/class/SimpleTable.ts:5573](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5573)

Replaces `NULL` values in the specified columns with a given value.
Use `["all"]` to target a column literally named `all`.

###### Parameters

###### columns

`string` \| `string`[]

The column name, an array of column names, or `"all"` to apply the replacement to every column in the table.

###### value

`unknown`

The value to replace `NULL` occurrences with.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Replace NULL values in 'column1' with 0
await table.replaceNulls("column1", 0).log();
```

```ts
// Replace NULL values in 'columnA' and 'columnB' with the string "N/A"
await table.replaceNulls(["columnA", "columnB"], "N/A").log();
```

```ts
// Replace NULL values in 'dateColumn' with a specific date
await table.replaceNulls("dateColumn", new Date("2023-01-01")).log();
```

```ts
// Replace NULL values in all columns with 0
await table.replaceNulls("all", 0).log();
```

##### round()

> **round**(`columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:6084](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6084)

Rounds numeric values in specified columns.

Floating-point rounding uses the stored binary value.

###### Parameters

###### columns

`string` \| `string`[]

The column name or an array of column names containing numeric values to be rounded.

###### options?

`number` \| \{ `decimals?`: `number`; `method?`: `"round"` \| `"ceiling"` \| `"floor"`; \} = `{}`

An optional integer specifying the number of decimal places, or an object with configuration options:

`number`

***

###### Type Literal

\{ `decimals?`: `number`; `method?`: `"round"` \| `"ceiling"` \| `"floor"`; \}

An optional integer specifying the number of decimal places, or an object with configuration options:

###### decimals?

`number`

The number of decimal places for the `"round"` method. Defaults to `0` (rounds to the nearest integer).

###### method?

`"round"` \| `"ceiling"` \| `"floor"`

The rounding method to use. `"round"` rounds to the requested number of decimal places, with exact halfway values rounded away from zero. `"ceiling"` rounds up to an integer and `"floor"` rounds down to an integer. Defaults to `"round"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Round 'column1' values to the nearest integer
await table.round("column1").log();
```

```ts
// Round 'column1' values to 2 decimal places
await table.round("column1", { decimals: 2 }).log();
```

```ts
// Round 'column1' values down to the nearest integer (floor)
await table.round("column1", { method: "floor" }).log();
```

```ts
// Round 'columnA' and 'columnB' values to 1 decimal place using ceiling method
await table.round(["columnA", "columnB"], { decimals: 1, method: "ceiling" }).log();
```

```ts
// Round 'column1' values to 2 decimal places using the shorthand
await table.round("column1", 2).log();
```

##### rowToText()

> **rowToText**(`columns`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:5658](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5658)

Concatenates values from multiple columns into a new column with labeled rows.

This method creates a new column where each value is a concatenation of the specified columns,
with each column value prefixed by its column name and a colon, followed by a newline.
Column entries are separated by double newlines ("\n\n").

All values must be string, otherwise an error will be thrown. Use the `convert()` method first to convert non-string columns to string.

If a column value is `NULL`, it will be replaced by `'Unknown'` in the concatenated result.

###### Parameters

###### columns

`string`[]

An array of column names whose values will be concatenated with labels.

###### newColumn

`string`

The name of the new column to create with the concatenated values.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Concatenate multiple string columns into a labeled text field
await table.rowToText(
  ["summary", "findings", "context", "date", "quote"],
  "fullText"
).log();
// Result in "fullText" will look like:
// summary:
// [value]
//
// findings:
// [value]
//
// context:
// [value]
//
// date:
// [value]
//
// quote:
// [value]
```

```ts
// Convert numeric columns to strings first, then concatenate
// NULL values will appear as 'Unknown'
await table
  .convert({ age: "string", salary: "string" })
  .rowToText(["name", "age", "salary"], "profile").log();
```

##### rowToVector()

> **rowToVector**(`columns`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5692](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5692)

Combines numeric scalar columns into a fixed-size vector. The input
column order determines the vector dimension order, and null values remain
null vector elements.

When all input columns have the same numeric type, that type is preserved.
Mixed numeric types require an explicit `type` option. Casting exact
decimals or large integers to FLOAT or DOUBLE can lose precision.

###### Parameters

###### columns

`string`[]

Numeric scalar columns to combine, in vector dimension order.

###### newColumn

`string`

The name of the vector column to create.

###### options?

Optional vector element type settings.

###### type?

`"float"` \| `"double"`

Cast every element to `"float"` or `"double"`. Required when the input column types differ.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
await table
  .rowToVector(["height", "weight"], "measurements")
  .log();
```

```ts
await table
  .rowToVector(["count", "score"], "features", { type: "double" })
  .log();
```

##### splitExtract()

> **splitExtract**(`column`, `separator`, `index`, `newColumn`): `this`

Defined in: [src/class/SimpleTable.ts:5452](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5452)

Splits strings in a specified column by a separator and extracts a substring at a given index, storing the result in a new column.
If the index is out of bounds, an empty string will be returned for that row.

###### Parameters

###### column

`string`

The name of the column containing the strings to be split.

###### separator

`string`

The substring to use as a delimiter for splitting the strings.

###### index

`number`

The zero-based index of the substring to extract after splitting. For example, `0` for the first part, `1` for the second, etc.

###### newColumn

`string`

An unused name for the extracted substrings.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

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

##### splitSpread()

> **splitSpread**(`column`, `separator`, `newColumns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5491](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5491)

Splits strings in a specified column by a separator and spreads the resulting parts into multiple new columns.

Each part of the split string will be stored in a separate column. The number of columns created is determined by the length of the `newColumns` array.
If a row has fewer parts than the number of new columns, a warning will be logged and the extra columns will contain empty strings (unless `strict` is set to `false`).
If a row has more parts than the number of new columns, an error will be thrown unless `strict` is set to `false`.

###### Parameters

###### column

`string`

The name of the column containing the strings to be split.

###### separator

`string`

The substring to use as a delimiter for splitting the strings.

###### newColumns

`string`[]

Distinct, unused column names for the extracted parts.

###### options?

Optional configuration.

###### strict?

`boolean`

If `false`, skips the part count checks. Column names are always checked. Defaults to `true`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Split 'fullName' by comma and spread into 'lastName' and 'firstName'
// e.g., "Shiab, Nael" -> lastName: "Shiab", firstName: "Nael"
await table.splitSpread("fullName", ",", ["lastName", "firstName"]).log();
```

```ts
// Split 'address' by comma and spread into three columns
// e.g., "123 Main St, Anytown, USA" -> street: "123 Main St", city: "Anytown", country: "USA"
await table.splitSpread("address", ",", ["street", "city", "country"]).log();
```

```ts
// Skip part count checks for performance
await table.splitSpread("data", "|", ["col1", "col2"], { strict: false }).log();
```

##### trim()

> **trim**(`columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:2140](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L2140)

Trims specified characters from the beginning, end, or both sides of string values in the given columns.
Pass `"all"` to trim every string (VARCHAR) column, leaving other types unchanged.
If there are no string columns, `"all"` leaves the table unchanged.
Use `["all"]` to trim a column literally named `all`.

###### Parameters

###### columns

`string` \| `string`[]

The column name, an array of column names, or `"all"` to trim every string (VARCHAR) column.

###### options?

An optional object with configuration options:

###### character?

`string`

The string to trim. Defaults to whitespace characters.

###### side?

`"left"` \| `"right"` \| `"both"`

The side to trim: `"left"` (removes from the beginning), `"right"` (removes from the end), or `"both"` (removes from both sides). Defaults to `"both"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Trim whitespace from 'column1'
await table.trim("column1").log();
```

```ts
// Trim whitespace from every string column
await table.trim("all").log();
```

```ts
// Trim leading and trailing asterisks from 'productCode'
await table.trim("productCode", { character: "*" }).log();
```

```ts
// Right-trim whitespace from 'description' and 'notes' columns
await table.trim(["description", "notes"], { side: "right" }).log();
```

##### truncate()

> **truncate**(`column`, `length`): `this`

Defined in: [src/class/SimpleTable.ts:5373](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5373)

Truncates string values in a specified column to a maximum number of characters.

###### Parameters

###### column

`string`

The column name containing strings to be truncated.

###### length

`number`

The maximum number of characters to keep.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Truncate strings in 'description' column to 50 characters
await table.truncate("description", 50).log();
```

```ts
// Truncate strings in 'name' column to 10 characters
await table.truncate("name", 10).log();
```

##### unnest()

> **unnest**(`column`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5957](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5957)

Expands delimited text, DuckDB lists and fixed-size arrays, and JSON arrays
and objects into rows.

Set `options.separator` to split a string column. Each trimmed substring
replaces the original string in its own row.
For lists and arrays, each element replaces the original value in its own row.
For JSON objects, each top-level property produces a row with a string key and a
JSON value. The key and value columns replace the original object column.
Key, value and index names must be distinct from each other and all input
columns, including the column being expanded.
Other columns are copied onto each output row. An empty or null list, array,
or object produces zero rows by default.

With `loadArray()`, declare `JSON` for variable-length arrays or
`FLOAT[n]` for fixed-size float arrays.

A JSON column must contain arrays or objects of a single shape. The first non-null
value determines the shape by default, and an empty or all-null column uses the
array shape. A key or value column name selects the object shape. An index column
name selects the array shape. Use `sort()` to order object rows by their keys.

To expand multiple levels, chain `unnest()` calls. Use
[addColumn()](#addcolumn) to put a nested array or object into its
own column when you need to expand it next.

###### Parameters

###### column

`string`

The name of the column to expand.

###### options?

Settings for expanding the column. Defaults to `{}`.

###### indexColumn?

`string`

An optional output column for the one-based position within each list or array.

###### keepEmpty?

`boolean`

Emit one row with null outputs for each empty or null list, array, or object. Defaults to `false`.

###### keyColumn?

`string`

The output column for JSON object keys. Defaults to `"key"`.

###### separator?

`string`

The delimiter for splitting a string column. Use this option by itself.

###### valueColumn?

`string`

The output column for JSON object values. Defaults to `"value"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Split text on commas and trim the pieces. Both rows keep id 1.
// The tags values are "red" and "blue".
await table
  .loadArray([{ id: 1, tags: "red, blue" }])
  .unnest("tags", { separator: "," })
  .log();
```

```ts
// Expand JSON arrays of different lengths. Team A gets two rows, and team B gets one.
await table
  .loadArray(
    [
      { team: "A", scores: [12, 18] },
      { team: "B", scores: [15] },
    ],
    { columnTypes: { scores: "JSON" } },
  )
  .unnest("scores")
  .log();
```

```ts
// Expand a fixed-size array. Station A gets a row for each reading.
await table
  .loadArray([{ station: "A", readings: [18.5, 20.5] }], {
    columnTypes: { readings: "FLOAT[2]" },
  })
  .unnest("readings")
  .log();
```

```ts
// Expand a JSON array and number its elements starting at 1.
// Order 1 gets two rows. Orders 2 and 3 each get a row with null items and itemNumber.
await table
  .loadArray(
    [
      { orderId: 1, items: [{ name: "tea" }, { name: "coffee" }] },
      { orderId: 2, items: [] },
      { orderId: 3, items: null },
    ],
    { columnTypes: { items: "JSON" } },
  )
  .unnest("items", { indexColumn: "itemNumber", keepEmpty: true })
  .log();
```

```ts
// Expand a JSON object. The key and value columns replace inventory.
// The rows have key "coffee" with value 3 and key "tea" with value 7.
await table
  .loadArray([{ store: "East", inventory: { tea: 7, coffee: 3 } }], {
    columnTypes: { inventory: "JSON" },
  })
  .unnest("inventory")
  .sort({ key: "asc" })
  .log();
```

```ts
// Name the key and value columns product and stock.
// Store West stays in the result with null product and stock.
await table
  .loadArray(
    [
      { store: "East", inventory: { tea: 7 } },
      { store: "West", inventory: {} },
    ],
    { columnTypes: { inventory: "JSON" } },
  )
  .unnest("inventory", { keyColumn: "product", valueColumn: "stock", keepEmpty: true })
  .sort({ store: "asc" })
  .log();
```

```ts
// Chain unnest() calls to expand deeply nested JSON.
// First make one row per store, then one row per product in that store.
const inventory = {
  East: { tea: 7, coffee: 3 },
  West: { tea: 2 },
};

await table
  .loadArray([{ inventory }], {
    columnTypes: { inventory: "JSON" },
  })
  .unnest("inventory", { keyColumn: "store", valueColumn: "products" })
  .unnest("products", { keyColumn: "product", valueColumn: "stock" })
  .sort({ store: "asc", product: "asc" })
  .log();
```

###### Throws

If options conflict, the column is missing or incompatible with the options, the JSON shapes differ, or output names collide.

##### updateColumn()

> **updateColumn**(`column`, `definition`): `this`

Defined in: [src/class/SimpleTable.ts:6166](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L6166)

Updates values in a specified column using a SQL expression.
With the default `SimpleDB.expressionSyntax: "js"`, expressions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.

###### Parameters

###### column

`string`

The name of the column to be updated.

###### definition

`string`

The SQL expression used to set the new values in the column (e.g., `"column1 * 2"`, `"UPPER(column_name)"`).

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Update 'column1' with the left 5 characters of 'column2'
await table.updateColumn("column1", `LEFT(column2, 5)`).log();
```

```ts
// Double the values in 'price' column
await table.updateColumn("price", `price * 2`).log();
```

```ts
// Set 'status' to 'active' where 'isActive' is true
await table.updateColumn("status", `CASE WHEN isActive THEN 'active' ELSE 'inactive' END`).log();
```

```ts
// Update an existing column with a value from a JSON object using dot notation.
await table.loadArray([{ count: 0, details: { count: 3 } }], {
  columnTypes: { details: "JSON" },
})
  .updateColumn("count", "details.count")
  .log();
```

##### updateWithJS()

> **updateWithJS**(`dataModifier`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:7394](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L7394)

Updates data in the table using a JavaScript function. The function receives the existing rows as an array of objects and must return the modified rows as an array of objects.
This method offers high flexibility for data manipulation but can be slow for large tables as it involves transferring data between DuckDB and JavaScript.
Before writing a JavaScript callback, check for an existing SDA method that
performs the same operation; it will usually be faster and more efficient.
Existing integer and enum columns retain their types. Fractional or
out-of-range integers and unknown enum members throw when written. The
original table is replaced after all callback results have been converted
successfully.

If the table has geometry columns, the callback can read and modify their
GeoJSON geometry objects directly. Extra properties added to these objects
are ignored; create new columns on the returned rows to store additional
attributes. All geometry columns must use EPSG:4326; use reproject() first
if needed.

###### Parameters

###### dataModifier

((`rows`) => `Promise`\<`object`[]\>) \| ((`rows`) => `object`[])

A synchronous or asynchronous function that takes the existing rows (as an array of objects) and returns the modified rows (as an array of objects).

###### options?

An optional object with configuration options:

###### batchSize?

`number`

If provided, rows are processed in batches of this size instead of all at once, so large tables don't have to be materialized entirely in memory. This limits input rows per batch, but does not eliminate conversion work or bound geometry size or callback output expansion. The modifier function is called once per batch. Tables with a column named `rowid` or `__sda_rowid` (case-insensitive) are rejected before the modifier runs; rename the column or omit batchSize.

###### columnTypes?

\{\[`key`: `string`\]: `string`; \}

Explicit types for newly added columns, following loadArray's columnTypes contract. Declare geometry as GEOMETRY('EPSG:4326'); geometry is never inferred from object shape. Existing columns cannot be redeclared.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Double the value in each row with a JavaScript callback.
await table.loadArray([{ value: 1 }, { value: 2 }])
  .updateWithJS((rows) => rows.map((row) => ({
    value: Number(row.value) * 2,
  })))
  .log();
```

```ts
// Process two rows per callback to limit how many rows are handled at once.
await table.loadArray([{ value: 1 }, { value: 2 }, { value: 3 }])
  .updateWithJS((rows) => rows.map((row) => ({
    value: Number(row.value) * 2,
  })), { batchSize: 2 })
  .log();
```

```ts
// Add a JSON object column to keep related attributes together.
await table.loadArray([{ name: "Station" }])
  .updateWithJS((rows) => rows.map((row) => ({
    ...row, details: { active: true, category: "weather" },
  })), { columnTypes: { details: "JSON" } })
  .log();
```

```ts
// Add a three-element float vector, such as an embedding.
await table.loadArray([{ name: "Station" }])
  .updateWithJS((rows) => rows.map((row) => ({
    ...row, embedding: [0.25, 0.5, 0.75],
  })), { columnTypes: { embedding: "FLOAT[3]" } })
  .log();
```

```ts
// Move each point slightly east by editing its longitude.
await sdb.newTable().loadArray([{
  geom: { type: "Point", coordinates: [-73, 45] },
}], { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } })
  .updateWithJS((rows) => rows.map((row) => {
    // This example loads only Points. Narrow the type for coordinate access.
    const geom = row.geom as { type: "Point"; coordinates: number[] } | null;
    if (geom !== null) geom.coordinates[0] += 0.01;
    return row;
  })).log();
```

```ts
// Create a geometry column from longitude and latitude values.
await sdb.newTable().loadArray([{ longitude: -73, latitude: 45 }])
  .updateWithJS((rows) => rows.map((row) => ({
    ...row, geom: { type: "Point", coordinates: [row.longitude, row.latitude] },
  })), { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } }).log();
```

##### upper()

> **upper**(`columns`): `this`

Defined in: [src/class/SimpleTable.ts:5326](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5326)

Converts string values in the specified columns to uppercase.

###### Parameters

###### columns

`string` \| `string`[]

The column name or an array of column names to be converted to uppercase.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Convert strings in 'column1' to uppercase
await table.upper("column1").log();
```

```ts
// Convert strings in 'column1' and 'column2' to uppercase
await table.upper(["column1", "column2"]).log();
```

#### Vector Operations

##### normalizeVector()

> **normalizeVector**(`column`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:5739](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L5739)

Normalizes a numeric vector column. By default, each dimension is scaled
independently to `[0, 1]` across rows: all first elements together, all
second elements together, and so on. With `normalization: "rowL2"`, each
row is scaled to Euclidean unit length while preserving its direction;
zero vectors remain zero.

The input may be a numeric LIST or fixed-size ARRAY. The output is a
fixed-size DOUBLE ARRAY. Converting large integers and exact decimals to
DOUBLE can lose precision. With `"dimensionMinMax"`, a dimension whose
converted values are all equal cannot be normalized.

###### Parameters

###### column

`string`

The numeric vector column to normalize.

###### newColumn

`string`

An unused name for the normalized DOUBLE vector.

###### options?

Normalization settings.

###### normalization?

`"dimensionMinMax"` \| `"rowL2"`

`"dimensionMinMax"` scales each dimension
across rows; `"rowL2"` scales each row to unit length. Defaults to
`"dimensionMinMax"`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Scale each dimension across rows to [0, 1] in a new column.
await table
  .normalizeVector("features", "scaledFeatures")
  .log();
```

```ts
// Store unit vectors in a new column. Zero vectors stay zero.
await table
  .normalizeVector("features", "unit", { normalization: "rowL2" })
  .log();
```

#### Vector Search

##### createVssIndex()

> **createVssIndex**(`column`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1172](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1172)

Creates a vector similarity search (VSS) index on a specified column using DuckDB's [VSS extension](https://duckdb.org/docs/stable/extensions/vss).

If a VSS index already exists on the table, this method will skip creation and log a message (when verbose is enabled), unless the `overwrite` option is set to `true`.
The index definition is recorded in [indexes](#indexes).

###### Parameters

###### column

`string`

The name of the column containing vector embeddings (must be FLOAT array type).

###### options?

An optional object with configuration options:

###### efConstruction?

`number`

The number of candidate vertices to consider during index construction. Higher values result in more accurate indexes but increase build time. Defaults to 128.

###### efSearch?

`number`

The number of candidates considered during HNSW search. Higher values can improve recall but increase search time. Defaults to 512 when building a new index. Reusing an index preserves its setting.

###### M?

`number`

The maximum number of neighbors to keep for each vertex in the graph. Higher values result in more accurate indexes but increase build time and memory usage. Defaults to 16.

###### overwrite?

`boolean`

If `true`, drops and recreates the index even if it already exists. Defaults to `false`.

###### verbose?

`boolean`

If `true`, logs VSS index creation status. Defaults to `false`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Load data that already contains an embedding column
await table
  .loadData("data.csv")
  .createVssIndex("embedding_column").log();
```

```ts
// Recreate an existing index
await table.createVssIndex("embedding_column", {
  overwrite: true,
}).log();
```

```ts
// Create index with verbose logging
await table.createVssIndex("embedding_column", {
  verbose: true,
}).log();
// Logs: 'Creating VSS index on "embedding_column" column...'
// Logs: "VSS index created successfully."
```

```ts
// Create index with custom HNSW parameters for higher accuracy
await table.createVssIndex("embedding_column", {
  efConstruction: 256,
  efSearch: 1024,
  M: 32,
}).log();
```

##### hdbscan()

> **hdbscan**(`columns`, `newColumn`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1340](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1340)

Groups rows with similar numeric features using HDBSCAN, without requiring
a predefined number of clusters. Adds a VARCHAR column containing
`"cluster-0"`, `"cluster-1"`, etc., or `"noise"` for rows outside clusters.
Labels identify groups, not their rank.

Accepts a numeric vector column or several numeric scalar columns. Features
are used as supplied. If their scales differ, consider preparing them with
`normalize()`, `zScore()`, or `normalizeVector()` before clustering.

Exact clustering is the default and can be expensive for large datasets.
Set `approximate: true` to use approximate clustering, which can produce
different results, including between repeated runs.

###### Parameters

###### columns

`string` \| `string`[]

A numeric vector column, or numeric scalar columns in
feature-dimension order.

###### newColumn

`string`

The cluster-label column to create.

###### options?

HDBSCAN clustering and output settings.

###### allowSingleCluster?

`boolean`

Allow a result with just one cluster,
possibly alongside noise. Defaults to `false`. Setting this to `true` can
favor one broad group, even when there is little meaningful structure.

###### approximate?

`boolean`

Use approximate clustering. Defaults to `false`.

###### membershipScoreColumn?

`string`

Optional DOUBLE column for membership
strength from `0` to `1`. Higher values indicate stronger membership in the
assigned cluster; noise scores `0`.

###### metric?

`"euclidean"` \| `"cosine"`

Use `"euclidean"` to compare feature values, or
`"cosine"` to compare vector direction regardless of overall magnitude.
Defaults to `"euclidean"`.

###### minClusterSize?

`number`

Minimum cluster size, from `2` through the
row count. Defaults to `5`.

###### minSamples?

`number`

Number of neighbors used to estimate local
density, excluding the point itself. Higher values make clustering more
conservative, generally labeling more rows as noise. Set this separately
to adjust density sensitivity independently of minimum cluster size.
Defaults to `minClusterSize`.

###### outlierScoreColumn?

`string`

Optional DOUBLE column for outlier
scores from `0` to `1`. Higher values indicate more unusual rows relative to
their surroundings, including within clusters. This is not necessarily
`1 - membershipScore`.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
// Cluster numeric columns and add membership and outlier scores.
await table
  .hdbscan(["height", "weight"], "cluster", {
    minClusterSize: 5,
    membershipScoreColumn: "membership",
    outlierScoreColumn: "outlierScore",
  })
  .log();
```

```ts
// Scale vector dimensions before clustering.
await table
  .normalizeVector("features", "scaledFeatures")
  .hdbscan("scaledFeatures", "cluster")
  .log();
```

##### umap()

> **umap**(`columns`, `options?`): `this`

Defined in: [src/class/SimpleTable.ts:1262](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleTable.ts#L1262)

Reduces numeric features, such as embeddings, to a two-dimensional UMAP
projection. The resulting coordinates are added as `umapX` and `umapY`,
while all existing columns (including the source feature columns), their
values and types, and the input row order are preserved. DuckDB computes
neighbors and the fuzzy graph; TypeScript optimizes the coordinates without
copying the input vectors into JavaScript. Neighbor search is selected
automatically.

Accepts a numeric LIST or ARRAY column, or an array of numeric scalar column
names combined internally into a vector in the supplied order. Features
must be finite and non-null; vectors must be nonempty and equally sized.
Features are converted to DOUBLE without automatic scaling. Large integers
and exact decimals can lose precision in this conversion. If feature scales
differ, consider `normalize()` or `zScore()` before projection.

The defaults are a starting point for exploration. To adjust the projection:

- `neighbors` (default `15`): How many nearby points influence the layout.
  Smaller values emphasize local detail but can fragment groups. Larger
  values emphasize broader structure, can hide local detail, and generally
  require more time and memory.
- `metric` (default `"euclidean"`): How similarity is measured. Euclidean
  compares distance, including differences in vector magnitude. Cosine
  compares direction, ignoring magnitude. Choose according to what makes
  vectors similar in your data; neither is universally better.
- `epochs` (default `200`): How many passes refine the coordinates. Fewer
  passes finish sooner but may leave the layout unfinished. More passes
  allow further refinement and take longer, with diminishing returns.
- `minDistance` (default `0.1`): How tightly points can group in the
  projection. Smaller values allow tighter clumps; larger values spread
  points out. This changes the layout's appearance, not an accuracy level
  or the number of optimization passes.
- `learningRate` (default `1`): The initial size of coordinate adjustments.
  Smaller values make gentler adjustments and may need more epochs. Larger
  values make bigger adjustments but can overshoot useful positions. This
  does not change the number of passes.
- `negativeSamples` (default `5`): How many random points are sampled for
  repulsion per attractive update. Smaller values reduce work and
  repulsion; larger values increase both, tending to separate unrelated
  points more strongly. More samples do not guarantee a better projection.

###### Parameters

###### columns

`string` \| `string`[]

A numeric vector column name, or a nonempty array of numeric scalar column names in feature order. Use a one-element array for a single scalar feature.

###### options?

Optional projection settings.

###### epochs?

`number`

Integer number of refinement passes, at least 1. Defaults to 200.

###### learningRate?

`number`

Finite, positive initial learning rate. Defaults to 1.

###### metric?

`"euclidean"` \| `"cosine"`

Input distance metric: "euclidean" or "cosine". Defaults to "euclidean".

###### minDistance?

`number`

Grouping distance parameter between 0 and 1. Defaults to 0.1.

###### negativeSamples?

`number`

Integer number of samples used to separate unrelated points, at least 1. Defaults to 5.

###### neighbors?

`number`

Neighborhood size, including the point itself. Integer of at least 2, clamped to row count minus one. Defaults to 15.

###### seed?

`number`

Integer used to initialize random choices. Defaults to 42.

###### Returns

`this`

The table, so methods can be chained.

###### Examples

```ts
await table.umap("embedding", {
  metric: "cosine",
  seed: 42,
}).log();
```

```ts
await table.umap("embedding", {
  neighbors: 30,
  minDistance: 0.25,
}).selectColumns(["label", "umapX", "umapY"]).log();
```

```ts
await table
  .umap(["height", "weight", "age"], { seed: 42 })
  .log();
```

## Other

### SDAError

Defined in: [src/class/SDAError.ts:19](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SDAError.ts#L19)

An error thrown when a SQL query fails. It carries the SDA method that
triggered the query, the parameters passed to it, the SQL query itself,
and the original error as `cause`.

#### Example

```ts
try {
  await table.selectColumns("aColumnThatDoesNotExist").run();
} catch (error) {
  if (error instanceof SDAError) {
    console.log(error.method); // "selectColumns()"
    console.log(error.query); // The SQL query that failed
    console.log(error.cause); // The original DuckDB error
  }
}
```

#### Extends

- `Error`

#### Constructors

##### Constructor

> **new SDAError**(`options`): [`SDAError`](#sdaerror)

Defined in: [src/class/SDAError.ts:53](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SDAError.ts#L53)

Creates an error that preserves the failing query and its original cause.

###### Parameters

###### options

Details of the failed query.

###### cause

`unknown`

The original error thrown while executing the query.

###### method

`string` \| `null`

The SDA method that triggered the query, or `null`.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

The method's arguments, or `null`.

###### query

`string`

The SQL statement that failed.

###### Returns

[`SDAError`](#sdaerror)

###### Example

```ts
const error = new SDAError({
  method: "example()",
  parameters: { column: "missing" },
  query: "SELECT missing FROM data",
  cause: new Error("Column not found"),
});
console.log(error.method, error.cause);
```

###### Overrides

`Error.constructor`

#### Properties

##### cause?

> `optional` **cause?**: `unknown`

Defined in: node\_modules/typescript/lib/lib.es2022.error.d.ts:24

###### Inherited from

`Error.cause`

##### message

> **message**: `string`

Defined in: node\_modules/typescript/lib/lib.es5.d.ts:1075

###### Inherited from

`Error.message`

##### method

> **method**: `string` \| `null`

Defined in: [src/class/SDAError.ts:23](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SDAError.ts#L23)

The SDA method that triggered the failing query.

##### name

> **name**: `string`

Defined in: node\_modules/typescript/lib/lib.es5.d.ts:1074

###### Inherited from

`Error.name`

##### parameters

> **parameters**: \{\[`key`: `string`\]: `unknown`; \} \| `null`

Defined in: [src/class/SDAError.ts:27](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SDAError.ts#L27)

The parameters passed to the method.

##### query

> **query**: `string`

Defined in: [src/class/SDAError.ts:31](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SDAError.ts#L31)

The SQL query that failed.

##### stack?

> `optional` **stack?**: `string`

Defined in: node\_modules/typescript/lib/lib.es5.d.ts:1076

###### Inherited from

`Error.stack`

##### stackTraceLimit

> `static` **stackTraceLimit**: `number`

Defined in: node\_modules/@types/node/globals.d.ts:68

The `Error.stackTraceLimit` property specifies the number of stack frames
collected by a stack trace (whether generated by `new Error().stack` or
`Error.captureStackTrace(obj)`).

The default value is `10` but may be set to any valid JavaScript number. Changes
will affect any stack trace captured _after_ the value has been changed.

If set to a non-number value, or set to a negative number, stack traces will
not capture any frames.

###### Inherited from

`Error.stackTraceLimit`

#### Methods

##### captureStackTrace()

> `static` **captureStackTrace**(`targetObject`, `constructorOpt?`): `void`

Defined in: node\_modules/@types/node/globals.d.ts:52

Creates a `.stack` property on `targetObject`, which when accessed returns
a string representing the location in the code at which
`Error.captureStackTrace()` was called.

```js
const myObject = {};
Error.captureStackTrace(myObject);
myObject.stack;  // Similar to `new Error().stack`
```

The first line of the trace will be prefixed with
`${myObject.name}: ${myObject.message}`.

The optional `constructorOpt` argument accepts a function. If given, all frames
above `constructorOpt`, including `constructorOpt`, will be omitted from the
generated stack trace.

The `constructorOpt` argument is useful for hiding implementation
details of error generation from the user. For instance:

```js
function a() {
  b();
}

function b() {
  c();
}

function c() {
  // Create an error without stack trace to avoid calculating the stack trace twice.
  const { stackTraceLimit } = Error;
  Error.stackTraceLimit = 0;
  const error = new Error();
  Error.stackTraceLimit = stackTraceLimit;

  // Capture the stack trace above function b
  Error.captureStackTrace(error, b); // Neither function c, nor b is included in the stack trace
  throw error;
}

a();
```

###### Parameters

###### targetObject

`object`

###### constructorOpt?

`Function`

###### Returns

`void`

###### Inherited from

`Error.captureStackTrace`

##### prepareStackTrace()

> `static` **prepareStackTrace**(`err`, `stackTraces`): `any`

Defined in: node\_modules/@types/node/globals.d.ts:56

###### Parameters

###### err

`Error`

###### stackTraces

`CallSite`[]

###### Returns

`any`

###### See

https://v8.dev/docs/stack-trace-api#customizing-stack-traces

###### Inherited from

`Error.prepareStackTrace`

***

### SimpleDB

Defined in: [src/class/SimpleDB.ts:69](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L69)

Manages a DuckDB database instance, providing a simplified interface for database operations.

#### Examples

```ts
// Create an in-memory database instance
const sdb = new SimpleDB();
// Create a table, load a CSV file, and log its first few rows
const employees = await sdb
  .newTable("employees")
  .loadData("./employees.csv")
  .log();
// Close the database connection and clean up resources
await sdb.close();
```

```ts
// Open or create a persistent DuckDB database. Changes persist in this file.
const sdb = new SimpleDB({ file: "./my_database.db" });
// Perform database operations...
// Execute pending work, save SDA metadata, and close the database connection
await sdb.close();
```

```ts
// Create a database instance with custom options
const sdb = new SimpleDB({
  logSQL: true, // Log SQL immediately before it runs
  rowsToLog: 20 // Set the number of rows to log by default
});
```

#### Extends

- `default`

#### Type Parameters

##### Table

`Table` *extends* [`SimpleTable`](#simpletable) = [`SimpleTable`](#simpletable)

#### Constructors

##### Constructor

> **new SimpleDB**\<`Table`\>(`options?`): [`SimpleDB`](#simpledb)\<`Table`\>

Defined in: [src/class/SimpleDB.ts:398](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L398)

Creates a new SimpleDB instance.

DuckDB sessions use UTC so temporal parsing, extraction, and returned
`TIMESTAMP WITH TIME ZONE` strings are consistent across environments.

Existing tables and SDA index metadata are restored on first use. The
`__sda` schema is reserved for versioned SDA metadata. SQLite files can be
imported with `loadDB()` but cannot be used as the persistent database.
Newly created database files use the latest storage format supported by
the bundled DuckDB version.

###### Parameters

###### options?

Configuration options for the SimpleDB instance.

###### cacheVerbose?

`boolean`

Whether to log cache hits and misses, code and input changes, TTL status, and cache read/write timing.

###### charsToLog?

`number`

The maximum characters to display for text and stringified nested cells, including truncation markers (default: 75). Independent of column width. Use Infinity for unlimited text.

###### duckDbCache?

`boolean` \| `null`

A flag indicating whether to use DuckDB's external file cache.

###### explainSQL?

`boolean`

A flag indicating whether to log DuckDB query plans for supported statements.

###### expressionSyntax?

`"sql"` \| `"js"`

Operator syntax for expressions and custom queries: `"js"` (default) translates JavaScript-style operators in SQL expressions; `"sql"` preserves SQL unchanged.

###### file?

`string`

A `.db` or `.duckdb` file to open or create. Defaults to an in-memory database.

###### logDuration?

`boolean`

A flag indicating whether to log the total execution duration.

###### logSQL?

`boolean`

A flag indicating whether to log SQL immediately before execution.

###### memoryLimit?

`string`

The maximum amount of memory DuckDB is allowed to use (e.g., `'4GB'`). Defaults to 80% of system RAM.

###### overwrite?

`boolean`

If true, replaces an existing file on first use. Defaults to false, which opens the existing file.

###### progressBar?

`boolean`

A flag indicating whether to display a progress bar for long-running operations.

###### readOnly?

`boolean`

Opens an existing DuckDB file read-only. Defaults to false. Requires a file and cannot be combined with overwrite.

###### rowsToLog?

`number`

The number of rows to display when logging a table.

###### tempDir?

`string`

The path to the directory used for temporary files when data exceeds the memory limit (e.g., `'/tmp/duckdb_swap'`). Defaults to `.tmp` for in-memory databases or `<file>.tmp` for file-based databases. Automatically removed when calling `close()`.

###### typesToLog?

`boolean`

A flag indicating whether to include data types when logging a table.

###### Returns

[`SimpleDB`](#simpledb)\<`Table`\>

###### Example

```ts
const sdb = new SimpleDB({
  logSQL: true,
  explainSQL: true,
});
```

###### Overrides

`Simple.constructor`

#### DuckDB

##### customQuery()

> **customQuery**(`query`, `options?`): `Promise`\<`object`[] \| `null`\>

Defined in: [src/class/SimpleDB.ts:866](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L866)

Executes a custom SQL query directly against the DuckDB instance.
With the default `SimpleDB.expressionSyntax: "js"`, queries support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
Queries run in UTC. When data is returned, temporal values use the same
JavaScript representations as `SimpleTable.getData()`.

Pending table operations run before the SQL query. For a table created
by the query, `getTable()` returns a `SimpleTable` instance.

`customQuery()` bypasses the dependency and table-generation tracking used
by `SimpleTable.cache()`. Reading or changing a table with `customQuery()`
can therefore cause `cache()` to return stale data. Include a value that
identifies the custom query's dependencies in the cache's `options.inputs`
(such as a table content hash), or use tracked `SimpleTable` methods.

###### Parameters

###### query

`string`

The SQL query string to execute.

###### options?

Configuration options for the query.

###### returnData?

`boolean`

If `true`, the query result is returned. Defaults to `false`.

###### table?

`string`

The name of the table associated with the query, primarily used for debugging and logging.

###### Returns

`Promise`\<`object`[] \| `null`\>

A promise that resolves to the query result as an array of objects if `returnData` is `true`, otherwise `null`.

###### Examples

```ts
// Create a table with SQL, then retrieve and log it
sdb.newTable("observations").loadArray([{ year: 2024, value: 0 }]);
await sdb.customQuery("CREATE TABLE annual AS SELECT * FROM observations");
const annual = await sdb.getTable("annual");
await annual.log();
```

```ts
// Execute a query and return the results
const youngEmployees = await sdb.customQuery(
  "SELECT * FROM employees WHERE age < 30",
  { returnData: true }
);
console.log(youngEmployees);
```

##### getExtensions()

> **getExtensions**(): `Promise`\<`object`[]\>

Defined in: [src/class/SimpleDB.ts:806](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L806)

Returns a list of installed DuckDB extensions.

###### Returns

`Promise`\<`object`[]\>

A promise that resolves to an array of objects, each representing an installed extension.

###### Example

```ts
// Get a list of all installed extensions
const extensions = await sdb.getExtensions();
console.log(extensions); // Output: [{ extension_name: "spatial", loaded: true, ... }]
```

#### File Operations

##### loadDB()

> **loadDB**(`file`): `Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

Defined in: [src/class/SimpleDB.ts:927](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L927)

Imports a copy of a `.db` or `.duckdb` (DuckDB) or `.sqlite` (SQLite)
file into the current database. The source is opened read-only and detached
after importing; subsequent transformations do not modify the source file.
Imports work with in-memory and writable persistent databases. Existing
table-name conflicts are rejected. A failed import may leave partial changes
in the destination database.

DuckDB files restore embedded SDA index definitions when present. SQLite
imports copy data without SDA index metadata. The `__sda` schema is reserved
for SDA metadata.
To edit an existing DuckDB file in place, use `new SimpleDB({ file })`.

###### Parameters

###### file

`string`

The relative or absolute path to the database file.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

A promise that resolves to the database, so methods can be chained.

###### Examples

```ts
// Load a DuckDB database file
await sdb.loadDB("./my_database.db");
```

```ts
// Import SQLite tables without modifying the original file
await sdb.loadDB("./my_database.sqlite");
```

```ts
// Import a copy into a persistent DuckDB database
const sdb = new SimpleDB({ file: "./analysis.duckdb" });
await sdb.loadDB("./archive.db");
await sdb.close();
```

##### writeDB()

> **writeDB**(`file`, `options?`): `Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

Defined in: [src/class/SimpleDB.ts:973](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L973)

Exports a snapshot of the current database after executing pending work.
Does not change the working database or where subsequent changes persist.
DuckDB outputs (`.db` and `.duckdb`) preserve database objects and embed SDA
index definitions in the reserved `__sda` schema. They use the latest storage
format supported by the bundled DuckDB version.

SQLite output (`.sqlite`) materializes main-schema tables and views as
tables. It does not preserve DuckDB schemas, indexes, constraints, or SDA
metadata, and SQLite type conversion may lose type information. Unsupported
conversions fail without replacing an existing destination.

Existing files require explicit overwrite permission. The completed export
is published only after its connection is detached. Database files attached
to this instance, directories, and symbolic links cannot be replaced.

###### Parameters

###### file

`string`

The relative or absolute path to the output file.

###### options?

Configuration options for writing the database.

###### metadata?

`boolean`

If false, omits logical SDA index definitions from DuckDB exports. Defaults to true. Does not control physical indexes; SQLite exports never include SDA metadata.

###### overwrite?

`boolean`

If true, permits atomic replacement of an existing output file. Defaults to false.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

A promise that resolves to the database, so methods can be chained.

###### Examples

```ts
// Write the current database to a DuckDB file
await sdb.writeDB("./my_exported_database.db");
```

```ts
// Explicitly replace an earlier snapshot
await sdb.writeDB("./my_exported_database.duckdb", { overwrite: true });
```

```ts
// Export table data for use with SQLite
await sdb.writeDB("./my_exported_database.sqlite");
```

#### Lifecycle

##### close()

> **close**(`options?`): `Promise`\<[`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>\>

Defined in: [src/class/SimpleDB.ts:1036](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L1036)

Executes pending transformations, saves SDA metadata for writable persistent
databases, and closes the connection and instance. Also cleans up temporary
files and, by default, prunes unused table cache entries after a run that
uses the cache.

###### Parameters

###### options?

###### pruneCache?

`boolean`

Whether to prune unused table cache entries. Defaults to `true`.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>\>

A promise that resolves to the SimpleDB instance after cleanup.

###### Examples

```ts
// close() executes queued transformations before cleaning up resources.
table.loadData("data.csv").convert({ price: "number" });
await sdb.close();
```

```ts
// Preserve entries in a shared table cache when closing a test database.
await sdb.close({ pruneCache: false });
```

###### Throws

An error after cleanup when pending execution or cleanup fails.

##### run()

> **run**(): `Promise`\<[`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>\>

Defined in: [src/class/SimpleDB.ts:1004](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L1004)

Executes all queued methods across every table in the database. Sync
builder methods (like `filter()` or `convert()`) only queue their
operation; execution happens when an async observer method (like
`getData()`, `log()`, or `writeData()`) is awaited. Use `run()` when
your script ends in pure mutations with nothing to observe and you want
the work done now.

The whole database is flushed in program order, so operations on
different tables execute exactly in the order they were queued. This is
the database-level counterpart to `SimpleTable.run()`.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>\>

A promise that resolves to the SimpleDB instance once the queued methods have been executed.

###### Example

```ts
// Nothing is observed after the mutations, so run() executes them.
table1.loadData("data1.csv").convert({ price: "number" });
table2.loadData("data2.csv").filter(`price > 0`);
await sdb.run();
```

#### Other

##### charsToLog

> **charsToLog**: `number` \| `undefined`

Defined in: [src/class/Simple.ts:32](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L32)

The maximum number of characters to display for text and stringified nested cells, including the truncation marker. This does not control column width. Set to Infinity to show the entire text.

###### Example

```ts
const sdb = new SimpleDB({ charsToLog: 150 });
await sdb.newTable().loadArray([{ text: "x".repeat(200) }]).log();
```

###### Default Value

`75`

###### Inherited from

`Simple.charsToLog`

##### connection

> **connection**: `DuckDBConnection`

Defined in: [src/class/Simple.ts:40](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L40)

A connection to a DuckDB database.

###### Inherited from

`Simple.connection`

##### db

> **db**: `DuckDBInstance`

Defined in: [src/class/Simple.ts:36](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L36)

A DuckDB database instance.

###### Inherited from

`Simple.db`

##### defaultTableName

> **defaultTableName**: `boolean`

Defined in: [src/class/Simple.ts:46](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L46)

A flag indicating if the table name was assigned by default.

###### Default Value

`false`

###### Inherited from

`Simple.defaultTableName`

##### rowsToLog

> **rowsToLog**: `number`

Defined in: [src/class/Simple.ts:14](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L14)

The number of rows to display when logging a table.

###### Default Value

`10`

###### Inherited from

`Simple.rowsToLog`

##### runQuery

> **runQuery**: (`query`, `connection`, `returnData`, `options`) => `Promise`\<`object`[] \| `null`\>

Defined in: [src/class/Simple.ts:73](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L73)

A function for running SQL queries. Subclasses can wrap this seam to observe
execution while forwarding every argument. To run custom SQL, use
`SimpleDB.customQuery()` instead.

###### Parameters

###### query

`string`

The exact SQL statement to execute.

###### connection

`DuckDBConnection`

The DuckDB connection that executes the statement.

###### returnData

`boolean`

Whether to convert and return result rows.

###### options

Error-attribution, binding, and observability options.

###### explainSQL

`boolean`

Whether to log a supported DuckDB query plan before execution.

###### logSQL

`boolean`

Whether to log the SQL immediately before execution.

###### method

`string` \| `null`

The SDA method responsible for the query, when available.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

The method arguments recorded for error attribution.

###### table?

`string` \| `null`

The table associated with returned values and warnings.

###### values?

`DuckDBValue`[]

Data values bound to placeholders in the SQL statement.

###### Returns

`Promise`\<`object`[] \| `null`\>

The converted rows when requested, otherwise `null`.

###### Example

```ts
const original = table.runQuery;
table.runQuery = (query, connection, returnData, options) => {
  console.log(query);
  return original(query, connection, returnData, options);
};
```

###### Inherited from

`Simple.runQuery`

##### typesToLog

> **typesToLog**: `boolean`

Defined in: [src/class/Simple.ts:20](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/Simple.ts#L20)

A flag indicating whether to include data types when logging a table.

###### Default Value

`false`

###### Inherited from

`Simple.typesToLog`

#### Properties

##### cacheSourcesUsed

> **cacheSourcesUsed**: `string`[]

Defined in: [src/class/SimpleDB.ts:168](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L168)

An array of paths to the data sources used in the cache.

###### Default Value

`[]`

##### cacheTimeSaved

> **cacheTimeSaved**: `number`

Defined in: [src/class/SimpleDB.ts:204](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L204)

The total time saved by using the cache, in milliseconds.

###### Default Value

`0`

##### cacheTimeWriting

> **cacheTimeWriting**: `number`

Defined in: [src/class/SimpleDB.ts:211](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L211)

The total time spent writing to the cache, in milliseconds.

###### Default Value

`0`

##### cacheVerbose

> **cacheVerbose**: `boolean`

Defined in: [src/class/SimpleDB.ts:197](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L197)

Whether to log cache hits and misses, code and input changes, TTL status,
and cache read/write timing.

###### Default Value

`false`

##### duckDbCache

> **duckDbCache**: `boolean` \| `null`

Defined in: [src/class/SimpleDB.ts:269](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L269)

A flag indicating whether to use DuckDB's external file cache.

###### Default Value

`false`

##### durationStart

> **durationStart**: `number` \| `undefined`

Defined in: [src/class/SimpleDB.ts:175](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L175)

A timestamp marking the start of a duration measurement.

###### Default Value

`undefined`

##### explainSQL

> **explainSQL**: `boolean`

Defined in: [src/class/SimpleDB.ts:161](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L161)

Whether to log DuckDB query plans before supported statements execute.

###### Example

```ts
const sdb = new SimpleDB({ explainSQL: true });
```

###### Default Value

`false`

##### expressionSyntax

> `readonly` **expressionSyntax**: `"sql"` \| `"js"`

Defined in: [src/class/SimpleDB.ts:137](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L137)

The operator syntax used by expressions and custom queries in this database.
`"js"` translates JavaScript-style operators (`&&`, `||`, `==`, `===`,
`!==`) and null comparisons within SQL expressions. It does not evaluate
arbitrary JavaScript. `||` remains concatenation when string literals, list
literals, explicit text casts, or `concat()` results make that intent clear.
Otherwise `||` becomes OR; column types are not inferred. Use `concat()`
when concatenation would otherwise be ambiguous, such as `first || last`.
`"sql"` passes SQL through unchanged, including `||` and null comparisons.
Choose the syntax when constructing the database; it applies to all tables.

###### Examples

```ts
const sdb = new SimpleDB({ expressionSyntax: "js" }); // The default mode
// || becomes SQL OR: keep rows where at least one condition is true.
await sdb.newTable().loadArray([{ active: true, admin: false }])
  .filter("active || admin").log();
```

```ts
const sdb = new SimpleDB({ expressionSyntax: "js" });
// && becomes SQL AND: both conditions must be true.
// === becomes SQL =: compare the age with 18.
await sdb.newTable().loadArray([{ active: true, age: 18 }])
  .filter("active && age === 18").log();
```

```ts
const sdb = new SimpleDB({ expressionSyntax: "js" });
// SQL AND and OR also work in JS mode; they pass through unchanged.
// Keep active adults, or anyone who is an admin.
await sdb.newTable().loadArray([{ active: true, age: 18, admin: false }])
  .filter("(active AND age >= 18) OR admin").log();
```

```ts
const sdb = new SimpleDB({ expressionSyntax: "js" });
// Bare column names do not establish concatenation. Use concat() explicitly.
await sdb.newTable().loadArray([{ first: "Jane", last: "Doe" }])
  .addColumn("name", "string", "concat(first, ' ', last)").log();
```

```ts
const sdb = new SimpleDB(); // JS mode is the default
// The string literal ' ' makes concatenation clear, so both || stay unchanged.
await sdb.newTable().loadArray([{ first: "Jane", last: "Doe" }])
  .addColumn("name", "string", "first || ' ' || last").log();
```

```ts
const sdb = new SimpleDB({ expressionSyntax: "sql" });
// SQL mode preserves || as concatenation: the name becomes "Jane Doe".
await sdb.newTable().loadArray([{ first: "Jane", last: "Doe" }])
  .addColumn("name", "string", "first || ' ' || last").log();
```

```ts
const sdb = new SimpleDB({ expressionSyntax: "sql" });
// Use SQL AND and OR for logical conditions; && and || are not translated.
// Both active and adult must be true, unless admin is true.
await sdb.newTable().loadArray([{ active: true, age: 18, admin: false }])
  .filter("(active AND age >= 18) OR admin").log();
```

###### Default Value

`"js"`

##### file

> **file**: `string`

Defined in: [src/class/SimpleDB.ts:291](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L291)

The path to the persistent DuckDB database, opened or created on first use.
If not provided, an in-memory database is used. Imports and exports do not change this path.

###### Default Value

`:memory:`

##### logDuration

> **logDuration**: `boolean`

Defined in: [src/class/SimpleDB.ts:189](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L189)

A flag indicating whether to log the total execution duration.

###### Default Value

`false`

##### logSQL

> **logSQL**: `boolean`

Defined in: [src/class/SimpleDB.ts:149](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L149)

Whether to log each SQL statement immediately before execution.

###### Example

```ts
const sdb = new SimpleDB({ logSQL: true });
```

###### Default Value

`false`

##### memoryLimit

> **memoryLimit**: `string` \| `undefined`

Defined in: [src/class/SimpleDB.ts:276](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L276)

The maximum amount of memory DuckDB is allowed to use (e.g., `'4GB'`). Defaults to 80% of system RAM.

###### Default Value

`undefined`

##### overwrite

> **overwrite**: `boolean`

Defined in: [src/class/SimpleDB.ts:298](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L298)

Whether to replace an existing DuckDB file on first use instead of opening it.

###### Default Value

`false`

##### progressBar

> **progressBar**: `boolean`

Defined in: [src/class/SimpleDB.ts:218](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L218)

A flag indicating whether to display a progress bar for long-running operations.

###### Default Value

`false`

##### readOnly

> **readOnly**: `boolean`

Defined in: [src/class/SimpleDB.ts:314](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L314)

Whether the persistent DuckDB file is opened read-only. Requires an existing
file and cannot be combined with `overwrite`. DuckDB rejects writes to it.

###### Example

```ts
const sdb = new SimpleDB({ file: "./archive.duckdb", readOnly: true });
const table = await sdb.getTable("employees");
await table.log();
await sdb.close();
```

###### Default Value

`false`

##### tableClass

> **tableClass**: new (`name`, `sdb`, `options?`) => `Table`

Defined in: [src/class/SimpleDB.ts:342](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L342)

The class used to create table instances. Defaults to `SimpleTable`.
Override this property when subclassing to ensure all table-creating
methods (e.g., `newTable()`, `clone()`) return instances of your
custom table class.

The class used to create table instances. Defaults to `SimpleTable`.
Override this property when subclassing to ensure all table-creating
methods (e.g., `newTable()`, `clone()`) return instances of your
custom table class.

###### Parameters

###### name

`string`

###### sdb

[`SimpleDB`](#simpledb)

###### options?

###### charsToLog?

`number`

###### rowsToLog?

`number`

###### typesToLog?

`boolean`

###### Returns

`Table`

###### Example

```ts
class MyTable extends SimpleTable {
  customMethod() { return "hello"; }
}

class MyDB extends SimpleDB {
  constructor(options?: SimpleDBOptions) {
    super(options);
    this.tableClass = MyTable;
  }
}

const db = new MyDB();
const table = db.newTable("myTable");
console.log(table.customMethod()); // "hello"
```

###### Default Value

`SimpleTable`

###### Example

```ts
class MyTable extends SimpleTable {
  customMethod() { return "hello"; }
}

class MyDB extends SimpleDB {
  constructor(options?: SimpleDBOptions) {
    super(options);
    this.tableClass = MyTable;
  }
}

const db = new MyDB();
const table = db.newTable("myTable");
console.log(table.customMethod()); // "hello"
```

###### Default Value

`SimpleTable`

##### tableIncrement

> **tableIncrement**: `number`

Defined in: [src/class/SimpleDB.ts:182](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L182)

A counter for incrementing default table names.

###### Default Value

`1`

##### tempDir

> **tempDir**: `string` \| `undefined`

Defined in: [src/class/SimpleDB.ts:283](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L283)

The path to the directory used for temporary files when data exceeds the memory limit (e.g., `'/tmp/duckdb_swap'`). Defaults to `.tmp` for in-memory databases or `<file>.tmp` for file-based databases. Temporary directories are automatically removed when calling `close()`.

###### Default Value

`undefined`

#### Table Management

##### getTable()

> **getTable**(`name`): `Promise`\<`Table`\>

Defined in: [src/class/SimpleDB.ts:632](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L632)

Retrieves an existing table by name, including tables created with `customQuery()`.

###### Parameters

###### name

`string`

The name of the table to retrieve.

###### Returns

`Promise`\<`Table`\>

A promise that resolves to the SimpleTable instance if found.

###### Example

```ts
// Retrieve the "employees" table
const employees = await sdb.getTable("employees");
await employees.log();
```

##### getTableNames()

> **getTableNames**(): `Promise`\<`string`[]\>

Defined in: [src/class/SimpleDB.ts:719](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L719)

Returns an array of all table names in the database, sorted alphabetically.

###### Returns

`Promise`\<`string`[]\>

A promise that resolves to an array of table names.

###### Example

```ts
// Get all table names
const tableNames = await sdb.getTableNames();
console.log(tableNames); // Output: ["employees", "customers"]
```

##### getTables()

> **getTables**(): readonly `Table`[]

Defined in: [src/class/SimpleDB.ts:761](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L761)

Returns an array of all SimpleTable instances in the database.

The returned array is a snapshot and cannot mutate the database's internal
table registry.

###### Returns

readonly `Table`[]

A read-only array of SimpleTable instances.

###### Example

```ts
// Get all SimpleTable instances
const tables = sdb.getTables();
```

##### hasTable()

> **hasTable**(`table`): `Promise`\<`boolean`\>

Defined in: [src/class/SimpleDB.ts:787](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L787)

Checks if a table exists in the database.

###### Parameters

###### table

`string` \| `Table`

The name of the table or a SimpleTable instance.

###### Returns

`Promise`\<`boolean`\>

A promise that resolves to `true` if the table exists, `false` otherwise.

###### Examples

```ts
// Check if a table named "employees" exists
const exists = await sdb.hasTable("employees");
console.log(exists); // Output: true or false
```

```ts
// Check if a SimpleTable instance exists in the database
const myTable = sdb.newTable("my_data");
const existsInstance = await sdb.hasTable(myTable);
console.log(existsInstance); // Output: true or false
```

##### logTableNames()

> **logTableNames**(): `Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

Defined in: [src/class/SimpleDB.ts:736](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L736)

Logs the names of all tables in the database to the console, sorted alphabetically.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

A promise that resolves to the database, so methods can be chained.

###### Example

```ts
// Log all table names to the console
await sdb.logTableNames();
// Example output: SimpleDB - Tables:  ["employees","customers"]
```

##### newTable()

> **newTable**(`name?`): `Table`

Defined in: [src/class/SimpleDB.ts:584](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L584)

Creates a new SimpleTable instance within the database.
The name must be unique among registered tables, ignoring ASCII letter case.

###### Parameters

###### name?

`string`

The name of the new table. If not provided, a default name is generated (e.g., "table1").

###### Returns

`Table`

A new table instance.

###### Examples

```ts
// Create a table with a default name (e.g., "table1", "table2", etc.)
const dataTable = await sdb
  .newTable()
  .loadArray([{ value: 1 }])
  .log();
```

```ts
// Create a table with a specific name
const employees = await sdb
  .newTable("employees")
  .loadData("employees.csv")
  .log();
```

##### removeTables()

> **removeTables**(`tables`): `Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

Defined in: [src/class/SimpleDB.ts:669](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L669)

Removes one or more tables from the database.

###### Parameters

###### tables

`string` \| `Table` \| (`string` \| `Table`)[]

A single table or an array of tables to remove, specified by name or as SimpleTable instances. Pass `"all"` to remove all tables.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

A promise that resolves to the database, so methods can be chained.

###### Examples

```ts
// Remove a single table by name
await sdb.removeTables("employees");
```

```ts
// Remove multiple tables by name
await sdb.removeTables(["customers", "products"]);
```

```ts
// Remove a single table using a SimpleTable instance
const employeesTable = sdb.newTable("employees");
// ... load data ...
await sdb.removeTables(employeesTable);
```

```ts
// Remove all tables
await sdb.removeTables("all");
```

##### selectTables()

> **selectTables**(`tables`): `Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

Defined in: [src/class/SimpleDB.ts:701](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/class/SimpleDB.ts#L701)

Selects one or more tables to keep in the database, removing all others.

###### Parameters

###### tables

`string` \| `Table` \| (`string` \| `Table`)[]

A single table or an array of tables to select, specified by name or as SimpleTable instances.

###### Returns

`Promise`\<[`SimpleDB`](#simpledb)\<`Table`\>\>

A promise that resolves to the database, so methods can be chained.

###### Examples

```ts
// Select a single table by name, removing all other tables
await sdb.selectTables("employees");
```

```ts
// Select multiple tables by name, removing all other tables
await sdb.selectTables(["customers", "products"]);
```

```ts
// Select a single table using a SimpleTable instance
const employeesTable = sdb.newTable("employees");
// ... load data ...
await sdb.selectTables(employeesTable);
```

***

### assertNewColumns()

> **assertNewColumns**(`schema`, `newColumns`, `method`): `void`

Defined in: [src/helpers/assertNewColumns.ts:19](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/assertNewColumns.ts#L19)

Checks proposed output names against the input schema and each other.
DuckDB treats ASCII letters as case insensitive even in quoted identifiers.
Run this check with the schema at the point the operation executes.

#### Parameters

##### schema

\{\[`column`: `string`\]: `string`; \}

The columns that must remain available under their current names.

##### newColumns

`string`[]

Names to add in this operation.

##### method

`string`

Calling method name, including parentheses.

#### Returns

`void`

Nothing. Throws on the first conflicting name.

#### Example

```ts
assertNewColumns({ id: "INTEGER" }, ["label", "score"], "classify()");
```

***

### createDirectory()

> **createDirectory**(`path`): `void`

Defined in: [src/helpers/createDirectory.ts:17](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/createDirectory.ts#L17)

Creates missing directories in an output path, including parent directories.
Non-hidden path segments containing a dot are treated as filenames and omitted.

#### Parameters

##### path

`string`

An output file path or a directory path without dotted segments.

#### Returns

`void`

Nothing. Existing directories are left unchanged.

#### Example

```ts
import { createDirectory } from "@nshiab/simple-data-analysis-core/helpers";
createDirectory("output/tables/results.csv"); // Creates output/tables.
```

***

### ensureExtension()

> **ensureExtension**(`simple`, `name`, `options?`): `Promise`\<`void`\>

Defined in: [src/helpers/ensureExtension.ts:33](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/ensureExtension.ts#L33)

Installs and loads an extension once per connection. Concurrent calls share the same request.

#### Parameters

##### simple

`DuckDBConnection` \| [`SimpleTable`](#simpletable) \| [`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>

The database, table or DuckDB connection that needs the extension.

##### name

`"spatial"` \| `"vss"` \| `"fts"` \| `"sqlite"` \| `"httpfs"` \| `"osmium"` \| `"rapidfuzz"`

The extension to load.

##### options?

Query diagnostics for the calling method.

###### method?

`string` \| `null`

The method to identify if loading fails.

#### Returns

`Promise`\<`void`\>

A promise that resolves when the extension is ready.

#### Example

```ts
import { ensureExtension } from "@nshiab/simple-data-analysis-core/helpers";
await ensureExtension(sdb, "vss");
```

***

### formatNumber()

> **formatNumber**(`number`, `options?`): `string`

Defined in: [src/helpers/formatNumber.ts:97](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/formatNumber.ts#L97)

Formats a number with thousands separators, decimals, abbreviations, and more.

#### Parameters

##### number

`number`

The number to be formatted.

##### options?

An object containing various formatting options.

###### abbreviation?

`boolean`

If `true`, the number will be abbreviated (e.g., 1,200,000 becomes "1.2M").

###### decimals?

`number`

The number of decimal places to round to.

###### prefix?

`string`

A string to prepend before the formatted number.

###### significantDigits?

`number`

The number of significant digits to round to.

###### suffix?

`string`

A string to append after the formatted number.

#### Returns

`string`

The formatted number as a string.

#### Examples

```ts
// Basic usage: Format a number with thousands separator.
const num1 = formatNumber(1234567.89);
console.log(num1); // "1,234,567.89"
```

```ts
// With significant digits and suffix.
const num2 = formatNumber(66.666, { significantDigits: 3, suffix: "%" });
console.log(num2); // "66.7%"
```

```ts
// Abbreviation.
const num3 = formatNumber(12000, { abbreviation: true });
console.log(num3); // "12K"
```

```ts
// With decimal places.
const num4 = formatNumber(123.456, { decimals: 1 });
console.log(num4); // "123.5"
```

***

### mergeOptions()

> **mergeOptions**(`simple`, `options`): `object`

Defined in: [src/helpers/mergeOptions.ts:47](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/mergeOptions.ts#L47)

Combines a table or database's logging defaults with query-specific options.
Use this helper with `queryDB()` when implementing an extension.

#### Parameters

##### simple

The logging defaults from a table or database.

###### charsToLog

`number` \| `undefined`

The default maximum characters to display per cell.

###### rowsToLog

`number`

The default number of rows to display.

##### options

Query-specific settings, which take precedence over defaults.

###### method

`string` \| `null`

The calling method used for diagnostics, or `null`.

###### noClean?

`boolean`

Whether to preserve the SQL text without cleaning it.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

Arguments included in error diagnostics, or `null`.

###### returnData?

`boolean`

Whether to return converted rows. Defaults to false.

###### rowsToLog?

`number`

Overrides the default number of displayed rows.

###### table

`string` \| `null`

The table name used for diagnostics, or `null`.

###### values?

`DuckDBValue`[]

DuckDB-native values bound to SQL placeholders, in order.

#### Returns

`object`

The merged query options without modifying either argument.

##### charsToLog

> **charsToLog**: `number` \| `undefined`

##### method

> **method**: `string` \| `null`

##### noClean?

> `optional` **noClean?**: `boolean`

##### parameters

> **parameters**: \{\[`key`: `string`\]: `unknown`; \} \| `null`

##### returnData

> **returnData**: `boolean`

##### rowsToLog

> **rowsToLog**: `number`

##### table

> **table**: `string` \| `null`

##### values?

> `optional` **values?**: `DuckDBValue`[]

#### Example

```ts
import { mergeOptions } from "@nshiab/simple-data-analysis-core/helpers";

const options = mergeOptions(sdb, {
  table: null,
  method: "example()",
  parameters: null,
  returnData: true,
});
console.log(options.rowsToLog, options.returnData);
```

***

### parseValue()

> **parseValue**(`value`): `string` \| `number` \| `boolean`

Defined in: [src/helpers/parseValue.ts:20](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/parseValue.ts#L20)

Converts a JavaScript value to a SQL literal. Strings are quoted with embedded
quotes escaped, dates become quoted ISO strings, and null, undefined, or NaN
become `"NULL"`. Numbers and booleans are returned unchanged.

#### Parameters

##### value

`unknown`

A string, number, boolean, Date, null, or undefined.

#### Returns

`string` \| `number` \| `boolean`

A SQL literal, or the original number or boolean.

#### Example

```ts
import { parseValue } from "@nshiab/simple-data-analysis-core/helpers";
console.log(parseValue("O'Brien")); // "'O''Brien'"
console.log(parseValue(null)); // "NULL"
```

#### Throws

If the value has an unsupported type.

***

### queryDB()

> **queryDB**(`simple`, `query`, `options`): `Promise`\<`object`[] \| `null`\>

Defined in: [src/helpers/queryDB.ts:55](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/queryDB.ts#L55)

Executes SQL for a table or database after flushing all queued operations.
Starts the database on first use and applies its SQL logging settings.
Extension authors can construct `options` with `mergeOptions()`.

#### Parameters

##### simple

[`SimpleTable`](#simpletable) \| [`SimpleDB`](#simpledb)\<[`SimpleTable`](#simpletable)\>

The table or database that owns the query.

##### query

`string`

The SQL statement to execute.

##### options

Query execution and diagnostic settings.

###### charsToLog

`number` \| `undefined`

The caller's per-cell display limit, retained for compatibility.

###### method

`string` \| `null`

The calling method used for diagnostics, or `null`.

###### noClean?

`boolean`

Whether to preserve the SQL text without cleaning it.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

Arguments included in error diagnostics, or `null`.

###### returnData

`boolean`

Whether to convert and return the result rows.

###### rowsToLog

`number`

The caller's row-display limit, retained for compatibility.

###### table

`string` \| `null`

The table name used for diagnostics, or `null`.

###### values?

`DuckDBValue`[]

DuckDB-native values bound to SQL placeholders, in order.

#### Returns

`Promise`\<`object`[] \| `null`\>

Converted rows when `returnData` is true, otherwise `null`.

#### Example

```ts
import { mergeOptions, queryDB, quoteIdentifier } from "@nshiab/simple-data-analysis-core/helpers";

await table.loadArray([{ answer: 0 }]).run();
const query = `UPDATE ${quoteIdentifier(table.name)} SET answer = ?`;
await queryDB(table, query, mergeOptions(table, {
  table: table.name,
  method: "example()",
  parameters: null,
  values: [42],
}));
await table.log();
```

***

### queueAsyncBarrier()

> **queueAsyncBarrier**(`simpleTable`, `operation`): `void`

Defined in: [src/helpers/queueAsyncBarrier.ts:51](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/queueAsyncBarrier.ts#L51)

Queues asynchronous extension work as one ordered table-builder step.
Builder operations queued by `execute` are scoped to the barrier and drain
before its observer queries and before later chained operations.

`execute` must await all asynchronous work that can queue table operations.
Detached work is outside the barrier's program-order scope.

If `execute` rejects, captured builder operations that have not already
drained are discarded. Operations drained by an observer inside `execute`
remain applied; an asynchronous barrier does not provide database rollback.

This differs from a failure while executing queued builders: during replay,
the failing table's remaining chain is aborted, but unexecuted work for other
tables is requeued for their next observation.

#### Parameters

##### simpleTable

[`SimpleTable`](#simpletable)

The table whose chain owns the asynchronous work.

##### operation

The asynchronous extension operation to queue.

###### execute

() => `Promise`\<`void`\>

The asynchronous work to run at the barrier's position in the chain.

###### method

`string`

The public method name used for diagnostics.

###### parameters

\{\[`key`: `string`\]: `unknown`; \} \| `null`

A snapshot of the public method parameters used for diagnostics.

#### Returns

`void`

Nothing. The public builder should return its target table.

#### Example

```ts
import type { SimpleTable } from "@nshiab/simple-data-analysis-core";
import { queueAsyncBarrier } from "@nshiab/simple-data-analysis-core/helpers";

function loadRemote(table: SimpleTable, url: string): SimpleTable {
  queueAsyncBarrier(table, {
    method: "loadRemote()",
    parameters: { url },
    execute: async () => {
      const rows = await fetch(url).then((response) => response.json()) as
        { [key: string]: unknown }[];
      table.loadArray(rows);
    },
  });
  return table;
}
```

***

### quoteIdentifier()

> **quoteIdentifier**(`identifier`): `string`

Defined in: [src/helpers/quoteIdentifier.ts:16](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/quoteIdentifier.ts#L16)

Quotes one SQL identifier and escapes embedded double quotes.
Use this for library-generated table, column, schema, database, and alias
names. User-authored SQL expressions must remain unmodified.

#### Parameters

##### identifier

`string`

The identifier to quote.

#### Returns

`string`

The identifier wrapped in double quotes with embedded quotes doubled.

#### Example

```ts
quoteIdentifier('people "archive"');
// '"people ""archive"""'
```

***

### stringToArray()

> **stringToArray**(`argument`): `string`[]

Defined in: [src/helpers/stringToArray.ts:16](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/stringToArray.ts#L16)

Normalizes a string or array of strings to a new array.
Existing arrays are copied so callers can change the result independently.

#### Parameters

##### argument

`string` \| `string`[]

One string or an array of strings.

#### Returns

`string`[]

A new array containing the supplied strings.

#### Example

```ts
import { stringToArray } from "@nshiab/simple-data-analysis-core/helpers";
console.log(stringToArray("name")); // ["name"]
console.log(stringToArray(["name", "age"])); // ["name", "age"]
```

***

### updateColumnsWithJS()

> **updateColumnsWithJS**(`table`, `inputColumns`, `outputColumns`, `generate`, `options?`): `Promise`\<`void`\>

Defined in: [src/helpers/updateColumnsWithJS.ts:53](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.35/src/helpers/updateColumnsWithJS.ts#L53)

Generates columns from selected input columns, keeping other SQL values in
DuckDB. Call from an asynchronous extension barrier. The callback must return
one row per input row in the same order; only the declared output columns are
stored. Existing output columns are replaced, with types inferred from the
generated values. Generation runs sequentially in bounded batches (1,000 rows
by default); callbacks must not depend on receiving the whole table. Non-null
output types must agree across batches. All-null batches defer type inference.
Only one batch of inputs and outputs is retained by this helper in JavaScript;
callers must also bound their own buffering. Reads finish before callbacks or
writes use the shared connection. The original table is replaced only after
staging succeeds. Empty tables are unchanged and do not invoke the callback;
outputs that remain null in every batch use VARCHAR.

Untouched geometry columns remain in DuckDB, preserving their values, types
and CRS without GeoJSON conversion. Geometry columns cannot be selected as
inputs or overwritten as outputs; use updateWithJS() for editable GeoJSON.
This SQL-only preservation path accepts any source CRS.

#### Parameters

##### table

[`SimpleTable`](#simpletable)

Table to enrich.

##### inputColumns

`string`[]

Columns available to the callback.

##### outputColumns

`string`[]

Generated columns to add or replace.

##### generate

(`rows`) => `Promise`\<`object`[]\>

Produces one result per input row, in input order.

##### options?

Controls the maximum rows read, generated, and staged at once.

###### batchSize?

`number`

Maximum rows per callback and transfer batch. Defaults to 1,000.

**Example**

```ts
{ batchSize: 500 }
```

#### Returns

`Promise`\<`void`\>

Resolves after merging the generated columns into the table.

#### Example

```ts
queueAsyncBarrier(table, {
  method: "label()",
  parameters: null,
  execute: () => updateColumnsWithJS(table, ["name"], ["label"], async (rows) =>
    rows.map((row) => ({ label: String(row.name).toUpperCase() })),
    { batchSize: 500 }),
});
await table.log();
```
