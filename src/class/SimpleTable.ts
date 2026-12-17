import getExtent from "../methods/getExtent.ts";
import umap from "../methods/umap.ts";
import hdbscan from "../methods/hdbscan.ts";
import logBottom from "../methods/logBottom.ts";
import log from "../methods/log.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import csvFormat from "../helpers/csvFormat.ts";
import getDescription from "../methods/getDescription.ts";
import removeMissing from "../methods/removeMissing.ts";
import getColumns from "../methods/getColumns.ts";
import getRow from "../methods/getRow.ts";
import getRowCount from "../methods/getRowCount.ts";
import getCharacterCount from "../methods/getCharacterCount.ts";
import addCharacterCount from "../methods/addCharacterCount.ts";
import addWordCount from "../methods/addWordCount.ts";
import getTypes from "../methods/getTypes.ts";
import getHash from "../methods/getHash.ts";
import getValues from "../methods/getValues.ts";
import getUniques from "../methods/getUniques.ts";
import logUniques from "../methods/logUniques.ts";
import getFirstRow from "../methods/getFirstRow.ts";
import getLastRow from "../methods/getLastRow.ts";
import getTop from "../methods/getTop.ts";
import getBottom from "../methods/getBottom.ts";
import getMin from "../methods/getMin.ts";
import getMax from "../methods/getMax.ts";
import getMean from "../methods/getMean.ts";
import getMedian from "../methods/getMedian.ts";
import getSum from "../methods/getSum.ts";
import getSkew from "../methods/getSkew.ts";
import getStdDev from "../methods/getStdDev.ts";
import getVariance from "../methods/getVariance.ts";
import getQuantile from "../methods/getQuantile.ts";
import cloneColumn from "../methods/cloneColumn.ts";
import getGeoData from "../methods/getGeoData.ts";
import writeGeoData from "../helpers/writeGeoData.ts";
import splitSpread from "../methods/splitSpread.ts";
import type SimpleDB from "./SimpleDB.ts";
import runQuery from "../helpers/runQuery.ts";
import summarize from "../methods/summarize.ts";
import addSummaryRows from "../methods/addSummaryRows.ts";
import correlations from "../methods/correlations.ts";
import linearRegressions from "../methods/linearRegressions.ts";
import joinGeo from "../methods/joinGeo.ts";
import cache from "../methods/cache.ts";
import cleanColumnNames from "../methods/cleanColumnNames.ts";
import formatNumber from "../helpers/formatNumber.ts";
import logData from "../helpers/logData.ts";
import fill from "../methods/fill.ts";
import loadArray from "../methods/loadArray.ts";
import Simple from "./Simple.ts";
import join from "../methods/join.ts";
import fuzzyJoin from "../methods/fuzzyJoin.ts";
import fuzzyClean from "../methods/fuzzyClean.ts";
import findGeoColumn from "../helpers/findGeoColumn.ts";
import createFtsIndex from "../methods/createFtsIndex.ts";
import createVssIndex from "../methods/createVssIndex.ts";
import bm25 from "../methods/bm25.ts";
import loadSample from "../methods/loadSample.ts";
import normalizeString from "../methods/normalizeString.ts";
import distance from "../methods/distance.ts";
import extractLatLon from "../methods/extractLatLon.ts";
import coveredBy from "../methods/coveredBy.ts";
import intersects from "../methods/intersects.ts";
import normalize from "../methods/normalize.ts";
import indexValues from "../methods/indexValues.ts";
import zScore from "../methods/zScore.ts";
import rolling from "../methods/rolling.ts";
import accumulate from "../methods/accumulate.ts";
import columnProportions from "../methods/columnProportions.ts";
import percentChange from "../methods/percentChange.ts";
import rowProportions from "../methods/rowProportions.ts";
import rowRanks from "../methods/rowRanks.ts";
import quantiles from "../methods/quantiles.ts";
import ranks from "../methods/ranks.ts";
import updateColumn from "../methods/updateColumn.ts";
import nest from "../methods/nest.ts";
import repeatRows from "../methods/repeatRows.ts";
import unnest from "../methods/unnest.ts";
import concatenate from "../methods/concatenate.ts";
import lastChars from "../methods/lastChars.ts";
import firstChars from "../methods/firstChars.ts";
import splitExtract from "../methods/splitExtract.ts";
import truncate from "../methods/truncate.ts";
import capitalize from "../methods/capitalize.ts";
import upper from "../methods/upper.ts";
import lower from "../methods/lower.ts";
import removeTable from "../methods/removeTable.ts";
import wider from "../methods/wider.ts";
import removeRows from "../methods/removeRows.ts";
import removeValues from "../methods/removeValues.ts";
import keepValues from "../methods/keepValues.ts";
import keepValuesStat from "../methods/keepValuesStat.ts";
import filter from "../methods/filter.ts";
import searchText from "../methods/searchText.ts";
import removeDuplicates from "../methods/removeDuplicates.ts";
import sample from "../methods/sample.ts";
import skip from "../methods/skip.ts";
import selectColumns from "../methods/selectColumns.ts";
import sort from "../methods/sort.ts";
import loadData from "../methods/loadData.ts";
import loadFilePaths from "../methods/loadFilePaths.ts";
import loadHtmlTable from "../methods/loadHtmlTable.ts";
import renameTable from "../methods/renameTable.ts";
import writeData from "../methods/writeData.ts";
import getBoundingBox from "../methods/getBoundingBox.ts";
import linesToPolygons from "../methods/linesToPolygons.ts";
import aggregateGeo from "../methods/aggregateGeo.ts";
import addBoundingBox from "../methods/addBoundingBox.ts";
import unnestGeo from "../methods/unnestGeo.ts";
import randomPoint from "../methods/randomPoint.ts";
import centroid from "../methods/centroid.ts";
import simplify from "../methods/simplify.ts";
import union from "../methods/union.ts";
import fillHoles from "../methods/fillHoles.ts";
import difference from "../methods/difference.ts";
import intersection from "../methods/intersection.ts";
import buffer from "../methods/buffer.ts";
import perimeter from "../methods/perimeter.ts";
import length from "../methods/length.ts";
import area from "../methods/area.ts";
import reproject from "../methods/reproject.ts";
import reducePrecision from "../methods/reducePrecision.ts";
import addGeoNoise from "../methods/addGeoNoise.ts";
import flipCoordinates from "../methods/flipCoordinates.ts";
import addGeoType from "../methods/addGeoType.ts";
import addGeoClosedStatus from "../methods/addGeoClosedStatus.ts";
import fixGeo from "../methods/fixGeo.ts";
import addVertexCount from "../methods/addVertexCount.ts";
import addGeoValidity from "../methods/addGeoValidity.ts";
import createPoints from "../methods/createPoints.ts";
import getData from "../methods/getData.ts";
import stream from "../methods/stream.ts";
import updateWithJS from "../methods/updateWithJS.ts";
import getSchema from "../methods/getSchema.ts";
import outliersIQR from "../methods/outliersIQR.ts";
import bins from "../methods/bins.ts";
import round from "../methods/round.ts";
import addNoise from "../methods/addNoise.ts";
import rowToText from "../methods/rowToText.ts";
import rowToVector from "../methods/rowToVector.ts";
import normalizeVector from "../methods/normalizeVector.ts";
import similarityMahalanobis from "../methods/similarityMahalanobis.ts";
import replaceNulls from "../methods/replaceNulls.ts";
import pad from "../methods/pad.ts";
import replace from "../methods/replace.ts";
import crossJoin from "../methods/crossJoin.ts";
import addId from "../methods/addId.ts";
import neighbors from "../methods/neighbors.ts";
import reachable from "../methods/reachable.ts";
import distances from "../methods/distances.ts";
import shortestPath from "../methods/shortestPath.ts";
import paths from "../methods/paths.ts";
import connectedComponents from "../methods/connectedComponents.ts";
import topologicalSort from "../methods/topologicalSort.ts";
import degree from "../methods/degree.ts";
import commonNeighbors from "../methods/commonNeighbors.ts";
import findCycles from "../methods/findCycles.ts";
import addRowNumber from "../methods/addRowNumber.ts";
import addColumn from "../methods/addColumn.ts";
import extractDatePart from "../methods/extractDatePart.ts";
import removeColumns from "../methods/removeColumns.ts";
import convert from "../methods/convert.ts";
import longer from "../methods/longer.ts";
import renameColumns from "../methods/renameColumns.ts";
import trim from "../methods/trim.ts";
import selectRows from "../methods/selectRows.ts";
import cloneColumnWithOffset from "../methods/cloneColumnWithOffset.ts";
import clone from "../methods/clone.ts";
import insertTables from "../methods/insertTables.ts";
import insertRows from "../methods/insertRows.ts";
import loadGeoData from "../methods/loadGeoData.ts";
import loadOpenStreetMap from "../methods/loadOpenStreetMap.ts";
import loadStatCanData from "../methods/loadStatCanData.ts";
import loadYahooFinanceData from "../methods/loadYahooFinanceData.ts";
import setTypes from "../methods/setTypes.ts";
import flushAllTables from "../helpers/flushAllTables.ts";
import type { PendingOp } from "../helpers/pendingOps.ts";

/**
 * IMPORTANT: When extending this class, always use `this.sdb.newTable()` to
 * create new tables instead of `new SimpleTable(...)` directly. This ensures
 * subclasses that override `tableClass` on their parent `SimpleDB` get their
 * own table type back.
 *
 * Represents a table within a SimpleDB database, capable of handling tabular, geospatial, and vector data.
 * SimpleTable instances are typically created via a SimpleDB instance.
 *
 * Methods that add columns require unused names. DuckDB treats ASCII letters
 * as case insensitive, so `id` and `ID` conflict. Use `removeColumns()` first
 * to discard an old result. If the old column is an input, compute the result
 * under a new name before removing the input and renaming the result.
 *
 * @example
 * ```ts
 * // Create a SimpleDB instance (in-memory by default)
 * const sdb = new SimpleDB();
 *
 * // Create a table, load a CSV file, and log its first few rows
 * const employees = await sdb
 *   .newTable("employees")
 *   .loadData("./employees.csv")
 *   .log();
 *
 * // Close the database connection and free up resources
 * await sdb.close();
 * ```
 *
 * @example
 * ```ts
 * // Handling geospatial data
 * // Create a SimpleDB instance
 * const sdb = new SimpleDB();
 *
 * // Create a table and load geospatial data from a GeoJSON file
 * const boundaries = await sdb
 *   .newTable("boundaries")
 *   .loadGeoData("./boundaries.geojson")
 *   .log();
 *
 * // Close the database connection
 * await sdb.close();
 * ```
 * @category Main
 */

export default class SimpleTable extends Simple {
  #name: string;

  /**
   * Name of the table in the database.
   *
   * @example
   * ```ts
   * console.log(table.name); // e.g., "employees"
   * ```
   * @category Properties
   */
  get name(): string {
    return this.#name;
  }
  /**
   * The definitions of the indexes belonging to the table, if any. Do not
   * mutate this array directly.
   *
   * @example
   * ```ts
   * console.log(table.indexes);
   * // [{ kind: "vss", name: "vss_cosine_index_articles", ... }]
   * ```
   * @defaultValue `[]`
   * @category Properties
   */
  indexes: (
    | {
        kind: "vss";
        name: string;
        column: string;
        options: {
          efConstruction?: number;
          efSearch?: number;
          M?: number;
        };
      }
    | {
        kind: "fts";
        name: string;
        idColumn: string;
        textColumn: string;
        options: {
          stemmer?: string;
          stopwords?: string;
          ignore?: string;
          stripAccents?: boolean;
          lower?: boolean;
        };
      }
  )[];
  /**
   * The operations queued by sync builder methods, waiting to be executed at
   * the next observation point. This is for internal use only.
   *
   * @defaultValue `[]`
   * @internal
   */
  pendingOps: PendingOp[];
  /**
   * The SimpleDB instance that created this table.
   *
   * @category Properties
   */
  declare sdb: SimpleDB;

  /**
   * Creates an instance of SimpleTable.
   *
   * @param name - The name of the table.
   * @param simpleDB - The SimpleDB instance that this table belongs to.
   * @param options - An optional object with configuration options:
   * @param options.rowsToLog - The number of rows to log when displaying table data.
   * @param options.charsToLog - The maximum characters to display for text and stringified nested cells, including truncation markers (default: 75). Independent of column width. Use Infinity for unlimited text.
   * @param options.typesToLog - A boolean indicating whether to include data types when logging a table.
   * @category Constructor
   */
  constructor(
    name: string,
    simpleDB: SimpleDB,
    options: {
      rowsToLog?: number;
      charsToLog?: number;
      typesToLog?: boolean;
    } = {},
  ) {
    super(options);
    this.#name = name;
    this.sdb = simpleDB;
    this.runQuery = runQuery;
    this.indexes = [];
    this.pendingOps = [];
  }

  /**
   * Executes all queued methods across every table in the database, not just
   * this table. Sync builder methods (like `filter()` or `convert()`) only
   * queue their operation; execution happens when an async observer method
   * (like `getData()`, `log()`, or `writeData()`) is awaited. Use `run()`
   * when a chain ends in pure mutations with nothing to observe and you want
   * the work done now.
   *
   * Because the whole database is flushed in program order, this behaves
   * identically to `SimpleDB.run()`; call `sdb.run()` when your intent is to
   * flush the database rather than this specific table.
   *
   * @example
   * ```ts
   * // Nothing is observed after convert(), so run() executes the chain.
   * await table
   *   .loadData("data.csv")
   *   .convert({ price: "number" })
   *   .run();
   * await table.log();
   * ```
   * @returns A promise that resolves to the table once the queued methods have been executed.
   * @category Table Management
   */
  async run(): Promise<this> {
    await flushAllTables(this.sdb);
    return this;
  }

  /**
   * Renames the current table.
   * The new name must not belong to another registered table, ignoring ASCII letter case.
   *
   * @example
   * ```ts
   * // Rename the table to "new_employees"
   * await table.renameTable("new_employees");
   * await table.log();
   * ```
   * @param name - The new name for the table.
   * @returns A promise that resolves to the renamed table.
   * @category Table Management
   */
  async renameTable(name: string): Promise<this> {
    await renameTable(this, name);
    this.#name = name;
    return this;
  }

  /**
   * Sets the data types for columns in a new table. If the table already exists, it will be replaced.
   * To convert the types of an existing table, use the `.convert()` method instead.
   *
   * @example
   * ```ts
   * // Set types for a new table
   * await table.setTypes({
   *   name: "string",
   *   salary: "integer",
   *   raise: "float",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Create an empty table with JSON, embedding, and geometry columns.
   * await table.setTypes({
   *   details: "JSON",
   *   embedding: "FLOAT[3]",
   *   geom: "GEOMETRY('EPSG:4326')",
   * }).log();
   * ```
   * @param types - An object specifying the column names and their target data types (JavaScript or SQL types), including JSON, FLOAT[n] vectors, and GEOMETRY with a CRS.
   * @returns The table, so methods can be chained.
   * @category Table Management
   */
  setTypes(types: {
    [key: string]:
      | "integer"
      | "float"
      | "number"
      | "string"
      | "date"
      | "time"
      | "datetime"
      | "datetimeTz"
      | "bigint"
      | "double"
      | "varchar"
      | "timestamp"
      | "timestamp with time zone"
      | "boolean"
      | "json"
      | "JSON"
      | `float[${number}]`
      | `FLOAT[${number}]`
      | `geometry('${string}')`
      | `GEOMETRY('${string}')`;
  }): this {
    setTypes(this, types);
    return this;
  }

  /**
   * Loads an array of JavaScript objects into the table. Types are inferred for
   * numbers, bigints, strings, booleans, and Date values. Array and object cells
   * require an explicit supported type in columnTypes. Types can also be
   * specified for scalar columns instead of inferred from their values.
   * Inferred bigints use signed 64-bit `BIGINT`; values outside that range throw
   * when written instead of wrapping.
   *
   * JavaScript `Date` values are inferred as DuckDB `TIMESTAMP` values. Their
   * instant is preserved, but JavaScript `Date` does not retain the timezone or
   * offset originally used to construct it.
   *
   * Declare `JSON` for general nested data, `FLOAT[n]` for a fixed-size float
   * vector, or `GEOMETRY('EPSG:4326')` for GeoJSON geometries in WGS84.
   *
   * @example
   * ```ts
   * // Load scalar columns without columnTypes; strings and numbers are inferred.
   * const data = [
   *   { letter: "a", number: 1 },
   *   { letter: "b", number: 2 }
   * ];
   * await table.loadArray(data).log();
   * ```
   *
   * @example
   * ```ts
   * // Choose a numeric type when all-null values provide nothing to infer.
   * await table.loadArray(
   *   [{ name: "A", value: null }, { name: "B", value: null }],
   *   { columnTypes: { value: "DOUBLE" } },
   * ).log();
   * ```
   *
   * @example
   * ```ts
   * // Store the Date as a UTC timestamp with JavaScript's millisecond precision.
   * // The original -04:00 offset is not retained.
   * await table.loadArray([{
   *   observedAt: new Date("2024-04-07T13:00:00-04:00"),
   * }]).log();
   * ```
   *
   * @example
   * ```ts
   * // Declare JSON to load nested objects and variable-length arrays directly.
   * await table.loadArray([{
   *   name: "Station",
   *   metadata: { active: true, tags: ["weather", "urban"] },
   *   measurements: [1, 2.5, null],
   * }], { columnTypes: { metadata: "JSON", measurements: "JSON" } }).log();
   * ```
   *
   * @example
   * ```ts
   * // Declare FLOAT[3] to store each three-element array as a fixed-size vector.
   * await table.loadArray([{ vector: [1, 2, 3] }], {
   *   columnTypes: { vector: "FLOAT[3]" },
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Declare a geometry type to store WGS84 GeoJSON as a spatial column.
   * await table.loadArray([{
   *   name: "Montreal",
   *   geom: { type: "Point", coordinates: [-73.57, 45.50] },
   * }], { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } }).log();
   * ```
   * @param rows - An array of objects, where each object represents a row and its properties represent columns.
   * @param options - Options for loading the array, captured when called.
   * @param options.columnTypes - Types for specific columns. Required for array and object cells; omitted scalar columns are inferred, and all-null columns default to VARCHAR. Values must be compatible with the selected type without losing information.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  loadArray(
    rows: { [key: string]: unknown }[],
    options: {
      columnTypes?: {
        [key: string]:
          | "integer"
          | "float"
          | "number"
          | "string"
          | "date"
          | "time"
          | "datetime"
          | "datetimeTz"
          | "bigint"
          | "double"
          | "varchar"
          | "timestamp"
          | "timestamp with time zone"
          | "boolean"
          | "INTEGER"
          | "BIGINT"
          | "DOUBLE"
          | "VARCHAR"
          | "BOOLEAN"
          | "DATE"
          | "TIME"
          | "TIMESTAMP"
          | "TIMESTAMP WITH TIME ZONE"
          | "GEOMETRY('EPSG:4326')"
          | "geometry('EPSG:4326')"
          | "JSON"
          | "json"
          | `FLOAT[${number}]`
          | `float[${number}]`;
      };
    } = {},
  ): this {
    loadArray(this, rows, options);

    return this;
  }

  /**
   * Loads data from one or more local or remote files into the table.
   * Supported file formats include CSV, JSON, Parquet, and Excel.
   *
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Load data from a single local CSV file
   * await table.loadData("./some-data.csv").log();
   * ```
   *
   * @example
   * ```ts
   * // Load data from a remote Parquet file
   * await table.loadData("https://some-website.com/some-data.parquet").log();
   * ```
   *
   * @example
   * ```ts
   * // Load data from multiple local JSON files
   * await table.loadData([
   *   "./some-data1.json",
   *   "./some-data2.json",
   *   "./some-data3.json"
   * ]).log();
   * ```
   *
   * @example
   * ```ts
   * // Load multiple CSV files and unify columns that differ between files
   * await table.loadData("./data/*.csv", { unifyColumns: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep the source filename when loading multiple files
   * await table
   *   .loadData("./data/*.csv", { includeFilename: true })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Load only specific columns from a CSV file
   * await table.loadData("./employees.csv", { columns: ["name", "salary"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Cast salary and load up to 100 matching employee names
   * await table
   *   .loadData("./employees.parquet", {
   *     columnTypes: { salary: "DOUBLE" },
   *     conditions: "salary > 100000",
   *     columns: ["name"],
   *     limit: 100,
   *   })
   *   .log();
   * ```
   * @param files - The path(s) or URL(s) of the file(s) containing the data to be loaded.
   * @param options - An optional object with configuration options:
   * @param options.fileType - The type of file to load ("csv", "dsv", "json", "parquet", "excel"). Defaults to being inferred from the file extension.
   * @param options.autoDetect - A boolean indicating whether to automatically detect the data format. Defaults to `true`.
   * @param options.conditions - A SQL `WHERE` clause expression, without the `WHERE` keyword, to filter source rows before applying `limit`. Can reference source columns excluded from `columns`.
   * @param options.limit - A number indicating the maximum number of matching rows to load, after applying `conditions` if provided. Defaults to all matching rows.
   * @param options.includeFilename - Set to `true` to expose the source path in a `filename` column for CSV, DSV, JSON, and Parquet files. If `columns` is nonempty, include `"filename"` in that list to keep it. Defaults to `false`.
   * @param options.unifyColumns - A boolean indicating whether to unify columns across multiple files when their structures differ. Missing columns will be filled with `NULL` values. Defaults to `false`.
   * @param options.columnTypes - Maps column names to their expected data types. Excel ignores this option. Use `loadGeoData()` for geometry types.
   * @param options.columns - An array of column names to load. A nonempty array keeps only the listed columns, which can reduce memory usage and improve load times. Combining a nonempty list with Excel files throws an error. If an invalid column name is provided, DuckDB will throw its native error. An empty array behaves the same as omitting the option (loads all columns).
   * @param options.header - A boolean indicating whether the file has a header row. Applicable to CSV files. Defaults to `true`.
   * @param options.allText - A boolean indicating whether all columns should be treated as text. Applicable to CSV files. Defaults to `false`.
   * @param options.delim - The delimiter used in the file. Applicable to CSV and DSV files. By default, the delimiter is inferred.
   * @param options.skip - The number of lines to skip at the beginning of the file. Applicable to CSV files. Defaults to `0`.
   * @param options.nullPadding - If `true`, when a row has fewer columns than expected, the remaining columns on the right will be padded with `NULL` values. Defaults to `false`.
   * @param options.ignoreErrors - If `true`, parsing errors encountered will be ignored, and rows with errors will be skipped. Defaults to `false`.
   * @param options.compression - The compression type of the file. Applicable to CSV files. Defaults to `none`.
   * @param options.strict - If `true`, an error will be thrown when encountering any issues. If `false`, structurally incorrect files will be parsed tentatively. Defaults to `true`.
   * @param options.encoding - The encoding of the file. Applicable to CSV files. Defaults to `utf-8`.
   * @param options.jsonFormat - The format of JSON files ("unstructured", "newlineDelimited", "array"). By default, the format is inferred.
   * @param options.records - A boolean indicating whether each line in a newline-delimited JSON file represents a record. Applicable to JSON files. By default, it's inferred.
   * @param options.sheet - A string indicating a specific sheet to import from an Excel file. By default, the first sheet is imported.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  loadData(
    files: string | string[],
    options: {
      fileType?: "csv" | "dsv" | "json" | "parquet" | "excel";
      autoDetect?: boolean;
      conditions?: string;
      limit?: number;
      includeFilename?: boolean;
      unifyColumns?: boolean;
      columnTypes?: { [key: string]: string };
      columns?: string[];
      // csv options
      header?: boolean;
      allText?: boolean;
      delim?: string;
      skip?: number;
      nullPadding?: boolean;
      ignoreErrors?: boolean;
      compression?: "none" | "gzip" | "zstd";
      encoding?: string;
      strict?: boolean;
      // json options
      jsonFormat?: "unstructured" | "newlineDelimited" | "array";
      records?: boolean;
      // excel options
      sheet?: string;
    } = {},
  ): this {
    loadData(this, files, options);
    return this;
  }

  /**
   * Loads the absolute paths of local files that match one or more glob patterns
   * into a single `path` column. Use `*` to match within one folder and `**` to
   * search at any depth.
   *
   * Relative patterns start from the current working directory when you call
   * this method. For example, if you run your script from `/project`,
   * `./documents/*.pdf` searches `/project/documents`.
   *
   * @example
   * ```ts
   * await table.loadFilePaths("./documents/*.pdf").log();
   * ```
   *
   * @example
   * ```ts
   * // Find all files under documents and JPGs directly inside photos.
   * await table.loadFilePaths(["./documents/**", "./photos/*.jpg"]).log();
   * ```
   *
   * @param patterns - A local glob pattern or an array of local glob patterns.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  loadFilePaths(patterns: string | string[]): this {
    loadFilePaths(this, patterns);
    return this;
  }

  /**
   * Loads a simple HTML table from a web page. A first row made entirely of
   * `<th>` cells supplies the column names. Data rows are loaded as strings.
   *
   * Provide `columns` to rename the headers or load a table whose first row
   * contains data. The number of names must match the number of cells per row.
   *
   * @example
   * ```ts
   * // Load the first table on the page.
   * await table.loadHtmlTable("https://example.com/results").log();
   * ```
   *
   * @example
   * ```ts
   * // Load the second table on the page.
   * await table.loadHtmlTable("https://example.com/results", { index: 1 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Load the table with this HTML ID.
   * await table.loadHtmlTable("https://example.com/results", { id: "results-table" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Load the second table in the section and name its columns.
   * await table
   *   .loadHtmlTable("https://example.com/results", {
   *     id: "results-section",
   *     index: 1,
   *     columns: ["city", "population"],
   *   })
   *   .log();
   * ```
   *
   * @param url - The HTTP or HTTPS URL of the web page.
   * @param options - Options for choosing the table and naming its columns.
   * @param options.index - The zero-based table index within the page or the element selected by `id`. Defaults to `0`.
   * @param options.id - The HTML `id` of a table or an element containing tables. A table with this ID is selected at index `0`.
   * @param options.columns - Custom column names. Required when the table has no header row.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  loadHtmlTable(
    url: string,
    options: { index?: number; id?: string; columns?: string[] } = {},
  ): this {
    loadHtmlTable(this, url, options);
    return this;
  }

  /**
   * Downloads a complete Statistics Canada table and loads it into this table.
   *
   * Results are cached as Parquet files in `.sda-cache/statcan` by default.
   * Cached data does not expire unless a TTL is provided.
   *
   * @example
   * ```ts
   * await sdb
   *   .newTable("population")
   *   .loadStatCanData("17-10-0005-01")
   *   .filter("GEO = 'Canada'")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Refresh French data when the cached table is at least one day old.
   * await table
   *   .loadStatCanData("17-10-0005", {
   *     lang: "fr",
   *     ttl: 24 * 60 * 60,
   *   })
   *   .log();
   * ```
   * @param pid - The Statistics Canada Product ID. Eight-digit PIDs, ten-digit view PIDs, and hyphenated table identifiers are accepted.
   * @param options - Optional retrieval and cache settings.
   * @param options.lang - The language of the table data. Defaults to `"en"`.
   * @param options.cache - Whether to read and write the cache. Defaults to `true`.
   * @param options.ttl - Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the entry reaches that age.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  loadStatCanData(
    pid: string,
    options: {
      lang?: "en" | "fr";
      cache?: boolean;
      ttl?: number;
    } = {},
  ): this {
    loadStatCanData(this, pid, options);
    return this;
  }

  /**
   * Downloads historical market data from Yahoo Finance and loads it into this
   * table as `datetime`, `open`, `high`, `low`, `close`, `adjustedClose`, and
   * `volume` columns. `datetime` contains Yahoo's timestamps as JavaScript
   * `Date` values. Unavailable values are preserved as `null`.
   *
   * All range boundaries are evaluated in UTC. Use ISO date-time strings ending
   * in `Z`. Yahoo trading sessions may occur on a different UTC date from their
   * exchange-local date, so choose the range appropriate for the market and
   * interval. Avoid numeric constructors such as `new Date(2025, 2, 15)`, which
   * use the runtime's local timezone.
   *
   * This method uses an undocumented Yahoo Finance endpoint and is not
   * affiliated with or endorsed by Yahoo. It is provided for educational,
   * research, and journalistic purposes. Before using it, review Yahoo's terms
   * and any applicable data-provider restrictions.
   *
   * @example
   * ```ts
   * // Request daily observations using explicit UTC boundaries.
   * await table
   *   .loadYahooFinanceData(
   *     "^GSPTSE",
   *     new Date("2025-03-01T00:00:00Z"),
   *     new Date("2025-03-15T00:00:00Z"),
   *     "1d",
   *   )
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Include the UTC hours from 13:00 through 16:00.
   * await table
   *   .loadYahooFinanceData(
   *     "AAPL",
   *     new Date("2025-03-14T13:00:00Z"),
   *     new Date("2025-03-14T16:00:00Z"),
   *     "1h",
   *   )
   *   .log();
   * ```
   * @param symbol - The stock or index symbol, such as `"AAPL"` or `"^GSPTSE"`.
   * @param startDate - The inclusive UTC start of the requested range.
   * @param endDate - The inclusive UTC end of the requested range. The UTC day,
   * hour, or minute containing this instant is included, according to
   * `interval`.
   * @param interval - The interval between observations: daily, hourly, or every
   * minute.
   * @returns The table, so methods can be chained.
   * @throws {RangeError} If either date is invalid or `endDate` is before `startDate`.
   * @throws {Error} If Yahoo rejects the request or returns no data.
   * @see https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html
   * @see https://help.yahoo.com/kb/finance/SLN2310.html
   * @category Importing Data
   */
  loadYahooFinanceData(
    symbol: string,
    startDate: Date,
    endDate: Date,
    interval: "1d" | "1h" | "1m",
  ): this {
    loadYahooFinanceData(this, symbol, startDate, endDate, interval);
    return this;
  }

  /**
   * Loads geospatial data from an external file or URL into the table.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * A local `.zip` or `.shp.zip` archive can be read directly.
   *
   * @example
   * ```ts
   * // Load geospatial data from a URL
   * await table.loadGeoData("https://some-website.com/some-data.geojson").log();
   * ```
   *
   * @example
   * ```ts
   * // Load geospatial data from a local file
   * await table.loadGeoData("./some-data.geojson").log();
   * ```
   *
   * @example
   * ```ts
   * // Load only the name and geometry columns
   * await table
   *   .loadGeoData("./boundaries.geojson", {
   *     columns: ["name", "geom"],
   *   })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Load geospatial data from a shapefile (with relevant files in the same folder) and reproject to EPSG:4326 (WGS84)
   * await table.loadGeoData("./some-data/some-data.shp", { toEPSG4326: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Load geospatial data from a zipped shapefile and reproject to EPSG:4326 (WGS84)
   * await table.loadGeoData("./some-data.zip", { toEPSG4326: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Filter on a source property without retaining it in the table
   * await table
   *   .loadGeoData("./boundaries.geojson", {
   *     conditions: "population > 100000",
   *     columns: ["name", "geom"],
   *   })
   *   .log();
   * ```
   * @param file - The path or URL of the external file containing the geospatial data.
   * @param options - An optional object with configuration options:
   * @param options.toEPSG4326 - If `true`, the method will attempt to reproject the data to EPSG:4326 (WGS84).
   * @param options.columns - The columns to load. Include the geometry column that should remain in the resulting table, usually `"geom"`. By default, all columns are loaded.
   * @param options.conditions - A SQL `WHERE` clause expression, without the `WHERE` keyword, to filter source rows before materialization and reprojection. Can reference source columns excluded from `columns`. Geometry conditions use the source coordinate system.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  loadGeoData(
    file: string,
    options: {
      toEPSG4326?: boolean;
      columns?: string[];
      conditions?: string;
    } = {},
  ): this {
    loadGeoData(this, file, options);
    return this;
  }

  /**
   * Loads OpenStreetMap data into the table from a local `.osm` or `.osm.pbf` file, a remote file URL, or an Overpass bounding-box query. Pass a path or URL string to load an existing file, or pass a bounding box with `filters` to download matching features.
   *
   * DuckDB's [Osmium community extension](https://duckdb.org/community_extensions/extensions/osmium) materializes the complete result and reconstructs `geom` as EPSG:4326. By default, that canonical result is cached as GeoParquet in `.sda-cache/osm`. Distinct paths, local file fingerprints, normalized URLs, endpoints, queries, and bounding boxes retain independent entries. The cache has no expiration unless `ttl` is set and can be cleared by removing `.sda-cache/osm`. Immutable URLs can safely use the default indefinite cache; mutable URLs should set a TTL.
   *
   * Bounding-box filters use the standard [Overpass QL filter syntax](https://wiki.openstreetmap.org/wiki/Overpass_API/Overpass_QL#Filters). Equality filters are passed as `[key, value]` tuples and serialized by the method. A raw filter fragment string can be used for advanced Overpass filters.
   *
   * The default Overpass endpoint is a shared public service. Follow the [Overpass public-instance usage guidelines](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html), and configure another endpoint or run your own instance for high-volume usage.
   *
   * OpenStreetMap data is licensed under the [Open Data Commons Open Database License](https://www.openstreetmap.org/copyright). Public use requires [OpenStreetMap attribution](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines), and distributing OSM or derivative databases can trigger the licence's share-alike requirements.
   *
   * @example
   * ```ts
   * // Load an existing local OpenStreetMap PBF file
   * await table.loadOpenStreetMap("./montreal.osm.pbf").log();
   * ```
   *
   * @example
   * ```ts
   * // Filter and project after the complete canonical source has loaded
   * await table
   *   .loadOpenStreetMap("./montreal.osm.pbf", { verbose: true })
   *   .filter("tags['amenity'] = 'school'")
   *   .selectColumns(["id", "tags", "geom"])
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Download features matching one equality filter within a bounding box
   * await table
   *   .loadOpenStreetMap(
   *     { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
   *     { filters: ["amenity", "school"] },
   *   )
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Download features matching either equality filter
   * await table.loadOpenStreetMap(
   *   { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
   *   {
   *     filters: [["amenity", "school"], ["amenity", "college"]],
   *   },
   * ).log();
   * ```
   *
   * @example
   * ```ts
   * // Use a raw Overpass filter fragment for an advanced filter
   * await table.loadOpenStreetMap(
   *   { west: -73.587799, south: 45.445078, east: -73.552265, north: 45.471086 },
   *   { filters: `["amenity"~"school|college"]` },
   * ).log();
   * ```
   * @param source - The local path or remote URL of an existing `.osm` or `.osm.pbf` file, or a bounding box to query through Overpass.
   * @param source.west - The western longitude, between -180 and 180 and less than `east`.
   * @param source.south - The southern latitude, between -90 and 90 and less than `north`.
   * @param source.east - The eastern longitude, between -180 and 180 and greater than `west`.
   * @param source.north - The northern latitude, between -90 and 90 and greater than `south`.
   * @param options - Loading options. When `source` is a bounding box, `options.filters` must be provided.
   * @param options.filters - For a bounding-box query, one `[key, value]` tuple or an array of tuples. Array entries are combined as a union. A raw Overpass QL filter fragment string is also accepted.
   * @param options.endpoint - The Overpass interpreter endpoint. Defaults to `https://overpass-api.de/api/interpreter`.
   * @param options.timeout - A positive integer timeout in seconds, applied to both the Overpass query and HTTP request. If omitted, the endpoint's default query timeout applies and no HTTP request timeout is set.
   * @param options.cache - Whether to read and write the processed GeoParquet cache. Defaults to `true`.
   * @param options.ttl - Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the processed entry reaches that age. Cannot be combined with `cache: false`.
   * @param options.retries - Additional network retries after the initial request. Defaults to `3`, for up to four attempts. Network-only; passing it for a local path throws an error.
   * @param options.retryDelay - Base retry delay in seconds. Defaults to `5`, producing deterministic delays of 5, 10, and 20 seconds. A longer valid `Retry-After` value takes precedence. Network-only; passing it for a local path throws an error.
   * @param options.verbose - Whether to log OpenStreetMap cache, network, Osmium, cleanup, and timing lifecycle details. Defaults to `false`. `SimpleDB({ cacheVerbose: true })` also enables these messages and is not overridden by `verbose: false`.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  loadOpenStreetMap(
    source:
      | string
      | {
          west: number;
          south: number;
          east: number;
          north: number;
        },
    options: {
      filters?: string | [string, string] | [string, string][];
      endpoint?: string;
      timeout?: number;
      cache?: boolean;
      ttl?: number;
      retries?: number;
      retryDelay?: number;
      verbose?: boolean;
    } = {},
  ): this {
    loadOpenStreetMap(this, source, options);
    return this;
  }

  /**
   * Creates a full-text search (FTS) index on a specified text column using DuckDB's [FTS extension](https://duckdb.org/docs/stable/core_extensions/full_text_search).
   *
   * If an FTS index already exists on the table, this method will skip creation and log a message (when verbose is enabled), unless the `overwrite` option is set to `true`.
   * The index definition is recorded in {@link indexes}. The {@link bm25}
   * method requires an FTS index and creates one automatically when needed.
   * DuckDB FTS indexes do not update automatically when the table changes; use
   * `overwrite: true` to rebuild the index after modifying the table.
   *
   * @example
   * ```ts
   * // Load a dataset and create an FTS index for later searches
   * await table
   *   .loadData("recipes.parquet")
   *   .createFtsIndex("Dish", "Recipe").log();
   * ```
   *
   * @example
   * ```ts
   * // Create an index with a specific language stemmer
   * await table.createFtsIndex("Dish", "Recipe", {
   *   stemmer: "french",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Recreate an existing index with different settings
   * await table.createFtsIndex("Dish", "Recipe", {
   *   stemmer: "english",
   *   overwrite: true,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Create index with verbose logging
   * await table.createFtsIndex("Dish", "Recipe", {
   *   verbose: true,
   * }).log();
   * // Logs: 'Creating FTS index on "Recipe" column...'
   * // Logs: "FTS index created successfully."
   * ```
   * @param idColumn - The column containing the document identifiers.
   * @param textColumn - The column containing the text to search.
   * @param options - An optional object with configuration options:
   * @param options.stemmer - The stemmer to use for the FTS index. Supports multiple languages or "none" to disable stemming. Defaults to "porter".
   * @param options.stopwords - The table containing the stopwords to use for the FTS index. Supports multiple languages or "none" to disable stopwords. Defaults to "english".
   * @param options.ignore - The regular expression of patterns to be ignored. Defaults to "(\\.|[^a-z])+".
   * @param options.stripAccents - A boolean indicating whether to remove accents. Defaults to true.
   * @param options.lower - A boolean indicating whether to convert all text to lowercase. Defaults to true.
   * @param options.overwrite - A boolean indicating whether to overwrite the existing FTS index. Defaults to false.
   * @param options.verbose - If `true`, logs FTS index creation status. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Text Search
   */
  createFtsIndex(
    idColumn: string,
    textColumn: string,
    options: {
      stemmer?:
        | "arabic"
        | "basque"
        | "catalan"
        | "danish"
        | "dutch"
        | "english"
        | "finnish"
        | "french"
        | "german"
        | "greek"
        | "hindi"
        | "hungarian"
        | "indonesian"
        | "irish"
        | "italian"
        | "lithuanian"
        | "nepali"
        | "norwegian"
        | "porter"
        | "portuguese"
        | "romanian"
        | "russian"
        | "serbian"
        | "spanish"
        | "swedish"
        | "tamil"
        | "turkish"
        | "none";
      stopwords?: string;
      ignore?: string;
      stripAccents?: boolean;
      lower?: boolean;
      overwrite?: boolean;
      verbose?: boolean;
    } = {},
  ): this {
    createFtsIndex(this, idColumn, textColumn, options);
    return this;
  }

  /**
   * Creates a vector similarity search (VSS) index on a specified column using DuckDB's [VSS extension](https://duckdb.org/docs/stable/extensions/vss).
   *
   * If a VSS index already exists on the table, this method will skip creation and log a message (when verbose is enabled), unless the `overwrite` option is set to `true`.
   * The index definition is recorded in {@link indexes}.
   *
   * @example
   * ```ts
   * // Load data that already contains an embedding column
   * await table
   *   .loadData("data.csv")
   *   .createVssIndex("embedding_column").log();
   * ```
   *
   * @example
   * ```ts
   * // Recreate an existing index
   * await table.createVssIndex("embedding_column", {
   *   overwrite: true,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Create index with verbose logging
   * await table.createVssIndex("embedding_column", {
   *   verbose: true,
   * }).log();
   * // Logs: 'Creating VSS index on "embedding_column" column...'
   * // Logs: "VSS index created successfully."
   * ```
   *
   * @example
   * ```ts
   * // Create index with custom HNSW parameters for higher accuracy
   * await table.createVssIndex("embedding_column", {
   *   efConstruction: 256,
   *   efSearch: 1024,
   *   M: 32,
   * }).log();
   * ```
   * @param column - The name of the column containing vector embeddings (must be FLOAT array type).
   * @param options - An optional object with configuration options:
   * @param options.overwrite - If `true`, drops and recreates the index even if it already exists. Defaults to `false`.
   * @param options.verbose - If `true`, logs VSS index creation status. Defaults to `false`.
   * @param options.efConstruction - The number of candidate vertices to consider during index construction. Higher values result in more accurate indexes but increase build time. Defaults to 128.
   * @param options.efSearch - The number of candidates considered during HNSW search. Higher values can improve recall but increase search time. Defaults to 512 when building a new index. Reusing an index preserves its setting.
   * @param options.M - The maximum number of neighbors to keep for each vertex in the graph. Higher values result in more accurate indexes but increase build time and memory usage. Defaults to 16.
   * @returns The table, so methods can be chained.
   * @category Vector Search
   */
  createVssIndex(
    column: string,
    options: {
      overwrite?: boolean;
      verbose?: boolean;
      efConstruction?: number;
      efSearch?: number;
      M?: number;
    } = {},
  ): this {
    createVssIndex(this, column, options);
    return this;
  }

  /**
   * Reduces numeric features, such as embeddings, to a two-dimensional UMAP
   * projection. The resulting coordinates are added as `umapX` and `umapY`,
   * while all existing columns (including the source feature columns), their
   * values and types, and the input row order are preserved. DuckDB computes
   * neighbors and the fuzzy graph; TypeScript optimizes the coordinates without
   * copying the input vectors into JavaScript. Neighbor search is selected
   * automatically.
   *
   * Accepts a numeric LIST or ARRAY column, or an array of numeric scalar column
   * names combined internally into a vector in the supplied order. Features
   * must be finite and non-null; vectors must be nonempty and equally sized.
   * Features are converted to DOUBLE without automatic scaling. Large integers
   * and exact decimals can lose precision in this conversion. If feature scales
   * differ, consider `normalize()` or `zScore()` before projection.
   *
   * The defaults are a starting point for exploration. To adjust the projection:
   *
   * - `neighbors` (default `15`): How many nearby points influence the layout.
   *   Smaller values emphasize local detail but can fragment groups. Larger
   *   values emphasize broader structure, can hide local detail, and generally
   *   require more time and memory.
   * - `metric` (default `"euclidean"`): How similarity is measured. Euclidean
   *   compares distance, including differences in vector magnitude. Cosine
   *   compares direction, ignoring magnitude. Choose according to what makes
   *   vectors similar in your data; neither is universally better.
   * - `epochs` (default `200`): How many passes refine the coordinates. Fewer
   *   passes finish sooner but may leave the layout unfinished. More passes
   *   allow further refinement and take longer, with diminishing returns.
   * - `minDistance` (default `0.1`): How tightly points can group in the
   *   projection. Smaller values allow tighter clumps; larger values spread
   *   points out. This changes the layout's appearance, not an accuracy level
   *   or the number of optimization passes.
   * - `learningRate` (default `1`): The initial size of coordinate adjustments.
   *   Smaller values make gentler adjustments and may need more epochs. Larger
   *   values make bigger adjustments but can overshoot useful positions. This
   *   does not change the number of passes.
   * - `negativeSamples` (default `5`): How many random points are sampled for
   *   repulsion per attractive update. Smaller values reduce work and
   *   repulsion; larger values increase both, tending to separate unrelated
   *   points more strongly. More samples do not guarantee a better projection.
   *
   * @example
   * ```ts
   * await table.umap("embedding", {
   *   metric: "cosine",
   *   seed: 42,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * await table.umap("embedding", {
   *   neighbors: 30,
   *   minDistance: 0.25,
   * }).selectColumns(["label", "umapX", "umapY"]).log();
   * ```
   *
   * @example
   * ```ts
   * await table
   *   .umap(["height", "weight", "age"], { seed: 42 })
   *   .log();
   * ```
   * @param columns - A numeric vector column name, or a nonempty array of numeric scalar column names in feature order. Use a one-element array for a single scalar feature.
   * @param options - Optional projection settings.
   * @param options.neighbors - Neighborhood size, including the point itself. Integer of at least 2, clamped to row count minus one. Defaults to 15.
   * @param options.metric - Input distance metric: "euclidean" or "cosine". Defaults to "euclidean".
   * @param options.epochs - Integer number of refinement passes, at least 1. Defaults to 200.
   * @param options.seed - Integer used to initialize random choices. Defaults to 42.
   * @param options.minDistance - Grouping distance parameter between 0 and 1. Defaults to 0.1.
   * @param options.learningRate - Finite, positive initial learning rate. Defaults to 1.
   * @param options.negativeSamples - Integer number of samples used to separate unrelated points, at least 1. Defaults to 5.
   * @returns The table, so methods can be chained.
   * @category Vector Search
   */
  umap(
    columns: string | string[],
    options: {
      neighbors?: number;
      metric?: "euclidean" | "cosine";
      epochs?: number;
      seed?: number;
      minDistance?: number;
      learningRate?: number;
      negativeSamples?: number;
    } = {},
  ): this {
    umap(this, columns, options);
    return this;
  }

  /**
   * Groups rows with similar numeric features using HDBSCAN, without requiring
   * a predefined number of clusters. Adds a VARCHAR column containing
   * `"cluster-0"`, `"cluster-1"`, etc., or `"noise"` for rows outside clusters.
   * Labels identify groups, not their rank.
   *
   * Accepts a numeric vector column or several numeric scalar columns. Features
   * are used as supplied. If their scales differ, consider preparing them with
   * `normalize()`, `zScore()`, or `normalizeVector()` before clustering.
   *
   * Exact clustering is the default and can be expensive for large datasets.
   * Set `approximate: true` to use approximate clustering, which can produce
   * different results, including between repeated runs.
   *
   * @example
   * ```ts
   * // Cluster numeric columns and add membership and outlier scores.
   * await table
   *   .hdbscan(["height", "weight"], "cluster", {
   *     minClusterSize: 5,
   *     membershipScoreColumn: "membership",
   *     outlierScoreColumn: "outlierScore",
   *   })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Scale vector dimensions before clustering.
   * await table
   *   .normalizeVector("features", "scaledFeatures")
   *   .hdbscan("scaledFeatures", "cluster")
   *   .log();
   * ```
   * @param columns - A numeric vector column, or numeric scalar columns in
   * feature-dimension order.
   * @param newColumn - The cluster-label column to create.
   * @param options - HDBSCAN clustering and output settings.
   * @param options.minClusterSize - Minimum cluster size, from `2` through the
   * row count. Defaults to `5`.
   * @param options.minSamples - Number of neighbors used to estimate local
   * density, excluding the point itself. Higher values make clustering more
   * conservative, generally labeling more rows as noise. Set this separately
   * to adjust density sensitivity independently of minimum cluster size.
   * Defaults to `minClusterSize`.
   * @param options.metric - Use `"euclidean"` to compare feature values, or
   * `"cosine"` to compare vector direction regardless of overall magnitude.
   * Defaults to `"euclidean"`.
   * @param options.allowSingleCluster - Allow a result with just one cluster,
   * possibly alongside noise. Defaults to `false`. Setting this to `true` can
   * favor one broad group, even when there is little meaningful structure.
   * @param options.approximate - Use approximate clustering. Defaults to `false`.
   * @param options.membershipScoreColumn - Optional DOUBLE column for membership
   * strength from `0` to `1`. Higher values indicate stronger membership in the
   * assigned cluster; noise scores `0`.
   * @param options.outlierScoreColumn - Optional DOUBLE column for outlier
   * scores from `0` to `1`. Higher values indicate more unusual rows relative to
   * their surroundings, including within clusters. This is not necessarily
   * `1 - membershipScore`.
   * @returns The table, so methods can be chained.
   * @category Vector Search
   */
  hdbscan(
    columns: string | string[],
    newColumn: string,
    options: {
      minClusterSize?: number;
      minSamples?: number;
      metric?: "euclidean" | "cosine";
      allowSingleCluster?: boolean;
      approximate?: boolean;
      membershipScoreColumn?: string;
      outlierScoreColumn?: string;
    } = {},
  ): this {
    hdbscan(this, columns, newColumn, options);
    return this;
  }

  /**
   * Searches a text column using DuckDB's BM25 ranking function, which scores
   * matches using factors including term frequency and document length.
   *
   * This method creates the required index with DuckDB's [FTS extension](https://duckdb.org/docs/stable/core_extensions/full_text_search).
   * It reuses the table's existing FTS index unless `overwriteIndex` is `true`.
   * DuckDB FTS indexes do not update automatically when the source table
   * changes; use `overwriteIndex: true` to rebuild the index after modifying
   * the table.
   *
   * @example
   * ```ts
   * // Load a dataset of recipes
   * const dishes = await table
   *   .loadData("recipes.parquet")
   *   .bm25("italian food", "Dish", "Recipe", 5)
   *   .log();
   * // Logs the five most relevant dishes.
   * ```
   *
   * @example
   * ```ts
   * // Search with a specific language stemmer
   * await table.bm25("french food", "Dish", "Recipe", 5, {
   *   stemmer: "french",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Recreate the index with different settings and perform search
   * await table.bm25("italian food", "Dish", "Recipe", 5, {
   *   stemmer: "english",
   *   overwriteIndex: true,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Save results to a new table without modifying the original
   * const italianDishes = await table.bm25("italian food", "Dish", "Recipe", 5, {
   *   outputTable: "italian_results",
   * }).log();
   *
   * // Original table remains unchanged
   * const allDishes = await table.getValues("Dish");
   * console.log(allDishes.length); // 336 (all dishes)
   *
   * // New table contains only search results
   * const italianOnly = await italianDishes.getValues("Dish");
   * console.log(italianOnly.length); // 5 (top results)
   * ```
   *
   * @example
   * ```ts
   * // Multiple searches reuse the same index for better performance
   * // The first search creates the index
   * const italian = await table.bm25("italian food", "Dish", "Recipe", 5, {
   *   outputTable: "italian",
   * }).log();
   *
   * // The second search reuses the existing index, so it's faster
   * const french = await table.bm25("french food", "Dish", "Recipe", 5, {
   *   outputTable: "french",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Filter results by a minimum BM25 score and include the score in the output
   * await table.bm25("spicy noodles", "Dish", "Recipe", 10, {
   *   minScore: 5.5,
   *   scoreColumn: "bm25_score",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Use the conjunctive option to require all terms
   * await table.bm25("italian sauce", "Dish", "Recipe", 5, {
   *   conjunctive: true,
   * }).log();
   * ```
   * @param text - The search query text to match against the text column.
   * @param idColumn - The name of the column containing unique identifiers for each row.
   * @param textColumn - The name of the column containing the text to search.
   * @param count - The number of top-ranked results to return.
   * @param options - An optional object with configuration options:
   * @param options.outputTable - The name of a new table where the results will be stored. If not provided, the current table will be replaced with the search results.
   * @param options.verbose - If `true`, logs FTS index creation status. Defaults to `false`.
   * @param options.k - The BM25 k parameter controlling term frequency saturation. Defaults to 1.2.
   * @param options.b - The BM25 b parameter controlling document length normalization (0-1 range). Defaults to 0.75.
   * @param options.stemmer - The language stemmer to apply for word normalization. Supports multiple languages or "none" to disable stemming. Defaults to 'porter'.
   * @param options.stopwords - The table containing the stopwords to use for the FTS index. Supports multiple languages or "none" to disable stopwords. Defaults to "english".
   * @param options.ignore - The regular expression of patterns to be ignored. Defaults to "(\\.|[^a-z])+".
   * @param options.stripAccents - A boolean indicating whether to remove accents. Defaults to true.
   * @param options.lower - A boolean indicating whether to convert all text to lowercase. Defaults to true.
   * @param options.overwriteIndex - If `true`, drops and recreates the FTS index even if it already exists. Defaults to `false`.
   * @param options.conjunctive - If `true`, all terms in the query string must be present in order for a document to be retrieved. Defaults to `false`.
   * @param options.minScore - A threshold to filter out results with a BM25 score below this value.
   * @param options.scoreColumn - An unused column name for the BM25 score. Omit to leave the score out.
   * @returns A table instance containing the search results, ordered by relevance (best matches first), so methods can be chained.
   * @category Text Search
   */
  bm25(
    text: string,
    idColumn: string,
    textColumn: string,
    count: number,
    options: {
      outputTable?: string;
      verbose?: boolean;
      k?: number;
      b?: number;
      stemmer?:
        | "arabic"
        | "basque"
        | "catalan"
        | "danish"
        | "dutch"
        | "english"
        | "finnish"
        | "french"
        | "german"
        | "greek"
        | "hindi"
        | "hungarian"
        | "indonesian"
        | "irish"
        | "italian"
        | "lithuanian"
        | "nepali"
        | "norwegian"
        | "porter"
        | "portuguese"
        | "romanian"
        | "russian"
        | "serbian"
        | "spanish"
        | "swedish"
        | "tamil"
        | "turkish"
        | "none";
      stopwords?: string;
      ignore?: string;
      stripAccents?: boolean;
      lower?: boolean;
      overwriteIndex?: boolean;
      conjunctive?: boolean;
      minScore?: number;
      scoreColumn?: string;
    } = {},
  ): this {
    return bm25(this, text, idColumn, textColumn, count, options) as this;
  }

  /**
   * Inserts rows, provided as an array of JavaScript objects, into the table.
   *
   * @example
   * ```ts
   * // Insert new rows into the table
   * const newRows = [
   *   { letter: "c", number: 3 },
   *   { letter: "d", number: 4 }
   * ];
   * await table.insertRows(newRows).log();
   * ```
   * @param rows - An array of objects, where each object represents a row to be inserted and its properties correspond to column names.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  insertRows(rows: { [key: string]: unknown }[]): this {
    insertRows(this, rows);
    return this;
  }

  /**
   * Inserts all rows from one or more other tables into this table. If tables do not have the same columns, an error will be thrown unless the `unifyColumns` option is set to `true`.
   *
   * @example
   * ```ts
   * // Insert all rows from 'tableB' into 'tableA'.
   * await tableA.insertTables("tableB").log();
   * ```
   *
   * @example
   * ```ts
   * // Insert all rows from 'tableB' and 'tableC' into 'tableA'.
   * await tableA.insertTables(["tableB", "tableC"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Insert rows from multiple tables, unifying columns. Missing columns will be filled with NULL.
   * await tableA.insertTables(["tableB", "tableC"], { unifyColumns: true }).log();
   * ```
   * @param tables - The name(s) of the table(s) or SimpleTable instance(s) from which rows will be inserted.
   * @param options - An optional object with configuration options:
   * @param options.unifyColumns - A boolean indicating whether to unify the columns of the tables. If `true`, missing columns in a table will be filled with `NULL` values. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Importing Data
   */
  insertTables(
    tables: SimpleTable | SimpleTable[],
    options: { unifyColumns?: boolean } = {},
  ): this {
    insertTables(this, tables, options);
    return this;
  }

  /**
   * Fetches sample data from the simple-data-analysis-core GitHub repository.
   *
   * @example
   * ```ts
   * // Load the fires sample data
   * await table.loadSample("fires").log();
   * ```
   * @param sample - The name of the sample to load.
   *
   * Tabular data:
   * - "fires": [firesCanada2023.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/firesCanada2023.csv)
   * - "recipes": [recipes.parquet](https://github.com/nshiab/simple-data-analysis-core/raw/refs/heads/main/test/data/files/recipes.parquet)
   * - "temperatures": [dailyTemperatures.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/data/files/dailyTemperatures.csv)
   * - "temperaturesCities": [cities.csv](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/data/files/cities.csv)
   *
   * Geospatial data:
   * - "canada": [CanadianProvincesAndTerritories.json](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/CanadianProvincesAndTerritories.json)
   * - "firesGeo": [firesCanada2023.geojson](https://raw.githubusercontent.com/nshiab/simple-data-analysis-core/refs/heads/main/test/geodata/files/firesCanada2023.geojson)
   *
   * @category Importing Data
   */
  loadSample(
    sample: "fires" | "recipes" | "temperatures" | "temperaturesCities" | "canada" | "firesGeo",
  ): this {
    return loadSample(this, sample) as this;
  }

  /**
   * Returns a new table with the same structure and data as this table. The data can be optionally filtered, limited to a specific number of rows, and offset.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * If `conditions`, `limit`, and `offset` are all used, they are applied in this order: `conditions` (WHERE clause) first, then `offset`, and finally `limit` (LIMIT).
   *
   * Note that cloning large tables can be a slow operation.
   *
   * @example
   * ```ts
   * // Clone tableA to a new table with a default generated name (e.g., "table1")
   * const tableB = await tableA.clone().log();
   * ```
   *
   * @example
   * ```ts
   * // Clone tableA to a new table named "my_cloned_table" using string parameter
   * const tableB = await tableA.clone("my_cloned_table").log();
   * ```
   *
   * @example
   * ```ts
   * // Clone tableA to a new table named "my_cloned_table" using options object
   * const tableB = await tableA.clone({ name: "my_cloned_table" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Clone tableA, including only rows where 'column1' is greater than 10
   * const tableB = await tableA.clone({ conditions: `column1 > 10` }).log();
   * ```
   *
   * @example
   * ```ts
   * // Clone tableA with only specific columns
   * const tableB = await tableA.clone({ columns: ["name", "age", "city"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Clone only the first 10 rows of tableA
   * const tableB = await tableA.clone({ limit: 10 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Clone 10 rows after skipping the first 5 rows
   * const tableB = await tableA.clone({ limit: 10, offset: 5 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Clone tableA to a specific table name with filtered data, specific columns, and limited rows
   * const tableB = await tableA.clone({
   *   name: "filtered_data",
   *   conditions: `status = 'active' AND created_date >= '2023-01-01'`,
   *   columns: ["name", "status", "created_date"],
   *   limit: 100
   * }).log();
   * ```
   * @param nameOrOptions - Either a string specifying the name of the new table, or an optional object with configuration options. If not provided, a default name (e.g., "table1", "table2") will be generated.
   * @param nameOrOptions.name - The name of the new table to be created in the database. If not provided, a default name (e.g., "table1", "table2") will be generated.
   * @param nameOrOptions.conditions - A SQL `WHERE` clause condition to filter the data during cloning. Defaults to no condition (clones all rows).
   * @param nameOrOptions.columns - An array of column names to include in the cloned table. If not provided, all columns will be included.
   * @param nameOrOptions.limit - The number of rows to include in the cloned table. If provided, only the first X rows (potentially after filtering and offset) will be cloned.
   * @param nameOrOptions.offset - The number of rows to skip before starting to clone rows.
   * @returns A new table instance containing the cloned data, so methods can be chained.
   * @category Table Management
   */
  clone(
    nameOrOptions:
      | string
      | {
          name?: string;
          conditions?: string;
          columns?: string | string[];
          limit?: number;
          offset?: number;
        } = {},
  ): this {
    return clone(this, nameOrOptions) as this;
  }

  /**
   * Clones an existing column in this table, creating a new column with identical values.
   *
   * @example
   * ```ts
   * // Clone 'firstName' column as 'contactName'
   * await table.cloneColumn("firstName", "contactName").log();
   * ```
   * @param column - The name of the original column to clone.
   * @param newColumn - The name of the new column to be created.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  cloneColumn(column: string, newColumn: string): this {
    cloneColumn(this, column, newColumn);
    return this;
  }

  /**
   * Clones a column in the table and offsets its values by a specified number of rows.
   * The new column contains `NULL` where the offset points outside the table or group.
   *
   * **Important:** The offset is applied based on the current row order in the table. For meaningful results, ensure your data is sorted appropriately (e.g., by date/time for time-series analysis) before calling this method.
   *
   * @example
   * ```ts
   * // The default offset of 1 copies the value from the following row (N + 1).
   * await table.cloneColumnWithOffset("value", "next_value").log();
   * ```
   *
   * @example
   * ```ts
   * // Copy the sales value from two rows earlier.
   * await table.cloneColumnWithOffset("sales", "sales_2_rows_ago", { offset: -2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Copy the temperature from the preceding row within each city.
   * await table.cloneColumnWithOffset("temperature", "prev_temp_by_city", {
   *   offset: -1,
   *   by: "city",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Copy the stock price from the preceding row within each stock symbol and exchange group.
   * await table.cloneColumnWithOffset("stock_price", "prev_price_by_stock_and_exchange", {
   *   offset: -1,
   *   by: ["stock_symbol", "exchange"],
   * }).log();
   * ```
   * @param column - The name of the original column.
   * @param newColumn - The name of the new column to be created with offset values.
   * @param options - An optional object with configuration options:
   * @param options.offset - The distance from the current row to the source row. Positive values read from following rows, negative values read from preceding rows, and `0` reads from the current row. Defaults to `1`.
   * @param options.by - A column name or an array of column names to partition by. The offset is applied independently within each group.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  cloneColumnWithOffset(
    column: string,
    newColumn: string,
    options: {
      offset?: number;
      by?: string | string[];
    } = {},
  ): this {
    cloneColumnWithOffset(this, column, newColumn, options);
    return this;
  }

  /**
   * Fills `NULL` values in specified columns. By default, each `NULL` is replaced with the last non-`NULL` value from the preceding row. When `interpolate` is `true`, `NULL` values are replaced using linear interpolation (or extrapolation at the ends). Pass `interpolateBy` with a real numeric or date column name to use it as the X-axis, so that interpolated values are proportional to the actual distances between X-axis values rather than treating every row as equidistant. When `interpolateBy` is set, `interpolate` is automatically assumed `true`.
   *
   * @example
   * ```ts
   * // Fill NULL values in 'column1' with the previous non-NULL value
   * await table.fill("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Fill NULL values in multiple columns
   * await table.fill(["columnA", "columnB"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Fill NULL values in 'value' independently within each 'group'
   * await table.fill("value", { by: "group" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Fill NULL values in 'value' using linear interpolation
   * await table.fill("value", { interpolate: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Fill NULL values in 'value' using linear interpolation, independently within each 'group'
   * await table.fill("value", { by: "group", interpolate: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Fill NULL values in 'value' using linear interpolation proportional to 'x' distances
   * await table.fill("value", { interpolate: true, interpolateBy: "x" }).log();
   * ```
   *
   * @example
   * ```ts
   * // interpolateBy implies interpolate: true, so this is equivalent to the previous example
   * await table.fill("value", { interpolateBy: "x" }).log();
   * ```
   * @param columns - The column(s) for which to fill `NULL` values.
   * @param options - An optional object with configuration options:
   * @param options.by - A column name or an array of column names to partition by. The fill is applied independently within each group.
   * @param options.interpolate - If `true`, replaces `NULL` values with linearly interpolated values using DuckDB's `fill()` window function. When `interpolateBy` is not set, row positions are used as the X-axis, treating rows as equidistant. For `NULL` values at the ends, linear extrapolation is used. Both the column values and the X-axis values must support arithmetic. If `false` or omitted, the previous non-`NULL` value is used instead. Automatically assumed `true` when `interpolateBy` is set.
   * @param options.interpolateBy - A column name to use as the X-axis for interpolation instead of equidistant row positions. When provided, `interpolate` is automatically assumed `true`. Use this when rows are not evenly spaced (e.g., timestamps or non-uniform numeric indices) so that interpolated values are proportional to the actual distance between X-axis values.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  fill(
    columns: string | string[],
    options: {
      by?: string | string[];
      interpolate?: boolean;
      interpolateBy?: string;
    } = {},
  ): this {
    fill(this, columns, options);
    return this;
  }

  /**
   * Sorts the rows of the table based on specified column(s) and order(s).
   * If no columns are specified, all columns are sorted from left to right in ascending order.
   *
   * Order-preserving transformations after a sort retain that order. Operations such as joins, grouping, aggregation, and sampling do not guarantee input order; chain `sort()` after them when deterministic output order matters.
   *
   * @example
   * ```ts
   * // Sort all columns from left to right in ascending order
   * await table.sort().log();
   * ```
   *
   * @example
   * ```ts
   * // Sort 'column1' in ascending order
   * await table.sort({ column1: "asc" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Sort 'column1' ascendingly, then 'column2' descendingly
   * await table.sort({ column1: "asc", column2: "desc" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Sort 'column1' considering French accents
   * await table.sort({ column1: "asc" }, { lang: { column1: "fr" } }).log();
   * ```
   * @param order - An object mapping column names to their sorting order: `"asc"` for ascending or `"desc"` for descending. If `null`, all columns are sorted ascendingly.
   * @param options - An optional object with configuration options:
   * @param options.lang - An object mapping column names to language codes for collation (e.g., `{ column1: "fr" }`). See DuckDB Collations documentation for more details: https://duckdb.org/docs/sql/expressions/collations.
   * @returns The table, so methods can be chained.
   * @category Restructuring Data
   */
  sort(
    order: { [key: string]: "asc" | "desc" } | null = null,
    options: {
      lang?: { [key: string]: string };
    } = {},
  ): this {
    sort(this, order, options);
    return this;
  }

  /**
   * Selects specific columns in the table, removing all others. Select each
   * column only once. DuckDB treats ASCII case variants as the same name.
   *
   * @example
   * ```ts
   * // Select only the 'firstName' and 'lastName' columns, removing all other columns.
   * await table.selectColumns(["firstName", "lastName"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Select only the 'productName' column.
   * await table.selectColumns("productName").log();
   * ```
   * @param columns - The name or an array of names of the columns to be selected.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  selectColumns(columns: string | string[]): this {
    selectColumns(this, columns);
    return this;
  }

  /**
   * Skips the first `n` rows of the table, effectively removing them.
   *
   * @example
   * ```ts
   * // Skip the first 10 rows of the table
   * await table.skip(10).log();
   * ```
   * @param count - The number of rows to skip from the beginning of the table.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  skip(count: number): this {
    skip(this, count);
    return this;
  }

  /**
   * Checks if a column with the specified name exists in the table.
   *
   * @example
   * ```ts
   * // Check if the table has a column named "age"
   * const hasAgeColumn = await table.hasColumn("age");
   * console.log(hasAgeColumn); // Output: true or false
   * ```
   * @param column - The name of the column to check.
   * @returns A promise that resolves to `true` if the column exists, `false` otherwise.
   * @category Column Operations
   */
  async hasColumn(column: string): Promise<boolean> {
    const columns = await this.getColumns();
    return columns.includes(column);
  }

  /**
   * Selects random rows from the table, removing all others. You can optionally specify a seed to ensure repeatable sampling.
   *
   * To spot-check results, pass a confidence level and a target margin of error.
   * The method calculates how many rows to draw for you to review.
   *
   * To estimate an average, also pass the numeric `column`. The sample is sized
   * and drawn using rows with finite values in that column.
   *
   * @example
   * ```ts
   * // Select 100 random rows from the table
   * await table.sample(100).log();
   * ```
   *
   * @example
   * ```ts
   * // Select 10% of the rows randomly
   * await table.sample("10%").log();
   * ```
   *
   * @example
   * ```ts
   * // Select random rows with a specific seed for repeatable results
   * await table.sample("10%", { seed: 123 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Draw 278 of 1,000 rows to spot-check classification results.
   * await table.sample({ confidenceLevel: 95, marginOfError: 5 }, { seed: 123 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Sample repair costs to estimate the average within $100 at 95% confidence.
   * await table.sample({ column: "repairCost", confidenceLevel: 95, marginOfError: 100 }).log();
   * ```
   * @param count - A row count, a percentage string such as `"10%"`, or settings for estimating a percentage or an average.
   * @param count.confidenceLevel - The confidence level as a percentage. Use `90`, `95`, or `99`.
   * @param count.marginOfError - The target margin of error. Use `1` to `100` percentage points for a percentage, or a positive number in the column's units for an average.
   * @param count.column - The numeric column whose average you want to estimate.
   * @param options - An optional object with configuration options:
   * @param options.seed - A number specifying the seed for repeatable sampling. Using the same seed will always yield the same random rows. Defaults to a random seed.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  sample(
    count:
      | number
      | string
      | {
          confidenceLevel: 90 | 95 | 99;
          marginOfError: number;
          column?: string;
        },
    options: {
      seed?: number;
    } = {},
  ): this {
    sample(this, count, options);
    return this;
  }

  /**
   * Selects a specified number of rows from this table. An offset can be applied to skip initial rows, and the results can be output to a new table.
   *
   * @example
   * ```ts
   * // Select the first 100 rows of the current table
   * await table.selectRows(100).log();
   * ```
   *
   * @example
   * ```ts
   * // Select 100 rows after skipping the first 50 rows
   * await table.selectRows(100, { offset: 50 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Select 50 rows and store them in a new table with a generated name
   * const newTable = await table.selectRows(50, { outputTable: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Select 75 rows and store them in a new table named "top_customers"
   * const topCustomersTable = await table.selectRows(75, { outputTable: "top_customers" }).log();
   * ```
   * @param count - The number of rows to select.
   * @param options - An optional object with configuration options:
   * @param options.offset - The number of rows to skip from the beginning of the table before selecting. Defaults to `0`.
   * @param options.outputTable - If `true`, the selected rows will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be modified. Defaults to `false`.
   * @returns A table instance containing the selected rows (either the current table or a new table), so methods can be chained.
   * @category Selecting or Filtering Data
   */
  selectRows(
    count: number | string,
    options: { offset?: number; outputTable?: string | boolean } = {},
  ): this {
    return selectRows(this, count, options) as this;
  }

  /**
   * Removes duplicate rows from this table, keeping only unique rows.
   * Note that the resulting data order might differ from the original.
   *
   * @example
   * ```ts
   * // Remove duplicate rows based on all columns
   * await table.removeDuplicates().log();
   * ```
   *
   * @example
   * ```ts
   * // Remove duplicate rows based only on the 'email' column
   * await table.removeDuplicates({ on: "email" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove duplicate rows based on 'firstName' and 'lastName' columns
   * await table.removeDuplicates({ on: ["firstName", "lastName"] }).log();
   * ```
   * @param options - An optional object with configuration options:
   * @param options.on - A column name or an array of column names to consider when identifying duplicates. If specified, duplicates are determined based only on the values in these columns. If omitted, all columns are considered.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  removeDuplicates(
    options: {
      on?: string | string[];
    } = {},
  ): this {
    removeDuplicates(this, options);
    return this;
  }

  /**
   * Removes rows with missing values from this table.
   * By default, missing values include SQL `NULL`, as well as string representations like `"NULL"`, `"null"`, `"NaN"`, `"undefined"`, and empty strings `""`.
   *
   * @example
   * ```ts
   * // Remove rows with missing values in any column
   * await table.removeMissing().log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows with missing values only in 'firstName' or 'lastName' columns
   * await table.removeMissing({ columns: ["firstName", "lastName"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep only rows with missing values in any column
   * await table.removeMissing({ invert: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'age' is missing or is equal to -1
   * await table.removeMissing({ columns: "age", missingValues: [-1] }).log();
   * ```
   * @param options - An optional object with configuration options:
   * @param options.columns - A string or an array of strings specifying the columns to consider for missing values. If omitted, all columns are considered.
   * @param options.missingValues - An array of values to be treated as missing values instead of the default ones. Defaults to `["undefined", "NaN", "null", "NULL", ""]`.
   * @param options.invert - A boolean indicating whether to invert the condition. If `true`, only rows containing missing values will be kept. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  removeMissing(
    options: {
      columns?: string | string[];
      missingValues?: (string | number)[];
      invert?: boolean;
    } = {},
  ): this {
    removeMissing(this, options);
    return this;
  }

  /**
   * Trims specified characters from the beginning, end, or both sides of string values in the given columns.
   * Pass `"all"` to trim every string (VARCHAR) column, leaving other types unchanged.
   * If there are no string columns, `"all"` leaves the table unchanged.
   * Use `["all"]` to trim a column literally named `all`.
   *
   * @example
   * ```ts
   * // Trim whitespace from 'column1'
   * await table.trim("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Trim whitespace from every string column
   * await table.trim("all").log();
   * ```
   *
   * @example
   * ```ts
   * // Trim leading and trailing asterisks from 'productCode'
   * await table.trim("productCode", { character: "*" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Right-trim whitespace from 'description' and 'notes' columns
   * await table.trim(["description", "notes"], { side: "right" }).log();
   * ```
   * @param columns - The column name, an array of column names, or `"all"` to trim every string (VARCHAR) column.
   * @param options - An optional object with configuration options:
   * @param options.character - The string to trim. Defaults to whitespace characters.
   * @param options.side - The side to trim: `"left"` (removes from the beginning), `"right"` (removes from the end), or `"both"` (removes from both sides). Defaults to `"both"`.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  trim(
    columns: string | string[],
    options: {
      character?: string;
      side?: "left" | "right" | "both";
    } = {},
  ): this {
    trim(this, columns, options);
    return this;
  }

  /**
   * Filters rows from this table based on SQL conditions. Note that it's often faster to use the `removeRows` method for simple removals.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Keep only rows where the 'fruit' column is not 'apple'
   * await table.filter(`fruit != 'apple'`).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep rows where 'price' is greater than 100 AND 'quantity' is greater than 0
   * await table.filter(`price > 100 && quantity > 0`).log(); // Using JS syntax
   * ```
   *
   * @example
   * ```ts
   * // Keep rows where 'category' is 'Electronics' OR 'Appliances'
   * await table.filter(`category === 'Electronics' || category === 'Appliances'`).log(); // Using JS syntax
   * ```
   *
   * @example
   * ```ts
   * // Keep rows where 'lastPurchaseDate' is on or after '2023-01-01'
   * await table.filter(`lastPurchaseDate >= '2023-01-01'`).log();
   * ```
   * @param conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"column1 > 10 AND column2 = 'value'"`).
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  filter(conditions: string): this {
    filter(this, conditions);
    return this;
  }

  /**
   * Keeps rows where any selected text column contains a search term.
   *
   * @example
   * ```ts
   * // Case-insensitive search for "council" in the title
   * await table.searchText("council", "title").log();
   * ```
   *
   * @example
   * ```ts
   * // Case-sensitive search for "city council" in the title or description
   * await table.searchText("city council", ["title", "description"], { caseSensitive: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Case-insensitive search for either "council" or "committee" in the title
   * await table.searchText(["council", "committee"], "title").log();
   * ```
   * @param text - One word or phrase, or a list of alternatives. A row matches if it contains any of them.
   * @param columns - The name of one text column or a list of text columns to search.
   * @param options - Search settings.
   * @param options.caseSensitive - When `true`, uppercase and lowercase letters must match. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  searchText(
    text: string | string[],
    columns: string | string[],
    options: {
      caseSensitive?: boolean;
    } = {},
  ): this {
    searchText(this, text, columns, options);
    return this;
  }

  /**
   * Keeps rows in this table that have specific values in specified columns, removing all other rows.
   * By default, a row must match every specified column.
   *
   * @example
   * ```ts
   * // Keep only rows where 'job' is 'accountant' or 'developer', AND 'city' is 'Montreal'
   * await table.keepValues({ job: ["accountant", "developer"], city: "Montreal" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep rows where 'job' is 'accountant' or 'developer', OR 'city' is 'Montreal'
   * await table.keepValues({ job: ["accountant", "developer"], city: "Montreal" }, { match: "any" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep only rows where 'status' is 'active'
   * await table.keepValues({ status: "active" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep only rows where 'status' is NULL
   * await table.keepValues({ status: null }).log();
   * ```
   * @param columnsAndValues - An object where keys are column names and values are the specific values (or an array of values) to keep in those columns. Use `null` to keep rows where a column is `NULL`.
   * @param options - Optional configuration for matching across columns.
   * @param options.match - Use `"all"` (default) to keep rows that match every specified column or `"any"` to keep rows that match at least one.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  keepValues(
    columnsAndValues: { [key: string]: unknown },
    options: { match?: "all" | "any" } = {},
  ): this {
    keepValues(this, columnsAndValues, options);
    return this;
  }

  /**
   * Keeps the full rows whose value in a column matches its minimum or maximum.
   * All tied rows are kept. Null values are ignored, so a group with only null
   * values in the target column contributes no rows.
   *
   * @example
   * ```ts
   * // Keep the rows with the lowest price across the whole table.
   * await table.keepValuesStat("price", "min").log();
   * ```
   *
   * @example
   * Keep the highest-spending year or tied years in each division.
   *
   * **Input**
   *
   * | division | year | spending |
   * | --- | ---: | ---: |
   * | Parks | 2022 | 120 |
   * | Parks | 2023 | 120 |
   * | Parks | 2024 | 95 |
   * | Transit | 2024 | 85 |
   *
   * ```ts
   * await table.keepValuesStat("spending", "max", { by: "division" }).log();
   * ```
   *
   * **Rows kept** (order may vary)
   *
   * The Parks rows for 2022 and 2023 tie at 120, so the method keeps both.
   *
   * | division | year | spending |
   * | --- | ---: | ---: |
   * | Parks | 2022 | 120 |
   * | Parks | 2023 | 120 |
   * | Transit | 2024 | 85 |
   *
   * @param column - The column whose values are compared with the statistic.
   * @param stat - Use `"min"` to keep the lowest values or `"max"` to keep the highest values.
   * @param options - Optional configuration for grouping rows.
   * @param options.by - A column name or an array of column names to group by. If omitted, the statistic is computed across the whole table.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  keepValuesStat(
    column: string,
    stat: "min" | "max",
    options: {
      by?: string | string[];
    } = {},
  ): this {
    keepValuesStat(this, column, stat, options);
    return this;
  }

  /**
   * Removes rows from this table that have specific values in specified columns.
   * By default, a row is removed if it matches at least one specified column.
   *
   * @example
   * ```ts
   * // Remove rows where 'job' is 'accountant' or 'developer', OR 'city' is 'Montreal'
   * await table.removeValues({ job: ["accountant", "developer"], city: "Montreal" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'job' is 'accountant' or 'developer', AND 'city' is 'Montreal'
   * await table.removeValues({ job: ["accountant", "developer"], city: "Montreal" }, { match: "all" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'status' is 'inactive'
   * await table.removeValues({ status: "inactive" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'status' is NULL
   * await table.removeValues({ status: null }).log();
   * ```
   * @param columnsAndValues - An object where keys are column names and values are the specific values (or an array of values) to match in those columns. Include `null` to match `NULL` values in a column.
   * @param options - Optional configuration for matching across columns.
   * @param options.match - Use `"any"` (default) to remove rows that match at least one specified column or `"all"` to remove rows that match every specified column.
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  removeValues(
    columnsAndValues: { [key: string]: unknown },
    options: { match?: "all" | "any" } = {},
  ): this {
    removeValues(this, columnsAndValues, options);
    return this;
  }

  /**
   * Removes rows from this table based on SQL conditions. This method is similar to `filter()`, but removes rows instead of keeping them.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Remove rows where the 'fruit' column is 'apple'
   * await table.removeRows(`fruit = 'apple'`).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'quantity' is less than 5
   * await table.removeRows(`quantity < 5`).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'price' is less than 100 AND 'quantity' is 0
   * await table.removeRows(`price < 100 && quantity === 0`).log(); // Using JS syntax
   * ```
   *
   * @example
   * ```ts
   * // Remove rows where 'category' is 'Electronics' OR 'Appliances'
   * await table.removeRows(`category === 'Electronics' || category === 'Appliances'`).log(); // Using JS syntax
   * ```
   * @param conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"fruit = 'apple'"`).
   * @returns The table, so methods can be chained.
   * @category Selecting or Filtering Data
   */
  removeRows(conditions: string): this {
    removeRows(this, conditions);
    return this;
  }

  /**
   * Renames one or more columns in the table. Each resulting name must be
   * unique, ignoring ASCII case. You can swap two names in the same call.
   *
   * @example
   * ```ts
   * // Rename "How old?" to "age" and "Man or woman?" to "sex"
   * await table.renameColumns({ "How old?": "age", "Man or woman?": "sex" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Rename a single column
   * await table.renameColumns({ "product_id": "productId" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Ignore a missing source when renaming across many tables
   * await table.renameColumns({ "product_id": "productId" }, { strict: false }).log();
   * ```
   * @param names - An object mapping old column names to their new column names (e.g., `{ "oldName": "newName", "anotherOld": "anotherNew" }`).
   * @param options - Configuration options.
   * @param options.strict - Throw when a source column is missing. Defaults to `true`. Set to `false` to ignore missing sources. Output names must still be unique.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  renameColumns(names: { [key: string]: string }, options: { strict?: boolean } = {}): this {
    renameColumns(this, names, options);
    return this;
  }

  /**
   * Cleans column names by removing non-alphanumeric characters and formatting them to camel case.
   * If two names would coincide, rename one with `renameColumns()` before cleaning.
   *
   * @example
   * ```ts
   * // Clean all column names in the table
   * // e.g., "First Name" becomes "firstName", "Product ID" becomes "productId"
   * await table.cleanColumnNames().log();
   * ```
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  cleanColumnNames(): this {
    cleanColumnNames(this);
    return this;
  }

  /**
   * Restructures this table by stacking (unpivoting) columns. This is useful for tidying up data from a wide format to a long format.
   *
   * For example, given a table showing employee counts per department per year:
   *
   * | Department | 2021 | 2022 | 2023 |
   * | :--------- | :--- | :--- | :--- |
   * | Accounting | 10   | 9    | 15   |
   * | Sales      | 52   | 75   | 98   |
   *
   * We can restructure it by putting all year columns into a new column named `Year` and their corresponding employee counts into a new column named `Employees`.
   *
   * The table will then look like this:
   *
   * | Department | Year | Employees |
   * | :--------- | :--- | :-------- |
   * | Accounting | 2021 | 10        |
   * | Accounting | 2022 | 9         |
   * | Accounting | 2023 | 15        |
   * | Sales      | 2021 | 52        |
   * | Sales      | 2022 | 75        |
   * | Sales      | 2023 | 98        |
   *
   * Choose two distinct new names, including when stacking columns that
   * will disappear from the result.
   *
   * @example
   * ```ts
   * // Restructure the table by stacking year columns into 'year' and 'employees'
   * await table.longer(["2021", "2022", "2023"], "year", "employees").log();
   * ```
   *
   * @param columns - An array of strings representing the names of the columns to be stacked (unpivoted).
   * @param namesTo - The name of the new column that will contain the original column names (e.g., "Year").
   * @param valuesTo - The name of the new column that will contain the values from the stacked columns (e.g., "Employees").
   * @returns The table, so methods can be chained.
   * @category Restructuring Data
   */
  longer(columns: string[], namesTo: string, valuesTo: string): this {
    longer(this, columns, namesTo, valuesTo);
    return this;
  }

  /**
   * Restructures this table by unstacking (pivoting) values, transforming data from a long format to a wide format.
   *
   * For example, given a table showing employee counts per department per year:
   *
   * | Department | Year | Employees |
   * | :--------- | :--- | :-------- |
   * | Accounting | 2021 | 10        |
   * | Accounting | 2022 | 9         |
   * | Accounting | 2023 | 15        |
   * | Sales      | 2021 | 52        |
   * | Sales      | 2022 | 75        |
   * | Sales      | 2023 | 98        |
   *
   * Pivoting `Year` creates one column per year with the associated employee counts:
   *
   * | Department | 2021 | 2022 | 2023 |
   * | :--------- | :--- | :--- | :--- |
   * | Accounting | 10   | 9    | 15   |
   * | Sales      | 52   | 75   | 98   |
   *
   * Each combination of the pivot value and the remaining grouping columns
   * must identify at most one row. If several rows map to the same output
   * cell, pass `options.stat` to combine them or remove the duplicate rows.
   * A `NULL` pivot value does not create a column. Headers must be distinct
   * from one another and the remaining grouping columns, ignoring ASCII case.
   *
   * @example
   * ```ts
   * await table.wider("Year", "Employees").log();
   * ```
   *
   * @example
   * ```ts
   * // Average sales when several rows map to the same cell, then round the result.
   * await table.wider("year", "sales", { stat: "mean", decimals: 2 }).log();
   * ```
   * @param namesFrom - The name of the column containing the values that will be transformed into new column headers (e.g., "Year").
   * @param valuesFrom - The name of the column containing the values to be spread across the new columns (e.g., "Employees").
   * @param options - An optional object with configuration options:
   * @param options.stat - The function applied to the rows for each pivot cell: `"sum"`, `"count"`, `"min"`, `"max"`, `"mean"`, `"median"`, or `"first"`. If omitted, each cell uses its source value and multiple rows for the same cell cause an error.
   * @param options.decimals - Nonnegative decimal places for numeric pivot values. Defaults to no rounding.
   * @returns The table, so methods can be chained.
   * @category Restructuring Data
   */
  wider(
    namesFrom: string,
    valuesFrom: string,
    options: {
      decimals?: number;
      stat?: "sum" | "count" | "min" | "max" | "mean" | "median" | "first";
    } = {},
  ): this {
    wider(this, namesFrom, valuesFrom, options);
    return this;
  }

  /**
   * Converts data types of specified columns to target types (JavaScript or SQL types).
   *
   * When converting non-standard timestamp, date, or time strings, provide a `datetimeFormat` option using [DuckDB's format specifiers](https://duckdb.org/docs/sql/functions/dateformat).
   * Strings converted to `datetimeTz` or `timestamp with time zone` use an
   * explicit `Z` or numeric offset when present; strings without an offset are
   * interpreted as UTC. Returned `TIMESTAMP WITH TIME ZONE` values are rendered
   * as UTC strings.
   *
   * When converting timestamps, dates, or times to/from numbers, the numerical representation will be in milliseconds since the Unix epoch (1970-01-01 00:00:00 UTC).
   *
   * When converting strings to numbers, commas (often used as thousand separators) will be automatically removed before conversion.
   *
   * Use `DECIMAL(precision, scale)` for a fixed number of decimal places.
   * Precision is the total number of digits. Scale is the number of digits
   * after the decimal point. Values are rounded to the requested scale.
   *
   * @example
   * ```ts
   * // Convert 'column1' to string and 'column2' to integer (JavaScript types)
   * await table.convert({ column1: "string", column2: "integer" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert 'column1' to VARCHAR and 'column2' to BIGINT (SQL types)
   * await table.convert({ column1: "varchar", column2: "bigint" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert strings in 'column3' to datetime using a specific format
   * await table.convert({ column3: "datetime" }, { datetimeFormat: "%Y-%m-%d" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Both values identify instants and are rendered in UTC.
   * await table
   *   .loadArray([
   *     { observedAt: "2024-04-07T13:00:00-04:00" },
   *     { observedAt: "2024-04-07T17:00:00Z" },
   *   ])
   *   .convert({ observedAt: "datetimeTz" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert datetime values in 'column3' to strings using a specific format
   * await table.convert({ column3: "string" }, { datetimeFormat: "%Y-%m-%d %H:%M:%S" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert 'amount' to float, replacing unconvertible values with NULL
   * await table.convert({ amount: "float" }, { strict: false }).log();
   * ```
   *
   * @example
   * ```ts
   * // "12.345" would round to 12.35.
   * // The conversion throws because "1000" is too large and "unknown" is invalid.
   * await table.loadArray([{ cost: "12.345" }, { cost: "1000" }, { cost: "unknown" }])
   *   .convert({ cost: "DECIMAL(5,2)" }).log();
   * ```
   *
   * @example
   * ```ts
   * // "12.345" becomes 12.35. "1000" and "unknown" both become NULL.
   * await table.loadArray([{ cost: "12.345" }, { cost: "1000" }, { cost: "unknown" }])
   *   .convert({ cost: "DECIMAL(5,2)" }, { strict: false }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert numbers to decimals. 12 becomes 12.00 and 12.125 becomes 12.13.
   * await table.loadArray([{ cost: 12 }, { cost: 12.125 }])
   *   .convert({ cost: "DECIMAL(5,2)" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Convert two decimal columns back to text and numbers.
   * // The decimal 12.30 becomes "12.30" as text or 12.3 as a number.
   * // Use text when you need to keep every digit.
   * await table.convert({ exactCost: "string", numericCost: "number" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Parse JSON, a fixed-size float vector, and WKT geometry from text.
   * await table.loadArray([{
   *   details: '{"count":3}',
   *   embedding: "[0.25,0.5,0.75]",
   *   geom: "POINT (-73 45)",
   * }])
   *   .convert({ details: "JSON", embedding: "FLOAT[3]", geom: "GEOMETRY('EPSG:4326')" })
   *   .log();
   * ```
   * @param types - An object mapping column names to their target types, including DECIMAL, JSON, FLOAT[n] vectors, and GEOMETRY with a CRS.
   * @param options - An optional object with configuration options:
   * @param options.strict - If `false`, values that cannot be converted will be replaced by `NULL` instead of throwing an error. Defaults to `true`.
   * @param options.datetimeFormat - A string specifying the format for date and time conversions. Uses `strftime` and `strptime` functions from DuckDB. For format specifiers, see [DuckDB's documentation](https://duckdb.org/docs/sql/functions/dateformat).
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  convert(
    types: {
      [key: string]:
        | "integer"
        | "float"
        | "number"
        | "string"
        | "date"
        | "time"
        | "datetime"
        | "datetimeTz"
        | "bigint"
        | "double"
        | "varchar"
        | "timestamp"
        | "timestamp with time zone"
        | "boolean"
        | "json"
        | "JSON"
        | `float[${number}]`
        | `FLOAT[${number}]`
        | `decimal(${number},${number})`
        | `DECIMAL(${number},${number})`
        | `geometry('${string}')`
        | `GEOMETRY('${string}')`;
    },
    options: {
      strict?: boolean;
      datetimeFormat?: string;
    } = {},
  ): this {
    convert(this, types, options);
    return this;
  }

  /**
   * Removes the table from the database. After this operation, invoking methods on this SimpleTable instance will result in an error.
   *
   * @example
   * ```ts
   * // Remove the current table from the database
   * await table.removeTable();
   * ```
   * @returns A promise that resolves after the table is removed.
   * @category Table Management
   */
  async removeTable(): Promise<this> {
    await removeTable(this);
    return this;
  }

  /**
   * Removes one or more columns from this table.
   *
   * @example
   * ```ts
   * // Remove 'column1' and 'column2' from the table
   * await table.removeColumns(["column1", "column2"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Remove a single column named 'tempColumn'
   * await table.removeColumns("tempColumn").log();
   * ```
   * @param columns - The name or an array of names of the columns to be removed.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  removeColumns(columns: string | string[]): this {
    removeColumns(this, columns);
    return this;
  }

  /**
   * Adds a column by evaluating `definition` for each row and casting the result to `type`.
   *
   * Pass `definition` as a JavaScript string containing a SQL expression.
   *
   * - To add a string, wrap the value in SQL single quotes, as in
   *   `"'pending'"`. Double any apostrophe inside the value, as in `"'O''Brien'"`.
   * - To add a number, put the number directly inside the JavaScript string,
   *   as in `"12.5"`.
   * - To add a boolean, use `"TRUE"` or `"FALSE"`.
   * - To add a value calculated from other columns, refer to those columns by
   *   name, as in `"price * quantity"`.
   * - To add a value from a `STRUCT` column, join the field names with dots,
   *   as in `"customer.address.city"`.
   * - To add a value from a `JSON` column, use `json_extract_string()` for text,
   *   as in `"json_extract_string(customer, '$.address.city')"`. Use
   *   `json_extract()` with `"JSON"` as the new column type to put a nested
   *   array or object in its own column.
   *
   * With the default `SimpleDB.expressionSyntax: "js"`, expressions support
   * JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set
   * `expressionSyntax: "sql"` to pass the expression directly to DuckDB.
   *
   * To get one row per array element or JSON object property, see
   * {@link unnest | unnest()}.
   *
   * Use `await table.getTypes()` to retrieve the column types or
   * `await table.log({ types: true })` to display them alongside the data.
   *
   * @example
   * ```ts
   * // Add the same text, number, and boolean to every row.
   * await table
   *   .loadArray([{ id: 1 }, { id: 2 }])
   *   .addColumn("name", "string", "'O''Brien'")
   *   .addColumn("price", "number", "12.5")
   *   .addColumn("active", "boolean", "TRUE")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Add a new column 'total' as a float, calculated from 'column1' and 'column2'
   * await table.addColumn("total", "float", "column1 + column2").log();
   * ```
   *
   * @example
   * ```ts
   * // Add a new geometry column 'centroid' using the centroid of an existing 'country' geometry column
   * await table.addColumn("centroid", "geometry('EPSG:4326')", `ST_Centroid("country")`).log();
   * ```
   *
   * @example
   * ```ts
   * // orders.json contains [{"customer":{"address":{"city":"Montréal"}}}].
   * // The new city column contains Montréal.
   * await table
   *   .loadData("orders.json")
   *   .addColumn("city", "string", "customer.address.city")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Read the city name from a JSON column into a text column.
   * // The new city column contains Montréal.
   * await table
   *   .loadArray([{ customer: { address: { city: "Montréal" } } }], {
   *     columnTypes: { customer: "JSON" },
   *   })
   *   .addColumn("city", "string", "json_extract_string(customer, '$.address.city')")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Read the tags array from a JSON column into a new JSON column.
   * // The new tags column contains ["member","newsletter"].
   * await table
   *   .loadArray([{ customer: { tags: ["member", "newsletter"] } }], {
   *     columnTypes: { customer: "JSON" },
   *   })
   *   .addColumn("tags", "JSON", "json_extract(customer, '$.tags')")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Create JSON and fixed-size vector columns with DuckDB expressions.
   * await table.loadArray([{ count: 3 }])
   *   .addColumn("details", "JSON", "json_object('count', count)")
   *   .addColumn("embedding", "FLOAT[3]", "[0.25, 0.5, 0.75]")
   *   .log();
   * ```
   * @param newColumn - An unused name for the new column.
   * @param type - The data type for the new column. Can be a JavaScript type (e.g., `"number"`, `"string"`) or a SQL type (e.g., `"integer"`, `"varchar"`, `"JSON"`, `"FLOAT[3]"`, `"GEOMETRY('EPSG:4326')"`).
   * @param definition - The SQL expression to evaluate for each row, supplied as a JavaScript string.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  addColumn(
    newColumn: string,
    type:
      | "integer"
      | "float"
      | "number"
      | "string"
      | "date"
      | "time"
      | "datetime"
      | "datetimeTz"
      | "bigint"
      | "double"
      | "varchar"
      | "timestamp"
      | "timestamp with time zone"
      | "boolean"
      | "json"
      | "JSON"
      | `float[${number}]`
      | `FLOAT[${number}]`
      | `geometry('${string}')`
      | `GEOMETRY('${string}')`,
    definition: string,
  ): this {
    addColumn(this, newColumn, type, definition);
    return this;
  }

  /**
   * Adds a unique, non-null ID for each row in the current table. IDs start at
   * `0` and identify rows within this table, including rows with identical
   * contents. Without a prefix, the new column contains numbers. When
   * a prefix is supplied, the new column contains strings with the
   * exact prefix followed by the row number. An empty prefix therefore creates
   * the strings `"0"`, `"1"`, and so on.
   *
   * IDs are not globally unique: separate tables can generate the same IDs.
   *
   * @example
   * ```ts
   * // Add numeric IDs: 0, 1, 2, ...
   * await table
   *   .addId("edgeId")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Add string IDs: "flight-0", "flight-1", "flight-2", ...
   * await flights
   *   .addId("edgeId", { prefix: "flight-" })
   *   .log();
   * ```
   * @param newColumn - The name of the new ID column.
   * @param options - An optional object with configuration options.
   * @param options.prefix - Text to place before each row number. Supplying this option, including an empty string, creates string IDs.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  addId(newColumn: string, options: { prefix?: string } = {}): this {
    addId(this, newColumn, options);
    return this;
  }

  /**
   * Finds the distinct nodes directly connected to one or more starting nodes.
   * The `direction` option lets you find neighbors from source to target,
   * from target to source, or in either direction. The result has `start` and
   * `node` columns, sorted in ascending order by `start`, then `node`.
   *
   * Unknown starting IDs and starts with no neighbors in the selected
   * direction produce no rows.
   * A self-connection includes the starting node once. Empty start arrays and
   * duplicate starting IDs throw an error.
   *
   * The next three examples each start with this data:
   *
   * | origin | destination |
   * | --- | --- |
   * | A | B |
   * | A | B |
   * | C | A |
   *
   * By default, the method finds neighbors from source to target:
   *
   * @example
   * ```ts
   * await table
   *   .neighbors("origin", "destination", "A")
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | B |
   *
   * B appears only once, even though the input has two connections from A to B.
   *
   * With `direction: "incoming"`, the method finds neighbors from target to
   * source. Here, C connects to A:
   *
   * @example
   * ```ts
   * await table
   *   .neighbors("origin", "destination", "A", { direction: "incoming" })
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | C |
   *
   * With `direction: "both"`, the method finds neighbors in either direction:
   *
   * @example
   * ```ts
   * await table
   *   .neighbors("origin", "destination", "A", { direction: "both" })
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | B |
   * | A | C |
   *
   * Multiple starts are evaluated independently. For this input:
   *
   * | source | target | cost |
   * | --- | --- | ---: |
   * | Montreal | Ottawa | 2 |
   * | Ottawa | Toronto | 3 |
   *
   * @example
   * ```ts
   * await table
   *   .neighbors("source", "target", ["Montreal", "Ottawa"])
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | Montreal | Ottawa |
   * | Ottawa | Toronto |
   *
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param startNodes - One starting node ID or an array of distinct starting node IDs.
   * @param options - An optional object with direction and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  neighbors(
    sourceColumn: string,
    targetColumn: string,
    startNodes: string | number | bigint | (string | number | bigint)[],
    options: {
      direction?: "outgoing" | "incoming" | "both";
      outputTable?: string | boolean;
    } = {},
  ): SimpleTable {
    return neighbors(this, sourceColumn, targetColumn, startNodes, options);
  }

  /**
   * Counts the incoming and outgoing connections for every node found in the
   * source and target columns. By default, each input row is counted separately,
   * even when several rows connect the same two nodes. Set the `count` option to
   * `"neighbors"` to count distinct neighboring nodes instead. Use the `weight`
   * option to sum values from a numeric column instead of counting connections.
   * The `weight` option cannot be combined with `count: "neighbors"`.
   *
   * The result has `node`, `incoming`, `outgoing`, and `total` columns. The
   * `total` is the sum of `incoming` and `outgoing`. Results are sorted by
   * highest total first, then by node in ascending order when totals are equal.
   * A self-connection contributes once to incoming and once to outgoing, so
   * it contributes twice to the total. With `count: "neighbors"`, a neighbor
   * connected in both directions also contributes once in each direction.
   * Endpoint IDs must be non-null strings or whole numbers in compatible
   * columns. Supplied weights must be non-null, finite, and non-negative.
   *
   * The next three examples each start with these flights:
   *
   * | origin | destination | passengers |
   * | --- | --- | ---: |
   * | Montreal | Toronto | 100 |
   * | Montreal | Toronto | 200 |
   * | Montreal | Vancouver | 50 |
   * | Toronto | Montreal | 150 |
   *
   * By default, the method counts connections and overwrites the input table:
   *
   * @example
   * ```ts
   * await flights
   *   .degree("origin", "destination")
   *   .log();
   * ```
   *
   * | node | incoming | outgoing | total |
   * | --- | ---: | ---: | ---: |
   * | Montreal | 1 | 3 | 4 |
   * | Toronto | 2 | 1 | 3 |
   * | Vancouver | 1 | 0 | 1 |
   *
   * With `count: "neighbors"`, the two Montreal-to-Toronto flights count as
   * one outgoing neighbor for Montreal:
   *
   * @example
   * ```ts
   * await flights
   *   .degree("origin", "destination", { count: "neighbors" })
   *   .log();
   * ```
   *
   * | node | incoming | outgoing | total |
   * | --- | ---: | ---: | ---: |
   * | Montreal | 1 | 2 | 3 |
   * | Toronto | 1 | 1 | 2 |
   * | Vancouver | 1 | 0 | 1 |
   *
   * With `weight: "passengers"`, the method adds passenger counts for each
   * city's incoming and outgoing flights:
   *
   * @example
   * ```ts
   * await flights
   *   .degree("origin", "destination", { weight: "passengers" })
   *   .log();
   * ```
   *
   * | node | incoming | outgoing | total |
   * | --- | ---: | ---: | ---: |
   * | Montreal | 150 | 350 | 500 |
   * | Toronto | 300 | 150 | 450 |
   * | Vancouver | 50 | 0 | 50 |
   *
   * A self-connection is counted once in each direction. For this input:
   *
   * | source | target |
   * | --- | --- |
   * | A | A |
   * | A | B |
   *
   * @example
   * ```ts
   * await connections
   *   .degree("source", "target")
   *   .log();
   * ```
   *
   * | node | incoming | outgoing | total |
   * | --- | ---: | ---: | ---: |
   * | A | 1 | 2 | 3 |
   * | B | 1 | 0 | 1 |
   *
   * @example
   * ```ts
   * await table.degree("from", "to", { weight: "cost", decimals: 2 }).log();
   * ```
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param options - An optional object with counting and result configuration.
   * @param options.count - Whether to count connection rows (`"edges"`) or distinct adjacent nodes (`"neighbors"`). Defaults to `"edges"`.
   * @param options.weight - The name of the numeric edge-weight column to sum. This requires edge counting.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @param options.decimals - Nonnegative decimal places for each weighted sum. Defaults to no rounding.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  degree(
    sourceColumn: string,
    targetColumn: string,
    options: {
      decimals?: number;
      count?: "edges" | "neighbors";
      weight?: string;
      outputTable?: string | boolean;
    } = {},
  ): SimpleTable {
    return degree(this, sourceColumn, targetColumn, options);
  }

  /**
   * Finds the neighbors shared by two different nodes. The `direction` option
   * lets you find neighbors from source to target, from target to source, or
   * in either direction. The result has one `node` column, sorted in
   * ascending order.
   *
   * If either node ID is unknown, or the nodes have no shared neighbors, the
   * result has no rows. Each shared neighbor appears once, even if
   * connections are repeated. A self-connection can make one of the requested
   * nodes a shared neighbor. Using the same ID for both requested nodes
   * throws an error.
   *
   * The next three examples each start with this data:
   *
   * | origin | destination |
   * | --- | --- |
   * | A | C |
   * | A | C |
   * | B | C |
   * | B | C |
   * | D | A |
   * | D | B |
   *
   * By default, the method finds shared neighbors from source to target. Both
   * A and B connect to C:
   *
   * @example
   * ```ts
   * await connections
   *   .commonNeighbors("origin", "destination", "A", "B")
   *   .log();
   * ```
   *
   * | node |
   * | --- |
   * | C |
   *
   * C appears only once, even though the input repeats the connections.
   *
   * With `direction: "incoming"`, the method follows connections from target
   * to source. D connects to both A and B:
   *
   * @example
   * ```ts
   * await connections
   *   .commonNeighbors("origin", "destination", "A", "B", { direction: "incoming" })
   *   .log();
   * ```
   *
   * | node |
   * | --- |
   * | D |
   *
   * With `direction: "both"`, the method finds shared neighbors in either
   * direction:
   *
   * @example
   * ```ts
   * await connections
   *   .commonNeighbors("origin", "destination", "A", "B", { direction: "both" })
   *   .log();
   * ```
   *
   * | node |
   * | --- |
   * | C |
   * | D |
   *
   * A self-connection can make a requested node a shared neighbor. For this
   * input, A is a neighbor of both itself and B:
   *
   * | source | target |
   * | --- | --- |
   * | A | A |
   * | B | A |
   *
   * @example
   * ```ts
   * await connections
   *   .commonNeighbors("source", "target", "A", "B")
   *   .log();
   * ```
   *
   * | node |
   * | --- |
   * | A |
   *
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param nodeA - The first node ID.
   * @param nodeB - The second node ID, which must differ from `nodeA`.
   * @param options - An optional object with direction and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  commonNeighbors(
    sourceColumn: string,
    targetColumn: string,
    nodeA: string | number | bigint,
    nodeB: string | number | bigint,
    options: {
      direction?: "outgoing" | "incoming" | "both";
      outputTable?: string | boolean;
    } = {},
  ): SimpleTable {
    return commonNeighbors(this, sourceColumn, targetColumn, nodeA, nodeB, options);
  }

  /**
   * Finds all nodes you can reach from one or more starting nodes, following
   * one or more connections. The `direction` option lets you follow
   * connections from source to target, from target to source, or in either
   * direction. The result has `start` and `node` columns, sorted by `start`,
   * then `node`.
   *
   * A starting node appears in its own results only if following connections
   * leads back to it, such as a self-connection or a cycle. Each reachable
   * node appears only once per start. With `direction: "both"`, following
   * the same connection out and back also reaches the starting node.
   *
   * Unknown starting IDs and starts with no connections to follow produce
   * no rows. Empty start arrays and duplicate starting IDs throw an error.
   *
   * Use the `startTimeColumn` or `endTimeColumn` options to follow connections
   * in chronological order. The `minGapMs` option sets the minimum gap between
   * consecutive connections, in milliseconds. With both time columns, gaps are
   * measured from one connection's end to the next connection's start; with one
   * column, between their timestamps. The `strictOrdering` option defaults to
   * `true`, rejecting zero-duration gaps. These options only work with
   * `direction: "outgoing"` or `direction: "incoming"`.
   *
   * The next four examples each start with this data:
   *
   * | origin | destination |
   * | --- | --- |
   * | A | B |
   * | A | C |
   * | B | D |
   * | C | D |
   * | D | A |
   *
   * By default, the method follows connections from source to target. A
   * appears in its own results because A → B → D → A leads back to it:
   *
   * @example
   * ```ts
   * await connections
   *   .reachable("origin", "destination", "A")
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | A |
   * | A | B |
   * | A | C |
   * | A | D |
   *
   * With `direction: "incoming"`, connections are followed from target to
   * source. Starting at B:
   *
   * @example
   * ```ts
   * await connections
   *   .reachable("origin", "destination", "B", { direction: "incoming" })
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | B | A |
   * | B | B |
   * | B | C |
   * | B | D |
   *
   * With `direction: "both"`, connections can be followed in either
   * direction:
   *
   * @example
   * ```ts
   * await connections
   *   .reachable("origin", "destination", "B", { direction: "both" })
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | B | A |
   * | B | B |
   * | B | C |
   * | B | D |
   *
   * With multiple starting nodes, each has its own results:
   *
   * @example
   * ```ts
   * await connections
   *   .reachable("origin", "destination", ["B", "A"])
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | A |
   * | A | B |
   * | A | C |
   * | A | D |
   * | B | A |
   * | B | B |
   * | B | C |
   * | B | D |
   *
   * Chronological options retain only journeys with valid connection times.
   * Here, A → B arrives at 10:00, so the 09:00 connection to C is unavailable,
   * while the 11:00 connection to D meets the one-hour minimum gap:
   *
   * | origin | destination | departureTime | arrivalTime |
   * | --- | --- | --- | --- |
   * | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 |
   * | B | C | 2025-01-01 09:00 | 2025-01-01 10:00 |
   * | B | D | 2025-01-01 11:00 | 2025-01-01 12:00 |
   *
   * The departure and arrival columns are timestamps:
   *
   * @example
   * ```ts
   * await flights
   *   .reachable("origin", "destination", "A", {
   *     startTimeColumn: "departureTime",
   *     endTimeColumn: "arrivalTime",
   *     minGapMs: 60 * 60 * 1000,
   *   })
   *   .log();
   * ```
   *
   * | start | node |
   * | --- | --- |
   * | A | B |
   * | A | D |
   *
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param startNodes - One starting node ID or an array of distinct starting node IDs.
   * @param options - An optional object with direction, time, and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  reachable(
    sourceColumn: string,
    targetColumn: string,
    startNodes: string | number | bigint | (string | number | bigint)[],
    options: {
      direction?: "outgoing" | "incoming" | "both";
      endTimeColumn?: string;
      minGapMs?: number;
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
    } = {},
  ): SimpleTable {
    return reachable(this, sourceColumn, targetColumn, startNodes, options);
  }

  /**
   * Groups nodes that are connected to one another, directly or through other
   * nodes. By default, connection direction is ignored. With the `mode`
   * option set to "strong", nodes belong to the same group only if each can
   * reach all the others by following connections from source to target.
   *
   * The result has `componentId` and `node` columns. Without `startTimeColumn`
   * or `endTimeColumn`, each node appears once, and rows are sorted by node.
   * Groups are numbered from zero in order of their smallest node ID.
   *
   * Use the `startTimeColumn` or `endTimeColumn` options to follow connections
   * in chronological order. The `minGapMs` option sets the minimum gap between
   * consecutive connections, in milliseconds. With both time columns, gaps are
   * measured from one connection's end to the next connection's start; with one
   * column, between their timestamps. The `strictOrdering` option defaults to
   * `true`, rejecting zero-duration gaps. These options require an explicitly
   * supplied `mode: "strong"`.
   *
   * With these options, nodes are grouped when each can reach all the others
   * in chronological order. Groups can overlap, so a node may appear in
   * several rows with different `componentId` values.
   *
   * For the first example, we start with this data:
   *
   * | origin | destination |
   * | --- | --- |
   * | A | B |
   * | C | D |
   *
   * By default, the method groups connected nodes without considering
   * direction. B and D are included even though they only appear as
   * destinations:
   *
   * @example
   * ```ts
   * await table
   *   .connectedComponents("origin", "destination")
   *   .log();
   * ```
   *
   * | componentId | node |
   * | ---: | --- |
   * | 0 | A |
   * | 0 | B |
   * | 1 | C |
   * | 1 | D |
   *
   * The next two examples each start with this chain of connections:
   *
   * | source | target |
   * | --- | --- |
   * | A | B |
   * | B | C |
   *
   * By default, all three nodes belong to the same group:
   *
   * @example
   * ```ts
   * await graph
   *   .connectedComponents("source", "target")
   *   .log();
   * ```
   *
   * | componentId | node |
   * | ---: | --- |
   * | 0 | A |
   * | 0 | B |
   * | 0 | C |
   *
   * With the `mode` option set to "strong", each node forms its own group. A
   * can reach B and C, but neither can get back to A:
   *
   * @example
   * ```ts
   * await graph
   *   .connectedComponents("source", "target", {
   *     mode: "strong",
   *   })
   *   .log();
   * ```
   *
   * | componentId | node |
   * | ---: | --- |
   * | 0 | A |
   * | 1 | B |
   * | 2 | C |
   *
   * Adding C -> A would let every node reach the others, so all three would
   * belong to the same group in "strong" mode too.
   *
   * Chronological strong groups can overlap. The next example uses one
   * instantaneous timestamp column:
   *
   * | time | source | target |
   * | --- | --- | --- |
   * | 2025-01-01 08:00 | B | C |
   * | 2025-01-01 09:00 | C | B |
   * | 2025-01-01 10:00 | A | B |
   * | 2025-01-01 11:00 | B | A |
   *
   * A and B can reach each other, as can B and C, but A cannot reach C after
   * its first event. This produces the maximal groups `{A, B}` and `{B, C}`:
   *
   * @example
   * ```ts
   * await transactions
   *   .connectedComponents("source", "target", {
   *     mode: "strong",
   *     startTimeColumn: "time",
   *   })
   *   .log();
   * ```
   *
   * | componentId | node |
   * | ---: | --- |
   * | 0 | A |
   * | 0 | B |
   * | 1 | B |
   * | 1 | C |
   *
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param options - An optional object with component, time, and result configuration.
   * @param options.mode - Whether to find `"weak"` or `"strong"` components. Defaults to `"weak"`. Using `startTimeColumn` or `endTimeColumn` requires explicitly setting `mode: "strong"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  connectedComponents(
    sourceColumn: string,
    targetColumn: string,
    options: {
      endTimeColumn?: string;
      minGapMs?: number;
      mode?: "weak" | "strong";
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
    } = {},
  ): SimpleTable {
    return connectedComponents(this, sourceColumn, targetColumn, options);
  }

  /**
   * Orders nodes so each prerequisite comes before the nodes that depend on
   * it. Each input row means the source node must come before the target
   * node. For example, A → B means A must come before B.
   *
   * The result has `node`, `componentId`, and `order` columns, sorted by
   * `componentId`, then `order`. Nodes connected directly or through other
   * nodes belong to the same group, ignoring connection direction.
   * Groups are numbered from zero, with the group containing the smallest
   * node ID first.
   *
   * Within each group, `order` starts at one. When several nodes are ready,
   * the method chooses the smallest node ID first: numeric order for numbers
   * and character order for strings. All nodes in the source and target
   * columns are included.
   *
   * If dependencies form a loop, there is no valid order and the method
   * throws an error. A node depending on itself also causes an error. An
   * empty input produces no rows.
   *
   * For this example, we start with these connections:
   *
   * | source | target |
   * | --- | --- |
   * | A | B |
   * | B | C |
   * | D | C |
   *
   * A must come before B, and both B and D must come before C:
   *
   * @example
   * ```ts
   * await table
   *   .topologicalSort("source", "target")
   *   .log();
   * ```
   *
   * | node | componentId | order |
   * | --- | ---: | ---: |
   * | A | 0 | 1 |
   * | B | 0 | 2 |
   * | D | 0 | 3 |
   * | C | 0 | 4 |
   *
   * C comes last because it depends on both B and D. A comes before D
   * because both are initially ready and A has the smaller ID. After A,
   * B is ready and comes before D for the same reason.
   *
   * With two independent groups, each has its own order starting at one.
   * This example starts with different data:
   *
   * | source | target |
   * | --- | --- |
   * | A | D |
   * | B | C |
   *
   * @example
   * ```ts
   * await table
   *   .topologicalSort("source", "target")
   *   .log();
   * ```
   *
   * | node | componentId | order |
   * | --- | ---: | ---: |
   * | A | 0 | 1 |
   * | D | 0 | 2 |
   * | B | 1 | 1 |
   * | C | 1 | 2 |
   *
   * @param sourceColumn - The name of the column containing each prerequisite node ID.
   * @param targetColumn - The name of the column containing each dependent node ID.
   * @param options - An optional object with result configuration.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  topologicalSort(
    sourceColumn: string,
    targetColumn: string,
    options: {
      outputTable?: string | boolean;
    } = {},
  ): SimpleTable {
    return topologicalSort(this, sourceColumn, targetColumn, options);
  }

  /**
   * Finds the shortest routes from each starting node to every reachable
   * node. Without options, shortest means the fewest connections. Use `weight`
   * to report total cost and `elapsedTime` to report duration including waiting
   * between connections. Use `minimize` to choose which metric defines shortest.
   *
   * Each row contains `start`, `node`, and `steps`, plus `total` when `weight`
   * is supplied and `elapsedTimeMs` when enabled. Routes tied on the chosen
   * metric produce separate rows only when their reported summaries differ;
   * identical summaries appear once.
   *
   * Routes cannot repeat nodes except for a final return to the start. A start
   * appears in its own results only through an actual return or self-connection,
   * never with zero steps. With `direction: "both"`, a return can follow the
   * same connection out and back. Use `shortestPath()` to inspect individual
   * connections between two different nodes.
   *
   * Reporting weight or elapsed time can require substantial time and memory
   * on dense networks because many routes may need to be explored.
   *
   * The next five examples each start with this data:
   *
   * | origin | destination | minutes |
   * | --- | --- | ---: |
   * | A | B | 4 |
   * | B | C | 1 |
   * | D | B | 2 |
   *
   * By default, the method follows connections from source to target and
   * counts how many connections are needed:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", "A")
   *   .log();
   * ```
   *
   * | start | node | steps |
   * | --- | --- | ---: |
   * | A | B | 1 |
   * | A | C | 2 |
   *
   * With `weight: "minutes"`, `total` is the sum of travel times:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", "A", { weight: "minutes" })
   *   .log();
   * ```
   *
   * | start | node | steps | total |
   * | --- | --- | ---: | ---: |
   * | A | B | 1 | 4 |
   * | A | C | 2 | 5 |
   *
   * With `direction: "incoming"`, connections are followed from target to
   * source. Starting at C:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", "C", { direction: "incoming" })
   *   .log();
   * ```
   *
   * | start | node | steps |
   * | --- | --- | ---: |
   * | C | B | 1 |
   * | C | A | 2 |
   * | C | D | 2 |
   *
   * With `direction: "both"`, connections can be followed in either
   * direction:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", "A", { direction: "both" })
   *   .log();
   * ```
   *
   * | start | node | steps |
   * | --- | --- | ---: |
   * | A | B | 1 |
   * | A | A | 2 |
   * | A | C | 2 |
   * | A | D | 2 |
   *
   * A appears with 2 steps because A → B → A follows a connection out
   * and back.
   *
   * An array of starting nodes gives separate distances for each start:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", ["D", "A"], {
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | total |
   * | --- | --- | ---: | ---: |
   * | A | B | 1 | 4 |
   * | A | C | 2 | 5 |
   * | D | B | 1 | 2 |
   * | D | C | 2 | 3 |
   *
   * A direct self-connection and a longer return route can both lead back
   * to the start. This example uses different data:
   *
   * | origin | destination | minutes |
   * | --- | --- | ---: |
   * | A | A | 10 |
   * | A | B | 2 |
   * | B | A | 3 |
   *
   * The shortest return to A takes 5 minutes through B, compared with
   * 10 minutes for the direct self-connection:
   *
   * @example
   * ```ts
   * await connections
   *   .distances("origin", "destination", "A", { weight: "minutes" })
   *   .log();
   * ```
   *
   * | start | node | steps | total |
   * | --- | --- | ---: | ---: |
   * | A | B | 1 | 2 |
   * | A | A | 2 | 5 |
   *
   * Chronological options can rule out a cheaper sequence that departs too
   * early. Here, B → C leaves before A → B arrives, while B → D meets the
   * one-hour minimum exactly:
   *
   * | origin | destination | departureTime | arrivalTime | minutes |
   * | --- | --- | --- | --- | ---: |
   * | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 2 |
   * | B | C | 2025-01-01 09:00 | 2025-01-01 10:00 | 1 |
   * | B | D | 2025-01-01 11:00 | 2025-01-01 12:00 | 3 |
   *
   * @example
   * ```ts
   * await scheduledFlights
   *   .distances("origin", "destination", "A", {
   *     startTimeColumn: "departureTime",
   *     endTimeColumn: "arrivalTime",
   *     minGapMs: 60 * 60 * 1000,
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | total |
   * | --- | --- | ---: | ---: |
   * | A | B | 1 | 2 |
   * | A | D | 2 | 5 |
   *
   * For the next four examples, `flights` contains these rows, with departure
   * and arrival stored as timestamps on the same day:
   *
   * | flightId | origin | destination | departure | arrival | price |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
   * | F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
   * | F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |
   *
   * Find the fastest journey from A to each reachable destination, including
   * layovers:
   *
   * @example
   * ```ts
   * await flights
   *   .distances("origin", "destination", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | elapsedTimeMs |
   * | --- | --- | ---: | ---: |
   * | A | B | 1 | 3600000 |
   * | A | C | 1 | 10800000 |
   *
   * The direct flight to C takes three hours (10,800,000 milliseconds).
   * The route through B takes four hours including its layover.
   *
   * Find the fastest journeys from A while also adding up their prices:
   *
   * @example
   * ```ts
   * await flights
   *   .distances("origin", "destination", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *     minimize: "elapsedTime",
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | total | elapsedTimeMs |
   * | --- | --- | ---: | ---: | ---: |
   * | A | B | 1 | 40 | 3600000 |
   * | A | C | 1 | 120 | 10800000 |
   *
   * Use `minimize: "weight"` to find the cheapest journeys instead. The
   * selected route to C now takes two steps through B and costs 80:
   *
   * @example
   * ```ts
   * await flights
   *   .distances("origin", "destination", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *     minimize: "weight",
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | total | elapsedTimeMs |
   * | --- | --- | ---: | ---: | ---: |
   * | A | B | 1 | 40 | 3600000 |
   * | A | C | 2 | 80 | 14400000 |
   *
   * Choose the fewest connections while still reporting price and elapsed
   * time. The direct flight to C has one step, even though it costs more:
   *
   * @example
   * ```ts
   * await flights
   *   .distances("origin", "destination", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *     minimize: "steps",
   *   })
   *   .log();
   * ```
   *
   * | start | node | steps | total | elapsedTimeMs |
   * | --- | --- | ---: | ---: | ---: |
   * | A | B | 1 | 40 | 3600000 |
   * | A | C | 1 | 120 | 10800000 |
   *
   * When two routes to C both take two steps but have different prices,
   * minimizing steps while reporting price returns both summaries:
   *
   * @example
   * ```ts
   * await connections
   *   .loadArray([
   *     { origin: "A", destination: "B", price: 20 },
   *     { origin: "B", destination: "C", price: 30 },
   *     { origin: "A", destination: "D", price: 40 },
   *     { origin: "D", destination: "C", price: 40 },
   *   ])
   *   .distances("origin", "destination", "A", {
   *     weight: "price",
   *     minimize: "steps",
   *   })
   *   .filter("node = 'C'")
   *   .log();
   * ```
   *
   * | start | node | steps | total |
   * | --- | --- | ---: | ---: |
   * | A | C | 2 | 50 |
   * | A | C | 2 | 80 |
   *
   * @example
   * ```ts
   * await table.distances("from", "to", "A", { weight: "cost", decimals: 2 }).log();
   * ```
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param startNodes - One starting node ID or a non-empty array of distinct IDs. Unknown IDs and starts with no connections to follow produce no rows. Empty arrays and duplicate IDs throw an error.
   * @param options - An optional object with direction, time, and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`. Chronological traversal supports only `"outgoing"` and `"incoming"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds; does not apply before the first connection. With both time columns, measured from one connection's end to the next's start; with one column, between timestamps. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.weight - The name of the numeric column used as the cost of each connection. Values must be non-null, finite, and non-negative. Adds `total`, the cumulative sum of those costs. If omitted, no `total` column is generated.
   * @param options.elapsedTime - Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns. Optimization compares native timestamp precision before conversion to milliseconds.
   * @param options.minimize - The metric used to select optimal routes: `"steps"`, `"weight"`, or `"elapsedTime"`. Defaults to `"weight"` when only `weight` is enabled, `"elapsedTime"` when only elapsed-time reporting is enabled, and `"steps"` when neither is enabled. Required when both are enabled. `"steps"` is always available; the other metrics require their corresponding options.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @param options.decimals - Nonnegative decimal places for total weights. Defaults to no rounding.
   * @returns The table of distinct optimal summaries with `start`, `node`, and `steps`, plus `total` when `weight` is supplied and `elapsedTimeMs` when enabled, so methods can be chained. Sorted by start, the chosen metric, node, then remaining metrics in the order steps, total, elapsed time.
   * @category Graph Operations
   */
  distances(
    sourceColumn: string,
    targetColumn: string,
    startNodes: string | number | bigint | (string | number | bigint)[],
    options: {
      decimals?: number;
      direction?: "outgoing" | "incoming" | "both";
      elapsedTime?: boolean;
      endTimeColumn?: string;
      minGapMs?: number;
      minimize?: "steps" | "weight" | "elapsedTime";
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
      weight?: string;
    } = {},
  ): SimpleTable {
    return distances(this, sourceColumn, targetColumn, startNodes, options);
  }

  /**
   * Finds the shortest route between two different nodes. If several routes
   * tie for shortest, all of them are returned. By default, the shortest
   * route uses the fewest connections. Use the `weight` option to find the
   * route with the smallest sum of values from a numeric column, such as
   * travel time. A route cannot visit the same node twice, to avoid loops.
   * Different routes can still share the same nodes.
   *
   * The `direction` option lets you follow connections from source to target,
   * from target to source, or in either direction.
   *
   * Each connection needs a unique, non-null ID. Pass the name of the column
   * containing these IDs as the `edgeId` argument. If your table is missing
   * an ID column, you can easily create one with `addId()`.
   *
   * The result starts with `pathId`, `step`, and `weight`, followed by the
   * optional metric columns and all original columns. Steps start at one and
   * follow the search direction. The `weight` column is the connection cost,
   * or one when no `weight` option is supplied. Supplying `weight` also adds
   * `total`, the sum of those costs up to and including the current step.
   * Enabling `elapsedTime` adds cumulative `elapsedTimeMs`, including gaps.
   *
   * If an input column conflicts with a generated result column (regardless
   * of capitalization), the method throws an error. Rename it with
   * `renameColumns()` first. `total` is reserved only when `weight` is supplied,
   * and `elapsedTimeMs` only when elapsed-time reporting is enabled.
   *
   * Each row is one connection along a route.
   *
   * Use the `startTimeColumn` or `endTimeColumn` options to follow connections
   * in chronological order. The `minGapMs` option sets the minimum gap between
   * consecutive connections, in milliseconds. With both time columns, gaps are
   * measured from one connection's end to the next connection's start; with one
   * column, between their timestamps. The `strictOrdering` option defaults to
   * `true`, rejecting zero-duration gaps. These options only work with
   * `direction: "outgoing"` or `direction: "incoming"`.
   *
   * The minimum gap applies only between consecutive connections, not before
   * the first connection.
   *
   * Use `minimize: "steps"` to choose the fewest connections even when weight
   * or elapsed-time reporting is enabled. Without an explicit `minimize`, the
   * method minimizes weight when only `weight` is enabled, elapsed time when
   * only `elapsedTime` is enabled, and steps when neither is enabled. With
   * both enabled, specify `"steps"`, `"weight"`, or `"elapsedTime"` explicitly.
   * Elapsed-time reporting requires both time columns.
   *
   * All routes tied on the selected metric are returned, even if their other
   * metrics differ. Each route reports its own weights and elapsed times.
   *
   * Routes are numbered from zero by comparing their sequences of connection
   * IDs, element by element. Rows are sorted by `pathId`, then `step`.
   *
   * Unknown IDs or nodes with no route between them produce no rows. The
   * start and end must differ. Self-connections are ignored. Weights must
   * be non-null, finite, and non-negative.
   *
   * There is no limit on route length or the number of tied routes returned.
   * Finding many tied routes can take a long time and use substantial memory.
   *
   * The first example uses this table:
   *
   * | edgeId | source | target |
   * | --- | --- | --- |
   * | E1 | A | B |
   * | E2 | A | C |
   * | E3 | B | D |
   * | E4 | C | D |
   * | E5 | D | E |
   *
   * By default, the method finds routes from source to target with the fewest
   * connections. Two routes from A to E tie at three connections each:
   *
   * @example
   * ```ts
   * await connections
   *   .shortestPath("source", "target", "edgeId", "A", "E")
   *   .log();
   * ```
   *
   * | pathId | step | weight | edgeId | source | target |
   * | ---: | ---: | ---: | --- | --- | --- |
   * | 0 | 1 | 1 | E1 | A | B |
   * | 0 | 2 | 1 | E3 | B | D |
   * | 0 | 3 | 1 | E5 | D | E |
   * | 1 | 1 | 1 | E2 | A | C |
   * | 1 | 2 | 1 | E4 | C | D |
   * | 1 | 3 | 1 | E5 | D | E |
   *
   * For an input without connection IDs, use `addId()` first:
   *
   * | source | target |
   * | --- | --- |
   * | A | B |
   * | B | E |
   *
   * The generated IDs identify the connections in the result:
   *
   * @example
   * ```ts
   * await unnumberedConnections
   *   .addId("edgeId", { prefix: "edge-" })
   *   .shortestPath("source", "target", "edgeId", "A", "E")
   *   .log();
   * ```
   *
   * | pathId | step | weight | source | target | edgeId |
   * | ---: | ---: | ---: | --- | --- | --- |
   * | 0 | 1 | 1 | A | B | edge-0 |
   * | 0 | 2 | 1 | B | E | edge-1 |
   *
   * The next two examples each start with these flights. The direct flight
   * takes ten minutes; the route through B and D takes three:
   *
   * | flightId | origin | destination | minutes |
   * | --- | --- | --- | ---: |
   * | F1 | A | E | 10 |
   * | F2 | A | B | 1 |
   * | F3 | B | D | 1 |
   * | F4 | D | E | 1 |
   *
   * With `weight: "minutes"`, the route with the shortest travel time is
   * chosen:
   *
   * @example
   * ```ts
   * await flights
   *   .shortestPath("origin", "destination", "flightId", "A", "E", {
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | minutes |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | 0 | 1 | 1 | 1 | F2 | A | B | 1 |
   * | 0 | 2 | 1 | 2 | F3 | B | D | 1 |
   * | 0 | 3 | 1 | 3 | F4 | D | E | 1 |
   *
   * Without the `weight` option, the direct flight is shortest because it
   * uses only one connection:
   *
   * @example
   * ```ts
   * await flights
   *   .shortestPath("origin", "destination", "flightId", "A", "E")
   *   .log();
   * ```
   *
   * | pathId | step | weight | flightId | origin | destination | minutes |
   * | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | 0 | 1 | 1 | F1 | A | E | 10 |
   *
   * With time options, the cheaper route through B is ruled out because F2
   * leaves before F1 arrives. The route through C meets the one-hour minimum
   * gap:
   *
   * | flightId | origin | destination | departureTime | arrivalTime | cost |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 1 |
   * | F2 | B | E | 2025-01-01 09:00 | 2025-01-01 10:00 | 1 |
   * | F3 | A | C | 2025-01-01 08:00 | 2025-01-01 09:00 | 2 |
   * | F4 | C | E | 2025-01-01 10:00 | 2025-01-01 11:00 | 2 |
   *
   * @example
   * ```ts
   * await scheduledFlights
   *   .shortestPath("origin", "destination", "flightId", "A", "E", {
   *     startTimeColumn: "departureTime",
   *     endTimeColumn: "arrivalTime",
   *     minGapMs: 60 * 60 * 1000,
   *     weight: "cost",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 2 | 2 | F3 | A | C | 2025-01-01 08:00:00 | 2025-01-01 09:00:00 | 2 |
   * | 0 | 2 | 2 | 4 | F4 | C | E | 2025-01-01 10:00:00 | 2025-01-01 11:00:00 | 2 |
   *
   * With `direction: "incoming"`, connections are followed from target to
   * source. The original source and target values remain unchanged. For
   * this input:
   *
   * | edgeId | source | target |
   * | --- | --- | --- |
   * | F1 | A | B |
   *
   * @example
   * ```ts
   * await reverseExample
   *   .shortestPath("source", "target", "edgeId", "B", "A", {
   *     direction: "incoming",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | edgeId | source | target |
   * | ---: | ---: | ---: | --- | --- | --- |
   * | 0 | 1 | 1 | F1 | A | B |
   *
   * For the next three examples, `flights` contains these rows, with departure
   * and arrival stored as timestamps on the same day:
   *
   * | flightId | origin | destination | departure | arrival | price |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
   * | F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
   * | F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |
   * | F4 | A | D | 2025-01-01 09:00 | 2025-01-01 09:30 | 60 |
   * | F5 | D | C | 2025-01-01 10:30 | 2025-01-01 11:00 | 80 |
   *
   * Find the fastest journey from A to C, including layovers:
   *
   * @example
   * ```ts
   * await flights
   *   .shortestPath("origin", "destination", "flightId", "A", "C", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 1 | 1800000 | F4 | A | D | 2025-01-01 09:00:00 | 2025-01-01 09:30:00 | 60 |
   * | 0 | 2 | 1 | 7200000 | F5 | D | C | 2025-01-01 10:30:00 | 2025-01-01 11:00:00 | 80 |
   *
   * The route through D takes two hours (7,200,000 milliseconds), including
   * a one-hour layover. The direct flight takes three hours.
   *
   * Find the fastest journey while also adding up its price:
   *
   * @example
   * ```ts
   * await flights
   *   .shortestPath("origin", "destination", "flightId", "A", "C", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *     minimize: "elapsedTime",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 60 | 60 | 1800000 | F4 | A | D | 2025-01-01 09:00:00 | 2025-01-01 09:30:00 | 60 |
   * | 0 | 2 | 80 | 140 | 7200000 | F5 | D | C | 2025-01-01 10:30:00 | 2025-01-01 11:00:00 | 80 |
   *
   * Use `minimize: "weight"` to find the cheapest journey instead.
   * All ties on the chosen metric are returned.
   *
   * Choose the fewest flights while still reporting price and elapsed time.
   * The direct flight takes one step, although the route through D is faster:
   *
   * @example
   * ```ts
   * await flights
   *   .shortestPath("origin", "destination", "flightId", "A", "C", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *     minimize: "steps",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 120 | 120 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |
   *
   * @example
   * ```ts
   * await table.shortestPath("from", "to", "id", "A", "B", { weight: "cost", decimals: 2 }).log();
   * ```
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param edgeId - The name of the column uniquely identifying each connection (edge).
   * @param start - The starting node ID.
   * @param end - The ending node ID, which must differ from `start`.
   * @param options - An optional object with direction, time, and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.weight - The name of the numeric column used as the cost of each connection. Adds `total`, the cumulative sum of those costs. If omitted, no `total` column is generated.
   * @param options.elapsedTime - Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.
   * @param options.minimize - The metric used to select optimal routes: `"steps"`, `"weight"`, or `"elapsedTime"`. Defaults to `"weight"` when only `weight` is enabled, `"elapsedTime"` when only elapsed-time reporting is enabled, and `"steps"` when neither is enabled. Required when both are enabled. `"steps"` is always available; the other metrics require their corresponding options.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @param options.decimals - Nonnegative decimal places for cumulative weights. Defaults to no rounding.
   * @returns The table of route connections with optional cumulative `total` and `elapsedTimeMs` metrics, so methods can be chained.
   * @category Graph Operations
   */
  shortestPath(
    sourceColumn: string,
    targetColumn: string,
    edgeId: string,
    start: string | number | bigint,
    end: string | number | bigint,
    options: {
      decimals?: number;
      direction?: "outgoing" | "incoming" | "both";
      elapsedTime?: boolean;
      endTimeColumn?: string;
      minGapMs?: number;
      minimize?: "steps" | "weight" | "elapsedTime";
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
      weight?: string;
    } = {},
  ): SimpleTable {
    return shortestPath(this, sourceColumn, targetColumn, edgeId, start, end, options);
  }

  /**
   * Finds all routes between two different nodes. A route cannot visit the
   * same node twice, to avoid loops. Different routes can still share the
   * same nodes.
   *
   * The `direction` option lets you follow connections from source to target,
   * from target to source, or in either direction.
   *
   * Each connection needs a unique, non-null ID. Pass the name of the column
   * containing these IDs as the `edgeId` argument. If your table is missing
   * an ID column, you can easily create one with `addId()`.
   *
   * The result starts with the `pathId`, `step`, `weight`, and `total`
   * columns, followed by all original columns. Steps start at one and follow
   * the search direction. The `weight` column is the connection cost, and
   * `total` is the sum of those costs up to and including the current step.
   * Without the `weight` option, each connection costs one.
   *
   * If an input column is already named `pathId`, `step`, `weight`, or `total`
   * (regardless of capitalization), the method throws an error. Rename it
   * with `renameColumns()` first.
   *
   * Each row is one connection along a route.
   *
   * Use the `startTimeColumn` or `endTimeColumn` options to follow connections
   * in chronological order. The `minGapMs` option sets the minimum gap between
   * consecutive connections, in milliseconds. With both time columns, gaps are
   * measured from one connection's end to the next connection's start; with one
   * column, between their timestamps. The `strictOrdering` option defaults to
   * `true`, rejecting zero-duration gaps. These options only work with
   * `direction: "outgoing"` or `direction: "incoming"`.
   *
   * The minimum gap applies only between consecutive connections, not before
   * the first connection.
   *
   * Routes are numbered from zero by comparing their sequences of connection
   * IDs, element by element. Rows are sorted by `pathId`, then `step`.
   *
   * Unknown IDs or nodes with no route between them produce no rows. The
   * start and end must differ. Self-connections are ignored. Weights must
   * be non-null, finite, and non-negative.
   *
   * There is no limit on route length or the number of routes returned.
   * Finding all routes can take a long time and use substantial memory.
   *
   * For the first example, we start with these connections:
   *
   * | edgeId | source | target |
   * | --- | --- | --- |
   * | E1 | A | B |
   * | E2 | A | C |
   * | E3 | B | D |
   * | E4 | C | D |
   *
   * By default, connections are followed from source to target. Both routes
   * from A to D are returned:
   *
   * @example
   * ```ts
   * await connections
   *   .paths("source", "target", "edgeId", "A", "D")
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | edgeId | source | target |
   * | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | 0 | 1 | 1 | 1 | E1 | A | B |
   * | 0 | 2 | 1 | 2 | E3 | B | D |
   * | 1 | 1 | 1 | 1 | E2 | A | C |
   * | 1 | 2 | 1 | 2 | E4 | C | D |
   *
   * For an input without connection IDs, use `addId()` first:
   *
   * | source | target |
   * | --- | --- |
   * | A | B |
   * | B | D |
   *
   * The generated IDs identify the connections in the result:
   *
   * @example
   * ```ts
   * await unnumberedConnections
   *   .addId("edgeId", { prefix: "edge-" })
   *   .paths("source", "target", "edgeId", "A", "D")
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | source | target | edgeId |
   * | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | 0 | 1 | 1 | 1 | A | B | edge-0 |
   * | 0 | 2 | 1 | 2 | B | D | edge-1 |
   *
   * The next three examples each start with these flights. The direct flight
   * takes ten minutes; the route through B takes three:
   *
   * | flightId | origin | destination | minutes |
   * | --- | --- | --- | ---: |
   * | F1 | A | D | 10 |
   * | F2 | A | B | 1 |
   * | F3 | B | D | 2 |
   *
   * With `weight: "minutes"`, both routes are returned with their travel
   * times:
   *
   * @example
   * ```ts
   * await flights
   *   .paths("origin", "destination", "flightId", "A", "D", {
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | minutes |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | 0 | 1 | 10 | 10 | F1 | A | D | 10 |
   * | 1 | 1 | 1 | 1 | F2 | A | B | 1 |
   * | 1 | 2 | 2 | 3 | F3 | B | D | 2 |
   *
   * Without the `weight` option, the same routes are returned and total
   * counts connections:
   *
   * @example
   * ```ts
   * await flights
   *   .paths("origin", "destination", "flightId", "A", "D")
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | minutes |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | 0 | 1 | 1 | 1 | F1 | A | D | 10 |
   * | 1 | 1 | 1 | 1 | F2 | A | B | 1 |
   * | 1 | 2 | 1 | 2 | F3 | B | D | 2 |
   *
   * With `direction: "incoming"`, the search runs from D to A. Steps follow
   * that direction, while the original origin and destination values stay
   * unchanged:
   *
   * @example
   * ```ts
   * await flights
   *   .paths("origin", "destination", "flightId", "D", "A", {
   *     direction: "incoming",
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | minutes |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | 0 | 1 | 10 | 10 | F1 | A | D | 10 |
   * | 1 | 1 | 2 | 2 | F3 | B | D | 2 |
   * | 1 | 2 | 1 | 3 | F2 | A | B | 1 |
   *
   * Chronological routes enforce the connection time between every pair of
   * steps. For the next two examples, the 09:00 flight leaves before F1
   * arrives, while F3 meets the one-hour minimum exactly:
   *
   * | flightId | origin | destination | departureTime | arrivalTime | cost |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 08:00 | 2025-01-01 10:00 | 2 |
   * | F2 | B | C | 2025-01-01 09:00 | 2025-01-01 10:00 | 9 |
   * | F3 | B | D | 2025-01-01 11:00 | 2025-01-01 12:00 | 3 |
   *
   * The route from A to D contains F1 and F3:
   *
   * @example
   * ```ts
   * await scheduledFlights
   *   .paths("origin", "destination", "flightId", "A", "D", {
   *     startTimeColumn: "departureTime",
   *     endTimeColumn: "arrivalTime",
   *     minGapMs: 60 * 60 * 1000,
   *     weight: "cost",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 2 | 2 | F1 | A | B | 2025-01-01 08:00:00 | 2025-01-01 10:00:00 | 2 |
   * | 0 | 2 | 3 | 5 | F3 | B | D | 2025-01-01 11:00:00 | 2025-01-01 12:00:00 | 3 |
   *
   * Searching backward from D finds the same physical journey. The steps and
   * cumulative totals follow the incoming search from D to A:
   *
   * @example
   * ```ts
   * await scheduledFlights
   *   .paths("origin", "destination", "flightId", "D", "A", {
   *     direction: "incoming",
   *     startTimeColumn: "departureTime",
   *     endTimeColumn: "arrivalTime",
   *     minGapMs: 60 * 60 * 1000,
   *     weight: "cost",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | flightId | origin | destination | departureTime | arrivalTime | cost |
   * | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 3 | 3 | F3 | B | D | 2025-01-01 11:00:00 | 2025-01-01 12:00:00 | 3 |
   * | 0 | 2 | 2 | 5 | F1 | A | B | 2025-01-01 08:00:00 | 2025-01-01 10:00:00 | 2 |
   *
   * For the next two examples, `flights` contains these rows, with departure
   * and arrival stored as timestamps on the same day:
   *
   * | flightId | origin | destination | departure | arrival | price |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
   * | F2 | B | C | 2025-01-01 12:00 | 2025-01-01 13:00 | 40 |
   * | F3 | A | C | 2025-01-01 09:00 | 2025-01-01 12:00 | 120 |
   *
   * Report elapsed time for every path, including layovers:
   *
   * @example
   * ```ts
   * await flights
   *   .paths("origin", "destination", "flightId", "A", "C", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 1 | 1 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
   * | 0 | 2 | 1 | 2 | 14400000 | F2 | B | C | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 40 |
   * | 1 | 1 | 1 | 1 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |
   *
   * The route through B takes four hours (14,400,000 milliseconds),
   * including its two-hour layover. The direct flight takes three hours.
   *
   * Add up prices while continuing to report elapsed time for every path:
   *
   * @example
   * ```ts
   * await flights
   *   .paths("origin", "destination", "flightId", "A", "C", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *   })
   *   .log();
   * ```
   *
   * | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | 0 | 1 | 40 | 40 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
   * | 0 | 2 | 40 | 80 | 14400000 | F2 | B | C | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 40 |
   * | 1 | 1 | 120 | 120 | 10800000 | F3 | A | C | 2025-01-01 09:00:00 | 2025-01-01 12:00:00 | 120 |
   *
   * @example
   * ```ts
   * await table.paths("from", "to", "id", "A", "B", { weight: "cost", decimals: 2 }).log();
   * ```
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param edgeId - The name of the column uniquely identifying each connection (edge).
   * @param start - The starting node ID.
   * @param end - The ending node ID, which must differ from `start`.
   * @param options - An optional object with direction, time, and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.weight - The name of the numeric column used as the cost of each connection. If omitted, each connection costs one.
   * @param options.elapsedTime - Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @param options.decimals - Nonnegative decimal places for cumulative weights. Defaults to no rounding.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  paths(
    sourceColumn: string,
    targetColumn: string,
    edgeId: string,
    start: string | number | bigint,
    end: string | number | bigint,
    options: {
      decimals?: number;
      direction?: "outgoing" | "incoming" | "both";
      elapsedTime?: boolean;
      endTimeColumn?: string;
      minGapMs?: number;
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
      weight?: string;
    } = {},
  ): SimpleTable {
    return paths(this, sourceColumn, targetColumn, edgeId, start, end, options);
  }

  /**
   * Finds all cycles starting and ending at each node in `startNodes`.
   * Pass one node ID or an array of node IDs. A cycle cannot visit the same
   * node twice, except to return to its start, or reuse a connection.
   * Different cycles can share nodes. The `direction` option lets you
   * follow connections from source to target, from target to source, or in
   * either direction. By default, connections are followed from source to
   * target.
   *
   * Each connection needs a unique, non-null ID. Pass the name of the column
   * containing these IDs as the `edgeId` argument. If your table is missing
   * an ID column, you can easily create one with `addId()`.
   *
   * The result starts with the `start`, `pathId`, `step`, `weight`, and
   * `total` columns, followed by all original columns. The `start` column
   * identifies the requested starting node. Steps start at one and follow
   * the search direction. The `weight` column is the connection cost, and
   * `total` is the sum of those costs up to and including the current step.
   * Without the `weight` option, each connection costs one.
   *
   * If an input column is already named `start`, `pathId`, `step`, `weight`,
   * or `total` (regardless of capitalization), the method throws an error.
   * Rename it with `renameColumns()` first.
   *
   * Each row is one connection, including the final connection back to the
   * start. Weights must be non-null, finite, and non-negative.
   *
   * If a cycle can start at several requested nodes, each starting node
   * produces a separate result. The `pathId` starts at zero for each starting
   * node; `start` and `pathId` together identify a cycle. Passing an empty
   * array or duplicate IDs in `startNodes` throws an error. Unknown IDs or
   * starts with no cycles produce no rows.
   *
   * With `direction: "both"`, a cycle and its reverse are returned once per
   * starting node, choosing the smaller sequence of connection IDs. Within
   * each start, cycles are numbered by connection-ID sequence. Rows are
   * sorted by `start`, then `pathId`, then `step`.
   *
   * Use the `startTimeColumn` or `endTimeColumn` options to follow connections
   * in chronological order. The `minGapMs` option sets the minimum gap between
   * consecutive connections, in milliseconds. With both time columns, gaps are
   * measured from one connection's end to the next connection's start; with one
   * column, between their timestamps. The `strictOrdering` option defaults to
   * `true`, rejecting zero-duration gaps. These options only work with
   * `direction: "outgoing"` or `direction: "incoming"`.
   *
   * Time rules are checked from each requested starting node. A cycle may
   * therefore work from one starting node but not another. No gap is checked
   * from the final connection back to the first. Incoming searches follow
   * connections backward in chronological order.
   *
   * A self-connection forms a one-step cycle. With `direction: "both"`, two
   * separate connections between the same nodes can form a two-step cycle. A
   * single connection cannot be followed out and back to create a cycle.
   * Cycles using different connections remain separate, even if they visit
   * the same nodes. If there are no cycles, the result has no rows.
   *
   * There is no limit on cycle length or the number of cycles returned.
   * Finding all cycles can take a long time and use substantial memory.
   *
   * The next four examples each start with these connections:
   *
   * | edgeId | source | target |
   * | --- | --- | --- |
   * | E1 | A | B |
   * | E2 | B | C |
   * | E3 | C | A |
   *
   * By default, connections are followed from source to target:
   *
   * @example
   * ```ts
   * await triangle
   *   .findCycles("source", "target", "edgeId", "A")
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | edgeId | source | target |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | A | 0 | 1 | 1 | 1 | E1 | A | B |
   * | A | 0 | 2 | 1 | 2 | E2 | B | C |
   * | A | 0 | 3 | 1 | 3 | E3 | C | A |
   *
   * Requesting both A and B returns the cycle separately for each start:
   *
   * @example
   * ```ts
   * await triangle
   *   .findCycles("source", "target", "edgeId", ["A", "B"])
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | edgeId | source | target |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | A | 0 | 1 | 1 | 1 | E1 | A | B |
   * | A | 0 | 2 | 1 | 2 | E2 | B | C |
   * | A | 0 | 3 | 1 | 3 | E3 | C | A |
   * | B | 0 | 1 | 1 | 1 | E2 | B | C |
   * | B | 0 | 2 | 1 | 2 | E3 | C | A |
   * | B | 0 | 3 | 1 | 3 | E1 | A | B |
   *
   * With `direction: "incoming"`, connections are followed from target to
   * source:
   *
   * @example
   * ```ts
   * await triangle
   *   .findCycles("source", "target", "edgeId", "A", { direction: "incoming" })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | edgeId | source | target |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | A | 0 | 1 | 1 | 1 | E3 | C | A |
   * | A | 0 | 2 | 1 | 2 | E2 | B | C |
   * | A | 0 | 3 | 1 | 3 | E1 | A | B |
   *
   * With `direction: "both"`, either direction is allowed. This cycle appears
   * once, in the direction that starts with E1:
   *
   * @example
   * ```ts
   * await triangle
   *   .findCycles("source", "target", "edgeId", "A", { direction: "both" })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | edgeId | source | target |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | A | 0 | 1 | 1 | 1 | E1 | A | B |
   * | A | 0 | 2 | 1 | 2 | E2 | B | C |
   * | A | 0 | 3 | 1 | 3 | E3 | C | A |
   *
   * Two separate connections between A and B form a cycle with `direction:
   * "both"`. The self-connection at C forms another cycle. For this input:
   *
   * | edgeId | source | target | cost |
   * | --- | --- | --- | ---: |
   * | P1 | A | B | 1 |
   * | P2 | A | B | 2 |
   * | L1 | C | C | 4 |
   *
   * @example
   * ```ts
   * await parallelAndLoop
   *   .findCycles("source", "target", "edgeId", ["A", "C"], {
   *     direction: "both",
   *     weight: "cost",
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | edgeId | source | target | cost |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | A | 0 | 1 | 1 | 1 | P1 | A | B | 1 |
   * | A | 0 | 2 | 2 | 3 | P2 | A | B | 2 |
   * | C | 0 | 1 | 4 | 4 | L1 | C | C | 4 |
   *
   * With the `weight` option, total is a running total of the selected
   * values. For these flights:
   *
   * | flightId | origin | destination | minutes |
   * | --- | --- | --- | ---: |
   * | F1 | A | B | 1 |
   * | F2 | B | C | 2 |
   * | F3 | C | A | 3 |
   *
   * @example
   * ```ts
   * await flights
   *   .findCycles("origin", "destination", "flightId", "A", {
   *     weight: "minutes",
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | flightId | origin | destination | minutes |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- | ---: |
   * | A | 0 | 1 | 1 | 1 | F1 | A | B | 1 |
   * | A | 0 | 2 | 2 | 3 | F2 | B | C | 2 |
   * | A | 0 | 3 | 3 | 6 | F3 | C | A | 3 |
   *
   * For an input without connection IDs, use `addId()` first:
   *
   * | source | target |
   * | --- | --- |
   * | A | B |
   * | B | C |
   * | C | A |
   *
   * @example
   * ```ts
   * await unnumberedConnections
   *   .addId("edgeId", { prefix: "edge-" })
   *   .findCycles("source", "target", "edgeId", "A")
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | source | target | edgeId |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- |
   * | A | 0 | 1 | 1 | 1 | A | B | edge-0 |
   * | A | 0 | 2 | 1 | 2 | B | C | edge-1 |
   * | A | 0 | 3 | 1 | 3 | C | A | edge-2 |
   *
   * For these instantaneous events, requesting A and B as starting nodes
   * returns only the cycle B → C → A → B. Starting at A would break
   * chronological order:
   *
   * | flightId | origin | destination | departureTime |
   * | --- | --- | --- | --- |
   * | F1 | B | C | 2025-01-01 09:00 |
   * | F2 | C | A | 2025-01-01 10:00 |
   * | F3 | A | B | 2025-01-01 11:00 |
   *
   * @example
   * ```ts
   * await timedFlights
   *   .findCycles("origin", "destination", "flightId", ["A", "B"], {
   *     startTimeColumn: "departureTime",
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | flightId | origin | destination | departureTime |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
   * | B | 0 | 1 | 1 | 1 | F1 | B | C | 2025-01-01 09:00:00 |
   * | B | 0 | 2 | 1 | 2 | F2 | C | A | 2025-01-01 10:00:00 |
   * | B | 0 | 3 | 1 | 3 | F3 | A | B | 2025-01-01 11:00:00 |
   *
   * Searching the same events from B in the incoming direction follows
   * connections backward, from the latest to the earliest:
   *
   * @example
   * ```ts
   * await timedFlights
   *   .findCycles("origin", "destination", "flightId", "B", {
   *     direction: "incoming",
   *     startTimeColumn: "departureTime",
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | flightId | origin | destination | departureTime |
   * | --- | ---: | ---: | ---: | ---: | --- | --- | --- | --- |
   * | B | 0 | 1 | 1 | 1 | F3 | A | B | 2025-01-01 11:00:00 |
   * | B | 0 | 2 | 1 | 2 | F2 | C | A | 2025-01-01 10:00:00 |
   * | B | 0 | 3 | 1 | 3 | F1 | B | C | 2025-01-01 09:00:00 |
   *
   * For the next two examples, `flights` contains these rows, with departure
   * and arrival stored as timestamps on the same day:
   *
   * | flightId | origin | destination | departure | arrival | price |
   * | --- | --- | --- | --- | --- | ---: |
   * | F1 | A | B | 2025-01-01 09:00 | 2025-01-01 10:00 | 40 |
   * | F2 | B | A | 2025-01-01 12:00 | 2025-01-01 13:00 | 60 |
   *
   * Report elapsed time for every cycle, including layovers:
   *
   * @example
   * ```ts
   * await flights
   *   .findCycles("origin", "destination", "flightId", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | A | 0 | 1 | 1 | 1 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
   * | A | 0 | 2 | 1 | 2 | 14400000 | F2 | B | A | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 60 |
   *
   * The return journey takes four hours (14,400,000 milliseconds),
   * including the two-hour layover at B.
   *
   * Add up prices while continuing to report elapsed time for every cycle:
   *
   * @example
   * ```ts
   * await flights
   *   .findCycles("origin", "destination", "flightId", "A", {
   *     startTimeColumn: "departure",
   *     endTimeColumn: "arrival",
   *     minGapMs: 60 * 60 * 1000,
   *     elapsedTime: true,
   *     weight: "price",
   *   })
   *   .log();
   * ```
   *
   * | start | pathId | step | weight | total | elapsedTimeMs | flightId | origin | destination | departure | arrival | price |
   * | --- | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | ---: |
   * | A | 0 | 1 | 40 | 40 | 3600000 | F1 | A | B | 2025-01-01 09:00:00 | 2025-01-01 10:00:00 | 40 |
   * | A | 0 | 2 | 60 | 100 | 14400000 | F2 | B | A | 2025-01-01 12:00:00 | 2025-01-01 13:00:00 | 60 |
   *
   * @example
   * ```ts
   * await table.findCycles("from", "to", "id", "A", { weight: "cost", decimals: 2 }).log();
   * ```
   * @param sourceColumn - The name of the column containing each connection's source node ID.
   * @param targetColumn - The name of the column containing each connection's target node ID.
   * @param edgeId - The name of the column uniquely identifying each connection (edge).
   * @param startNodes - One starting node ID or an array of IDs. Finds cycles that start and end at each requested node.
   * @param options - An optional object with direction, time, cost, and result configuration.
   * @param options.direction - The direction in which to follow connections. Defaults to `"outgoing"`.
   * @param options.startTimeColumn - The name of the column containing each connection's start time. Use this or `endTimeColumn` to follow connections in chronological order.
   * @param options.endTimeColumn - The name of the column containing each connection's end time. Use this or `startTimeColumn` to follow connections in chronological order.
   * @param options.minGapMs - The minimum gap between consecutive connections, in milliseconds. Must be a non-negative integer. Defaults to `0`. Requires a time column.
   * @param options.strictOrdering - Whether to reject zero-duration gaps between consecutive connections (equal timestamps). Defaults to `true`. Requires a time column.
   * @param options.weight - The name of the numeric column used as the cost of each connection. If omitted, each connection costs one.
   * @param options.elapsedTime - Whether to add cumulative `elapsedTimeMs` in milliseconds, including connection gaps. Defaults to `false`. Requires both time columns.
   * @param options.outputTable - If `true`, stores the result in a new table with a generated name. If a string, uses it as the new table's name. If `false` or omitted, overwrites the current table. Defaults to `false`.
   * @param options.decimals - Nonnegative decimal places for cumulative weights. Defaults to no rounding.
   * @returns The result table, so methods can be chained.
   * @category Graph Operations
   */
  findCycles(
    sourceColumn: string,
    targetColumn: string,
    edgeId: string,
    startNodes: string | number | bigint | (string | number | bigint)[],
    options: {
      decimals?: number;
      direction?: "outgoing" | "incoming" | "both";
      elapsedTime?: boolean;
      endTimeColumn?: string;
      minGapMs?: number;
      outputTable?: string | boolean;
      startTimeColumn?: string;
      strictOrdering?: boolean;
      weight?: string;
    } = {},
  ): SimpleTable {
    return findCycles(this, sourceColumn, targetColumn, edgeId, startNodes, options);
  }

  /**
   * Extracts one or more components from a temporal column into new columns.
   * Pass a single part to create a column with that part's name, or pass an
   * object mapping custom new-column names to parts. Existing columns are not
   * overwritten.
   *
   * `dayOfWeek` uses Sunday as `0` through Saturday as `6`. `week` follows
   * ISO week numbering, and `dayOfYear` starts at `1`. DuckDB `DATE`, `TIME`,
   * `TIMESTAMP`, and `TIMESTAMP WITH TIME ZONE` columns are supported when the
   * requested component applies to that type: date parts apply to dates and
   * timestamps, while time parts apply to times and timestamps. `NULL` input
   * values produce `NULL` extracted values. Parts extracted from
   * `TIMESTAMP WITH TIME ZONE` values use UTC.
   *
   * @example
   * ```ts
   * // Add a column named 'year' from the 'publishedAt' timestamp
   * await table.extractDatePart("publishedAt", "year").log();
   * ```
   *
   * @example
   * ```ts
   * // Extract multiple components with custom column names
   * await table.extractDatePart("publishedAt", {
   *   publicationYear: "year",
   *   publicationMonth: "month",
   * }).log();
   * ```
   * @param column - The temporal column from which to extract components.
   * @param parts - A part to extract using its name as the new column, or an object mapping each custom new-column name to the part it should contain.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  extractDatePart(
    column: string,
    parts:
      | "year"
      | "quarter"
      | "month"
      | "week"
      | "day"
      | "dayOfWeek"
      | "dayOfYear"
      | "hour"
      | "minute"
      | "second"
      | {
          [newColumn: string]:
            | "year"
            | "quarter"
            | "month"
            | "week"
            | "day"
            | "dayOfWeek"
            | "dayOfYear"
            | "hour"
            | "minute"
            | "second";
        },
  ): this {
    extractDatePart(this, column, parts);
    return this;
  }

  /**
   * Adds a new column to the table containing the row number, starting at 0 (like an index).
   *
   * @example
   * ```ts
   * // Add a new column named 'rowNumber' with the row number for each row
   * await table.addRowNumber("rowNumber").log();
   * ```
   *
   * @example
   * ```ts
   * // Add a new column named 'rowNumber' with the row number for each 'category'
   * await table.addRowNumber("rowNumber", { by: "category" }).log();
   * ```
   * @param newColumn - An unused name for the row number column.
   * @param options - An optional object with configuration options:
   * @param options.by - A column name or an array of column names to partition by. The row number restarts at 0 within each group.
   * @returns The table, so methods can be chained.
   * @category Column Operations
   */
  addRowNumber(newColumn: string, options: { by?: string | string[] } = {}): this {
    addRowNumber(this, newColumn, options);
    return this;
  }

  /**
   * Performs a cross join operation with another table. A cross join returns the Cartesian product of the rows from both tables, meaning all possible pairs of rows will be in the resulting table.
   * This means that if the left table has `n` rows and the right table has `m` rows, the result will have `n * m` rows.
   * Rename or remove shared column names before joining. DuckDB ignores ASCII case in column names.
   *
   * @example
   * ```ts
   * // Perform a cross join with 'tableB', overwriting the current table (tableA)
   * await tableA.crossJoin(tableB).log();
   * ```
   *
   * @example
   * ```ts
   * // Perform a cross join with 'tableB' and store the results in a new table with a generated name
   * const tableC = await tableA.crossJoin(tableB, { outputTable: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Perform a cross join with 'tableB' and store the results in a new table named 'tableC'
   * const tableC = await tableA.crossJoin(tableB, { outputTable: "tableC" }).log();
   * ```
   * @param rightTable - The SimpleTable instance to cross join with.
   * @param options - An optional object with configuration options:
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the cross-joined data (either the current table or a new table), so methods can be chained.
   * @category Table Operations
   */
  crossJoin(
    rightTable: SimpleTable,
    options: {
      outputTable?: string | boolean;
    } = {},
  ): this {
    return crossJoin(this, rightTable, options) as this;
  }

  /**
   * Merges the data of this table (considered the left table) with another table (the right table) based on a common column or multiple columns.
   * Note that the order of rows in the returned data is not guaranteed to be the same as in the original tables.
   * Each join key appears once, with the left table's spelling. Other column names must be distinct across the two tables, even when they differ only in ASCII case.
   *
   * @example
   * ```ts
   * // Perform a left join with 'tableB' on a common column (auto-detected), overwriting tableA
   * await tableA.join(tableB).log();
   * ```
   *
   * @example
   * ```ts
   * // Perform an inner join with 'tableB' on the 'id' column, storing results in a new table named 'tableC'
   * const tableC = await tableA.join(tableB, { on: "id", type: 'inner', outputTable: "tableC" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Perform a join on multiple columns ('name' and 'category')
   * await tableA.join(tableB, { on: ["name", "category"] }).log();
   * ```
   * @param rightTable - The SimpleTable instance to be joined with this table.
   * @param options - An optional object with configuration options:
   * @param options.on - The column(s) to join on. If omitted, the method automatically searches for a column name that exists in both tables. Can be a single string or an array of strings for multiple join keys.
   * @param options.type - The type of join operation to perform. Possible values are `"inner"`, `"left"` (default), `"right"`, or `"full"`.
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the joined data (either the current table or a new table), so methods can be chained.
   * @category Table Operations
   */

  join(
    rightTable: SimpleTable,
    options: {
      on?: string | string[];
      type?: "inner" | "left" | "right" | "full";
      outputTable?: string | boolean;
    } = {},
  ): this {
    options = {
      ...options,
      on: Array.isArray(options.on) ? [...options.on] : options.on,
    };
    if (options.outputTable === true) {
      options.outputTable = `table${this.sdb.tableIncrement}`;
      this.sdb.tableIncrement += 1;
    }
    return join(this, rightTable, options) as this;
  }

  /**
   * Performs a fuzzy left join between this table (considered the left table) and another table
   * (the right table) based on string similarity between two text columns. The
   * [RapidFuzz](https://query.farm/products/extensions/rapidfuzz/) DuckDB extension is
   * installed and loaded automatically. It scores non-ASCII text by character.
   *
   * Results are ordered by the left column, then by descending similarity when a score column is requested. By default, the right column supplies the second sort key.
   * Both keys are retained. The two tables and the optional similarity column must have distinct column names, ignoring ASCII case.
   *
   * @example
   * ```ts
   * // Fuzzy left join tableA with tableB on 'name' (left) and 'standardName' (right) with a threshold of 80
   * // A length-based pre-filter is automatically applied.
   * await tableA.fuzzyJoin(tableB, "name", "standardName", 80).log();
   * ```
   *
   * @example
   * ```ts
   * // Fuzzy join with a prefix-based pre-filter and a threshold of 80
   * await tableA.fuzzyJoin(tableB, "name", "standardName", 80, {
   *   prefilterPrefixLength: 3, // Must share the same first 3 characters
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Fuzzy join with a custom threshold and method, storing results in a new table
   * const tableC = await tableA.fuzzyJoin(tableB, "name", "standardName", 90, {
   *   method: "token_sort_ratio",
   *   outputTable: "tableC",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Fuzzy join with a custom similarity column name and a threshold of 80
   * await tableA.fuzzyJoin(tableB, "name", "standardName", 80, {
   *   similarityColumn: "matchScore",
   * }).log();
   * ```
   * @param rightTable - The SimpleTable instance to be joined with this table.
   * @param leftColumn - The name of the column in this (left) table containing the text to compare.
   * @param rightColumn - The name of the column in the right table containing the text to compare.
   * @param threshold - The minimum similarity score (0–100) required for two rows to be joined. For `method: "ratio"`, a length-based pre-filter is automatically applied based on the threshold to improve performance without losing accuracy.
   * @param options - An optional object with configuration options:
   * @param options.method - The rapidfuzz similarity algorithm to use. Defaults to `"ratio"`.
   *   - `"ratio"`: Overall similarity.
   *   - `"partial_ratio"`: Best partial/substring similarity.
   *   - `"token_sort_ratio"`: Similarity after sorting tokens (words), useful for reordered words.
   *   - `"token_set_ratio"`: Similarity based on sets of tokens, ignoring duplicates and word order.
   * @param options.similarityColumn - If provided, a column with this name is added to the result containing the similarity score (0–100). If omitted, the score is not included in the output.
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @param options.prefilterPrefixLength - An optional prefix length. Only strings sharing the same first N characters are compared. Note that prefix filtering is lossy (e.g. "John" vs. "Phon" will not match despite high similarity).
   * @returns A table instance containing the fuzzy-joined data (either the current table or a new table), so methods can be chained.
   * @category Table Operations
   */
  fuzzyJoin(
    rightTable: SimpleTable,
    leftColumn: string,
    rightColumn: string,
    threshold: number,
    options: {
      method?: "ratio" | "partial_ratio" | "token_sort_ratio" | "token_set_ratio";
      similarityColumn?: string;
      outputTable?: string | boolean;
      prefilterPrefixLength?: number;
    } = {},
  ): this {
    options = { ...options };
    if (options.outputTable === true) {
      options.outputTable = `table${this.sdb.tableIncrement}`;
      this.sdb.tableIncrement += 1;
    }
    return fuzzyJoin(this, rightTable, leftColumn, rightColumn, threshold, options) as this;
  }

  /**
   * Normalizes string values in a column by detecting fuzzy duplicates and replacing them with a single canonical value.
   *
   * Similar strings are grouped into clusters. Matching is transitive: if `"New York"` is similar to `"New Yorke"` and
   * `"New Yorke"` is similar to `"New Yorkk"`, all three land in the same cluster even if `"New York"` and `"New Yorkk"`
   * would not match directly. Each cluster is then collapsed to one representative value based on the `strategy` option.
   *
   * Similarity is computed using the [RapidFuzz](https://query.farm/products/extensions/rapidfuzz/)
   * DuckDB extension, which is installed and loaded automatically. It scores non-ASCII text by
   * character.
   *
   * @example
   * ```ts
   * // Normalize 'city' into a new 'cityClean' column, keeping the most common string per cluster with a threshold of 80
   * // A length-based pre-filter is automatically applied.
   * await table.fuzzyClean("city", "cityClean", 80).log();
   * ```
   *
   * @example
   * ```ts
   * // Normalize with a prefix-based pre-filter and a threshold of 80
   * await table.fuzzyClean("city", "cityClean", 80, {
   *   prefilterPrefixLength: 5, // Must share the same first 5 characters
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Normalize 'companyName' into a new column using token_sort_ratio and a threshold of 90
   * await table.fuzzyClean("companyName", "companyNameClean", 90, { method: "token_sort_ratio" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Keep the longest category in each cluster with a threshold of 80.
   * await table.fuzzyClean("category", "cleanCategory", 80, { strategy: "longestString" }).log();
   * ```
   * @param column - The name of the column containing the strings to normalize.
   * @param newColumn - An unused name for the normalized values.
   * @param threshold - The minimum similarity score (0–100) for two strings to be considered duplicates. For `method: "ratio"`, a length-based pre-filter is automatically applied based on the threshold to improve performance without losing accuracy.
   * @param options - An optional object with configuration options:
   * @param options.method - The rapidfuzz similarity algorithm to use. Defaults to `"ratio"`.
   *   - `"ratio"`: Overall similarity.
   *   - `"partial_ratio"`: Best partial/substring similarity.
   *   - `"token_sort_ratio"`: Similarity after sorting tokens (words), useful for reordered words.
   *   - `"token_set_ratio"`: Similarity based on sets of tokens, ignoring duplicates and word order.
   * @param options.strategy - The strategy for choosing the canonical value within each cluster of similar strings. Defaults to `"mostCommon"`.
   *   - `"mostCommon"`: Keep the value that appears most frequently in the original column.
   *   - `"longestString"`: Keep the longest string in the cluster.
   *   - `"shortestString"`: Keep the shortest string in the cluster.
   *   - `"mostCentral"`: Keep the string with the highest total similarity score to all other cluster members (the most "central" string).
   *   - `"maxScore"`: Keep the string that participates in the single highest-scoring pairwise match within the cluster.
   * @param options.prefilterPrefixLength - An optional prefix length. Only strings sharing the same first N characters are compared. Note that prefix filtering is lossy (e.g. "John" vs. "Phon" will not match despite high similarity).
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  fuzzyClean(
    column: string,
    newColumn: string,
    threshold: number,
    options: {
      method?: "ratio" | "partial_ratio" | "token_sort_ratio" | "token_set_ratio";
      strategy?: "mostCommon" | "longestString" | "shortestString" | "mostCentral" | "maxScore";
      prefilterPrefixLength?: number;
    } = {},
  ): this {
    fuzzyClean(this, column, newColumn, threshold, options);
    return this;
  }

  /**
   * Replaces specified strings in the selected columns.
   * Use `["all"]` to target a column literally named `all`.
   *
   * @example
   * ```ts
   * // Replace all occurrences of "kilograms" with "kg" in 'column1'
   * await table.replace("column1", { "kilograms": "kg" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace "kilograms" with "kg" and "liters" with "l" in 'column1' and 'column2'
   * await table.replace(["column1", "column2"], { "kilograms": "kg", "liters": "l" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace only if the entire string in 'column1' is "kilograms"
   * await table.replace("column1", { "kilograms": "kg" }, { entireString: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace any sequence of one or more digits with a hyphen in 'column1' using regex
   * await table.replace("column1", { "\\d+": "-" }, { regex: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace "%" with "" in all columns
   * await table.replace("all", { "%": "" }).log();
   * ```
   * @param columns - The column name, an array of column names, or `"all"` to apply the replacement to every column in the table.
   * @param replacements - An object mapping old strings to new strings (e.g., `{ "oldValue": "newValue" }`).
   * @param options - An optional object with configuration options:
   * @param options.entireString - A boolean indicating whether the entire cell content must match the `oldString` for replacement to occur. Defaults to `false` (replaces substrings).
   * @param options.regex - A boolean indicating whether the `oldString` should be treated as a regular expression for global replacement. Cannot be used with `entireString: true`. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  replace(
    columns: string | string[],
    replacements: { [key: string]: string },
    options: {
      entireString?: boolean;
      regex?: boolean;
    } = {},
  ): this {
    replace(this, columns, replacements, options);
    return this;
  }

  /**
   * Converts string values in the specified columns to lowercase.
   *
   * @example
   * ```ts
   * // Convert strings in 'column1' to lowercase
   * await table.lower("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Convert strings in 'column1' and 'column2' to lowercase
   * await table.lower(["column1", "column2"]).log();
   * ```
   * @param columns - The column name or an array of column names to be converted to lowercase.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  lower(columns: string | string[]): this {
    lower(this, columns);
    return this;
  }

  /**
   * Converts string values in the specified columns to uppercase.
   *
   * @example
   * ```ts
   * // Convert strings in 'column1' to uppercase
   * await table.upper("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Convert strings in 'column1' and 'column2' to uppercase
   * await table.upper(["column1", "column2"]).log();
   * ```
   * @param columns - The column name or an array of column names to be converted to uppercase.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  upper(columns: string | string[]): this {
    upper(this, columns);
    return this;
  }

  /**
   * Capitalizes the first letter of each string in the specified columns and converts the rest of the string to lowercase.
   *
   * @example
   * ```ts
   * // Capitalize strings in 'column1' (e.g., "hello world" becomes "Hello world")
   * await table.capitalize("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Capitalize strings in 'column1' and 'column2'
   * await table.capitalize(["column1", "column2"]).log();
   * ```
   * @param columns - The column name or an array of column names to be capitalized.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  capitalize(columns: string | string[]): this {
    capitalize(this, columns);
    return this;
  }

  /**
   * Truncates string values in a specified column to a maximum number of characters.
   *
   * @example
   * ```ts
   * // Truncate strings in 'description' column to 50 characters
   * await table.truncate("description", 50).log();
   * ```
   *
   * @example
   * ```ts
   * // Truncate strings in 'name' column to 10 characters
   * await table.truncate("name", 10).log();
   * ```
   * @param column - The column name containing strings to be truncated.
   * @param length - The maximum number of characters to keep.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  truncate(column: string, length: number): this {
    truncate(this, column, length);
    return this;
  }

  /**
   * Pads the strings in the specified columns to a target length.
   *
   * The columns must contain string (VARCHAR) values. An error is thrown if any
   * column is of a different type. `null` values remain `null`. If any string
   * already exceeds the target length, an error is thrown (no silent truncation).
   *
   * @example
   * ```ts
   * // Left-pad 'id' column to 3 characters with zeros (default)
   * await table.pad("id", 3).log();
   * // Result: '1' -> '001', '23' -> '023', null -> null
   * ```
   *
   * @example
   * ```ts
   * // Right-pad 'code' column to 5 characters with spaces
   * await table.pad("code", 5, { side: "right", character: " " }).log();
   * // Result: '123' -> '123  ', '45' -> '45   ', null -> null
   * ```
   *
   * @example
   * ```ts
   * // Left-pad multiple columns to 5 characters with dashes
   * await table.pad(["id", "code"], 5, { side: "left", character: "-" }).log();
   * // Result: '1' -> '----1', '23' -> '---23'
   * ```
   * @param columns - The column name(s) containing strings to be padded.
   * @param length - The target length of the padded strings.
   * @param options - An optional object with configuration options:
   * @param options.side - Which side to pad. `'left'` (default) or `'right'`.
   * @param options.character - The character to use for padding. Defaults to `'0'`.
   * @returns The table, so methods can be chained.
   * @throws {Error} If any column is not of string (VARCHAR) type.
   * @throws {Error} If any string value exceeds the target length.
   * @category Updating Data
   */
  pad(
    columns: string | string[],
    length: number,
    options: { side?: "left" | "right"; character?: string } = {},
  ): this {
    pad(this, columns, length, options);
    return this;
  }

  /**
   * Splits strings in a specified column by a separator and extracts a substring at a given index, storing the result in a new column.
   * If the index is out of bounds, an empty string will be returned for that row.
   *
   * @example
   * ```ts
   * // Split 'address' by comma and extract the second part (index 1) into a new 'city' column
   * // e.g., "123 Main St, Anytown, USA" -> "Anytown"
   * await table.splitExtract("address", ",", 1, "city").log();
   * ```
   *
   * @example
   * ```ts
   * // Keep just the part before the first dot in 'filename'.
   * // e.g., "document.pdf" -> "document"
   * await table
   *   .splitExtract("filename", ".", 0, "stem")
   *   .removeColumns("filename")
   *   .renameColumns({ stem: "filename" })
   *   .log();
   * ```
   * @param column - The name of the column containing the strings to be split.
   * @param separator - The substring to use as a delimiter for splitting the strings.
   * @param index - The zero-based index of the substring to extract after splitting. For example, `0` for the first part, `1` for the second, etc.
   * @param newColumn - An unused name for the extracted substrings.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  splitExtract(column: string, separator: string, index: number, newColumn: string): this {
    splitExtract(this, column, separator, index, newColumn);
    return this;
  }

  /**
   * Splits strings in a specified column by a separator and spreads the resulting parts into multiple new columns.
   *
   * Each part of the split string will be stored in a separate column. The number of columns created is determined by the length of the `newColumns` array.
   * If a row has fewer parts than the number of new columns, a warning will be logged and the extra columns will contain empty strings (unless `strict` is set to `false`).
   * If a row has more parts than the number of new columns, an error will be thrown unless `strict` is set to `false`.
   *
   * @example
   * ```ts
   * // Split 'fullName' by comma and spread into 'lastName' and 'firstName'
   * // e.g., "Shiab, Nael" -> lastName: "Shiab", firstName: "Nael"
   * await table.splitSpread("fullName", ",", ["lastName", "firstName"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Split 'address' by comma and spread into three columns
   * // e.g., "123 Main St, Anytown, USA" -> street: "123 Main St", city: "Anytown", country: "USA"
   * await table.splitSpread("address", ",", ["street", "city", "country"]).log();
   * ```
   *
   * @example
   * ```ts
   * // Skip part count checks for performance
   * await table.splitSpread("data", "|", ["col1", "col2"], { strict: false }).log();
   * ```
   * @param column - The name of the column containing the strings to be split.
   * @param separator - The substring to use as a delimiter for splitting the strings.
   * @param newColumns - Distinct, unused column names for the extracted parts.
   * @param options - Optional configuration.
   * @param options.strict - If `false`, skips the part count checks. Column names are always checked. Defaults to `true`.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  splitSpread(
    column: string,
    separator: string,
    newColumns: string[],
    options: {
      strict?: boolean;
    } = {},
  ): this {
    splitSpread(this, column, separator, newColumns, options);
    return this;
  }

  /**
   * Extracts a specific number of characters from the beginning (left side) of string values in the specified column.
   *
   * @example
   * ```ts
   * // Replace strings in 'productCode' with their first two characters
   * // e.g., "ABC-123" becomes "AB"
   * await table.firstChars("productCode", 2).log();
   * ```
   * @param column - The name of the column containing the strings to be modified.
   * @param count - The number of characters to extract from the left side of each string.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  firstChars(column: string, count: number): this {
    firstChars(this, column, count);
    return this;
  }

  /**
   * Extracts a specific number of characters from the end (right side) of string values in the specified column.
   *
   * @example
   * ```ts
   * // Replace strings in 'productCode' with their last two characters
   * // e.g., "ABC-123" becomes "23"
   * await table.lastChars("productCode", 2).log();
   * ```
   * @param column - The name of the column containing the strings to be modified.
   * @param count - The number of characters to extract from the right side of each string.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  lastChars(column: string, count: number): this {
    lastChars(this, column, count);
    return this;
  }

  /**
   * Replaces `NULL` values in the specified columns with a given value.
   * Use `["all"]` to target a column literally named `all`.
   *
   * @example
   * ```ts
   * // Replace NULL values in 'column1' with 0
   * await table.replaceNulls("column1", 0).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace NULL values in 'columnA' and 'columnB' with the string "N/A"
   * await table.replaceNulls(["columnA", "columnB"], "N/A").log();
   * ```
   *
   * @example
   * ```ts
   * // Replace NULL values in 'dateColumn' with a specific date
   * await table.replaceNulls("dateColumn", new Date("2023-01-01")).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace NULL values in all columns with 0
   * await table.replaceNulls("all", 0).log();
   * ```
   * @param columns - The column name, an array of column names, or `"all"` to apply the replacement to every column in the table.
   * @param value - The value to replace `NULL` occurrences with.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  replaceNulls(columns: string | string[], value: unknown): this {
    replaceNulls(this, columns, value);
    return this;
  }

  /**
   * Concatenates values from specified columns into a new column.
   *
   * @example
   * ```ts
   * // Concatenate 'firstName' and 'lastName' into a new 'fullName' column
   * await table.concatenate(["firstName", "lastName"], "fullName").log();
   * ```
   *
   * @example
   * ```ts
   * // Concatenate 'city' and 'country' into 'location', separated by a comma and space
   * await table.concatenate(["city", "country"], "location", { separator: ", " }).log();
   * ```
   * @param columns - An array of column names whose values will be concatenated.
   * @param newColumn - The name of the new column to store the concatenated values.
   * @param options - An optional object with configuration options:
   * @param options.separator - The string used to separate concatenated values. Defaults to an empty string (`""`).
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  concatenate(
    columns: string[],
    newColumn: string,
    options: {
      separator?: string;
    } = {},
  ): this {
    concatenate(this, columns, newColumn, options);
    return this;
  }

  /**
   * Concatenates values from multiple columns into a new column with labeled rows.
   *
   * This method creates a new column where each value is a concatenation of the specified columns,
   * with each column value prefixed by its column name and a colon, followed by a newline.
   * Column entries are separated by double newlines ("\n\n").
   *
   * All values must be string, otherwise an error will be thrown. Use the `convert()` method first to convert non-string columns to string.
   *
   * If a column value is `NULL`, it will be replaced by `'Unknown'` in the concatenated result.
   *
   * @example
   * ```ts
   * // Concatenate multiple string columns into a labeled text field
   * await table.rowToText(
   *   ["summary", "findings", "context", "date", "quote"],
   *   "fullText"
   * ).log();
   * // Result in "fullText" will look like:
   * // summary:
   * // [value]
   * //
   * // findings:
   * // [value]
   * //
   * // context:
   * // [value]
   * //
   * // date:
   * // [value]
   * //
   * // quote:
   * // [value]
   * ```
   *
   * @example
   * ```ts
   * // Convert numeric columns to strings first, then concatenate
   * // NULL values will appear as 'Unknown'
   * await table
   *   .convert({ age: "string", salary: "string" })
   *   .rowToText(["name", "age", "salary"], "profile").log();
   * ```
   * @param columns - An array of column names whose values will be concatenated with labels.
   * @param newColumn - The name of the new column to create with the concatenated values.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  rowToText(columns: string[], newColumn: string): this {
    rowToText(this, columns, newColumn);
    return this;
  }

  /**
   * Combines numeric scalar columns into a fixed-size vector. The input
   * column order determines the vector dimension order, and null values remain
   * null vector elements.
   *
   * When all input columns have the same numeric type, that type is preserved.
   * Mixed numeric types require an explicit `type` option. Casting exact
   * decimals or large integers to FLOAT or DOUBLE can lose precision.
   *
   * @example
   * ```ts
   * await table
   *   .rowToVector(["height", "weight"], "measurements")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * await table
   *   .rowToVector(["count", "score"], "features", { type: "double" })
   *   .log();
   * ```
   * @param columns - Numeric scalar columns to combine, in vector dimension order.
   * @param newColumn - The name of the vector column to create.
   * @param options - Optional vector element type settings.
   * @param options.type - Cast every element to `"float"` or `"double"`. Required when the input column types differ.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  rowToVector(
    columns: string[],
    newColumn: string,
    options: {
      type?: "float" | "double";
    } = {},
  ): this {
    rowToVector(this, columns, newColumn, options);
    return this;
  }

  /**
   * Normalizes a numeric vector column. By default, each dimension is scaled
   * independently to `[0, 1]` across rows: all first elements together, all
   * second elements together, and so on. With `normalization: "rowL2"`, each
   * row is scaled to Euclidean unit length while preserving its direction;
   * zero vectors remain zero.
   *
   * The input may be a numeric LIST or fixed-size ARRAY. The output is a
   * fixed-size DOUBLE ARRAY. Converting large integers and exact decimals to
   * DOUBLE can lose precision. With `"dimensionMinMax"`, a dimension whose
   * converted values are all equal cannot be normalized.
   *
   * @example
   * ```ts
   * // Scale each dimension across rows to [0, 1] in a new column.
   * await table
   *   .normalizeVector("features", "scaledFeatures")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Store unit vectors in a new column. Zero vectors stay zero.
   * await table
   *   .normalizeVector("features", "unit", { normalization: "rowL2" })
   *   .log();
   * ```
   * @param column - The numeric vector column to normalize.
   * @param newColumn - An unused name for the normalized DOUBLE vector.
   * @param options - Normalization settings.
   * @param options.normalization - `"dimensionMinMax"` scales each dimension
   * across rows; `"rowL2"` scales each row to unit length. Defaults to
   * `"dimensionMinMax"`.
   * @returns The table, so methods can be chained.
   * @category Vector Operations
   */
  normalizeVector(
    column: string,
    newColumn: string,
    options: { normalization?: "dimensionMinMax" | "rowL2" } = {},
  ): this {
    normalizeVector(this, column, newColumn, options);
    return this;
  }

  /**
   * Measures numeric profile similarity using each row's Mahalanobis distance
   * from a supplied reference point and stores it in a new DOUBLE column.
   * Smaller distances indicate more similar profiles. Optionally adds a
   * dataset-relative similarity score, where larger values mean more similar.
   * Sample covariance (`n - 1`) is estimated from the dataset, independently
   * of the reference point.
   *
   * Accounts for differences in feature scales and correlations between features,
   * making it useful for comparing profiles with measurements in different units.
   *
   * Pass one numeric LIST or ARRAY column, or an array of numeric scalar columns.
   * Reference arrays follow the same dimension order. For scalar columns, a
   * reference object supplies its own finite numeric values by column name; extra
   * fields are ignored. Reference values are captured when this method is called.
   * Inputs are converted privately to DOUBLE, which can lose precision for large
   * integers and exact
   * decimals; source columns and types remain unchanged.
   *
   * Requires more rows than dimensions and finite, non-null, consistent features
   * with invertible, numerically stable covariance. Invalid inputs leave the
   * source unchanged.
   *
   * @example
   * ```ts
   * // Measure distance from a reference height and weight.
   * await table
   *   .similarityMahalanobis(["height", "weight"], [175, 70], "distance")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Compare feature vectors and add a dataset-relative similarity score.
   * await table
   *   .similarityMahalanobis("features", [175, 70], "distance", {
   *     similarityColumn: "similarity",
   *   })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Compare profiles directly with a row and use the default score column.
   * const reference = await table.getRow("name === 'Alex'");
   * await table
   *   .similarityMahalanobis(["height", "weight"], reference, "distance", {
   *     similarityColumn: true,
   *   })
   *   .log();
   * ```
   * @param columns - A numeric vector column, or numeric scalar columns in feature order.
   * @param referencePoint - An array of finite numbers in feature order, or an object with an own finite numeric value for each scalar feature column; may be outside the dataset.
   * @param newColumn - The name of the new DOUBLE distance column.
   * @param options - Optional output settings.
   * @param options.similarityColumn - A custom name, or true for a new DOUBLE column named "similarity"; false or omitted adds no score. The dataset-relative
   * score is `1 - distance / maxDistance`. Exact matches score 1 and the farthest
   * rows score 0; if all distances are zero, every score is 1.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  similarityMahalanobis(
    columns: string | string[],
    referencePoint: number[] | { [key: string]: unknown },
    newColumn: string,
    options: { similarityColumn?: string | boolean } = {},
  ): this {
    similarityMahalanobis(this, columns, referencePoint, newColumn, options);
    return this;
  }

  /**
   * Expands delimited text, DuckDB lists and fixed-size arrays, and JSON arrays
   * and objects into rows.
   *
   * Set `options.separator` to split a string column. Each trimmed substring
   * replaces the original string in its own row.
   * For lists and arrays, each element replaces the original value in its own row.
   * For JSON objects, each top-level property produces a row with a string key and a
   * JSON value. The key and value columns replace the original object column.
   * Key, value and index names must be distinct from each other and all input
   * columns, including the column being expanded.
   * Other columns are copied onto each output row. An empty or null list, array,
   * or object produces zero rows by default.
   *
   * With `loadArray()`, declare `JSON` for variable-length arrays or
   * `FLOAT[n]` for fixed-size float arrays.
   *
   * A JSON column must contain arrays or objects of a single shape. The first non-null
   * value determines the shape by default, and an empty or all-null column uses the
   * array shape. A key or value column name selects the object shape. An index column
   * name selects the array shape. Use `sort()` to order object rows by their keys.
   *
   * To expand multiple levels, chain `unnest()` calls. Use
   * {@link addColumn | addColumn()} to put a nested array or object into its
   * own column when you need to expand it next.
   *
   * @example
   * ```ts
   * // Split text on commas and trim the pieces. Both rows keep id 1.
   * // The tags values are "red" and "blue".
   * await table
   *   .loadArray([{ id: 1, tags: "red, blue" }])
   *   .unnest("tags", { separator: "," })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Expand JSON arrays of different lengths. Team A gets two rows, and team B gets one.
   * await table
   *   .loadArray(
   *     [
   *       { team: "A", scores: [12, 18] },
   *       { team: "B", scores: [15] },
   *     ],
   *     { columnTypes: { scores: "JSON" } },
   *   )
   *   .unnest("scores")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Expand a fixed-size array. Station A gets a row for each reading.
   * await table
   *   .loadArray([{ station: "A", readings: [18.5, 20.5] }], {
   *     columnTypes: { readings: "FLOAT[2]" },
   *   })
   *   .unnest("readings")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Expand a JSON array and number its elements starting at 1.
   * // Order 1 gets two rows. Orders 2 and 3 each get a row with null items and itemNumber.
   * await table
   *   .loadArray(
   *     [
   *       { orderId: 1, items: [{ name: "tea" }, { name: "coffee" }] },
   *       { orderId: 2, items: [] },
   *       { orderId: 3, items: null },
   *     ],
   *     { columnTypes: { items: "JSON" } },
   *   )
   *   .unnest("items", { indexColumn: "itemNumber", keepEmpty: true })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Expand a JSON object. The key and value columns replace inventory.
   * // The rows have key "coffee" with value 3 and key "tea" with value 7.
   * await table
   *   .loadArray([{ store: "East", inventory: { tea: 7, coffee: 3 } }], {
   *     columnTypes: { inventory: "JSON" },
   *   })
   *   .unnest("inventory")
   *   .sort({ key: "asc" })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Name the key and value columns product and stock.
   * // Store West stays in the result with null product and stock.
   * await table
   *   .loadArray(
   *     [
   *       { store: "East", inventory: { tea: 7 } },
   *       { store: "West", inventory: {} },
   *     ],
   *     { columnTypes: { inventory: "JSON" } },
   *   )
   *   .unnest("inventory", { keyColumn: "product", valueColumn: "stock", keepEmpty: true })
   *   .sort({ store: "asc" })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Chain unnest() calls to expand deeply nested JSON.
   * // First make one row per store, then one row per product in that store.
   * const inventory = {
   *   East: { tea: 7, coffee: 3 },
   *   West: { tea: 2 },
   * };
   *
   * await table
   *   .loadArray([{ inventory }], {
   *     columnTypes: { inventory: "JSON" },
   *   })
   *   .unnest("inventory", { keyColumn: "store", valueColumn: "products" })
   *   .unnest("products", { keyColumn: "product", valueColumn: "stock" })
   *   .sort({ store: "asc", product: "asc" })
   *   .log();
   * ```
   * @param column - The name of the column to expand.
   * @param options - Settings for expanding the column. Defaults to `{}`.
   * @param options.separator - The delimiter for splitting a string column. Use this option by itself.
   * @param options.keyColumn - The output column for JSON object keys. Defaults to `"key"`.
   * @param options.valueColumn - The output column for JSON object values. Defaults to `"value"`.
   * @param options.indexColumn - An optional output column for the one-based position within each list or array.
   * @param options.keepEmpty - Emit one row with null outputs for each empty or null list, array, or object. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @throws If options conflict, the column is missing or incompatible with the options, the JSON shapes differ, or output names collide.
   * @category Updating Data
   */
  unnest(
    column: string,
    options: {
      separator?: string;
      keyColumn?: string;
      valueColumn?: string;
      indexColumn?: string;
      keepEmpty?: boolean;
    } = {},
  ): this {
    unnest(this, column, options);
    return this;
  }

  /**
   * Repeats rows based on the values in a column.
   *
   * If a row has a value of 3 in the specified column, it will be repeated 3 times. If the value is 0 or negative, the row will be removed.
   *
   * @example
   * ```ts
   * // Before: [{ id: 1, count: 2, category: "A" }, { id: 2, count: 3, category: "B" }]
   * await table.repeatRows("count").log();
   * // After:  [{ id: 1, count: 2, category: "A" }, { id: 1, count: 2, category: "A" },
   * //          { id: 2, count: 3, category: "B" }, { id: 2, count: 3, category: "B" }, { id: 2, count: 3, category: "B" }]
   * ```
   *
   * @example
   * ```ts
   * // With an index column
   * await table.repeatRows("count", { index: "copyId" }).log();
   * // After:  [{ id: 1, count: 2, category: "A", copyId: 0 }, { id: 1, count: 2, category: "A", copyId: 1 },
   * //          { id: 2, count: 3, category: "B", copyId: 0 }, { id: 2, count: 3, category: "B", copyId: 1 }, { id: 2, count: 3, category: "B", copyId: 2 }]
   * ```
   * @param column - The name of the column containing the number of times each row should be repeated.
   * @param options - An optional object with configuration options:
   * @param options.index - The name of a new column to store the index of the repeated row (starting at 0).
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  repeatRows(column: string, options: { index?: string } = {}): this {
    repeatRows(this, column, options);
    return this;
  }

  /**
   * Collects a column's values into one DuckDB list per group.
   *
   * Each output row contains the grouping columns and a list in the original
   * value column. The list keeps the input order, duplicate values, and nulls.
   * Use {@link unnest | unnest()} to expand the list into rows again.
   *
   * @example
   * ```ts
   * // Team A gets scores [12, 18]. Team B gets [15].
   * await table
   *   .loadArray([
   *     { team: "A", score: 12 },
   *     { team: "B", score: 15 },
   *     { team: "A", score: 18 },
   *   ])
   *   .nest("score", "team")
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Collect tags for each country and city.
   * await table
   *   .loadArray([
   *     { country: "Canada", city: "Montréal", tag: "red" },
   *     { country: "Canada", city: "Montréal", tag: "blue" },
   *   ])
   *   .nest("tag", ["country", "city"])
   *   .log();
   * ```
   * @param column - The column containing the values to collect into lists.
   * @param by - One or more grouping column names, distinct from the value column.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  nest(column: string, by: string | string[]): this {
    nest(this, column, by, arguments.length);
    return this;
  }

  /**
   * Rounds numeric values in specified columns.
   *
   * Floating-point rounding uses the stored binary value.
   *
   * @example
   * ```ts
   * // Round 'column1' values to the nearest integer
   * await table.round("column1").log();
   * ```
   *
   * @example
   * ```ts
   * // Round 'column1' values to 2 decimal places
   * await table.round("column1", { decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Round 'column1' values down to the nearest integer (floor)
   * await table.round("column1", { method: "floor" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Round 'columnA' and 'columnB' values to 1 decimal place using ceiling method
   * await table.round(["columnA", "columnB"], { decimals: 1, method: "ceiling" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Round 'column1' values to 2 decimal places using the shorthand
   * await table.round("column1", 2).log();
   * ```
   * @param columns - The column name or an array of column names containing numeric values to be rounded.
   * @param options - An optional integer specifying the number of decimal places, or an object with configuration options:
   * @param options.decimals - The number of decimal places for the `"round"` method. Defaults to `0` (rounds to the nearest integer).
   * @param options.method - The rounding method to use. `"round"` rounds to the requested number of decimal places, with exact halfway values rounded away from zero. `"ceiling"` rounds up to an integer and `"floor"` rounds down to an integer. Defaults to `"round"`.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  round(
    columns: string | string[],
    options:
      | number
      | {
          decimals?: number;
          method?: "round" | "ceiling" | "floor";
        } = {},
  ): this {
    round(this, columns, options);
    return this;
  }

  /**
   * Adds independently generated uniform random noise to numeric values in one or more columns.
   * Each changed value receives an offset between `-max` and `max`. Selected integer and decimal columns become `DOUBLE` columns so fractional noise is retained. This method adds random jitter; it does not provide anonymization or differential privacy guarantees.
   *
   * @example
   * ```ts
   * // Add an offset between -0.01 and 0.01 to every value
   * await table.addNoise("measurement", 0.01).log();
   * ```
   *
   * @example
   * ```ts
   * // Add noise independently to duplicated x values and duplicated y values
   * await table.addNoise(["x", "y"], 0.1, {
   *   onlyDuplicates: true,
   * }).log();
   * ```
   * @param columns - The numeric column name or array of numeric column names to which noise will be added. When multiple columns are provided, each value receives an independent random offset.
   * @param max - The maximum absolute offset, expressed in each column's units. Must be a finite number greater than or equal to `0`.
   * @param options - An optional object with configuration options:
   * @param options.onlyDuplicates - If `true`, adds noise only to values that occur more than once in their column. Each selected column is evaluated independently, and every occurrence of a duplicated value is changed. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  addNoise(
    columns: string | string[],
    max: number,
    options: { onlyDuplicates?: boolean } = {},
  ): this {
    addNoise(this, columns, max, options);
    return this;
  }

  /**
   * Updates values in a specified column using a SQL expression.
   * With the default `SimpleDB.expressionSyntax: "js"`, expressions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Update 'column1' with the left 5 characters of 'column2'
   * await table.updateColumn("column1", `LEFT(column2, 5)`).log();
   * ```
   *
   * @example
   * ```ts
   * // Double the values in 'price' column
   * await table.updateColumn("price", `price * 2`).log();
   * ```
   *
   * @example
   * ```ts
   * // Set 'status' to 'active' where 'isActive' is true
   * await table.updateColumn("status", `CASE WHEN isActive THEN 'active' ELSE 'inactive' END`).log();
   * ```
   *
   * @example
   * ```ts
   * // Update an existing column with a value from a JSON object using dot notation.
   * await table.loadArray([{ count: 0, details: { count: 3 } }], {
   *   columnTypes: { details: "JSON" },
   * })
   *   .updateColumn("count", "details.count")
   *   .log();
   * ```
   * @param column - The name of the column to be updated.
   * @param definition - The SQL expression used to set the new values in the column (e.g., `"column1 * 2"`, `"UPPER(column_name)"`).
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  updateColumn(column: string, definition: string): this {
    updateColumn(this, column, definition);
    return this;
  }

  /**
   * Assigns ranks to rows in a new column based on the values of a specified column.
   *
   * @example
   * ```ts
   * // Compute ranks in a new 'rank' column based on 'score' values (ascending)
   * await table.ranks("score", "rank").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute ranks in a new 'descRank' column based on 'score' values (descending)
   * await table.ranks("score", "descRank", { order: "desc" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute ranks by 'department', based on 'salary' values, without gaps
   * await table.ranks("salary", "salaryRank", { by: "department", dense: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute ranks by both 'department' and 'city'
   * await table.ranks("sales", "salesRank", { by: ["department", "city"] }).log();
   * ```
   * @param column - The column containing the values to be used for ranking.
   * @param newColumn - The name of the new column where the ranks will be stored.
   * @param options - An optional object with configuration options:
   * @param options.order - The order of values for ranking: `"asc"` for ascending (default) or `"desc"` for descending.
   * @param options.by - The column name or an array of column names to rank by. Ranks are assigned independently within each group.
   * @param options.dense - A boolean indicating whether to use dense ranking (no gaps). If `true`, ranks will be consecutive integers (e.g., 1, 2, 2, 3). If `false` (default), ranks might have gaps (e.g., 1, 2, 2, 4).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  ranks(
    column: string,
    newColumn: string,
    options: {
      order?: "asc" | "desc";
      by?: string | string[];
      dense?: boolean;
    } = {},
  ): this {
    ranks(this, column, newColumn, options);
    return this;
  }

  /**
   * Assigns quantiles to rows in a new column based on specified column values.
   *
   * @example
   * ```ts
   * // Assigns a quantile from 1 to 10 for each row in a new 'quantiles' column, based on 'column1' values.
   * await table.quantiles("column1", 10, "quantiles").log();
   * ```
   *
   * @example
   * ```ts
   * // Assign quantiles by 'column2', based on 'column1' values.
   * await table.quantiles("column1", 10, "quantiles", { by: "column2" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Assigns quartiles (4 quantiles) to 'sales' data, storing results in 'salesQuartile'
   * await table.quantiles("sales", 4, "salesQuartile").log();
   * ```
   * @param column - The column containing values from which quantiles will be assigned.
   * @param count - The number of quantiles to divide the data into (e.g., `4` for quartiles, `10` for deciles).
   * @param newColumn - The name of the new column where the assigned quantiles will be stored.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Quantiles are assigned independently within each group.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  quantiles(
    column: string,
    count: number,
    newColumn: string,
    options: {
      by?: string | string[];
    } = {},
  ): this {
    quantiles(this, column, count, newColumn, options);
    return this;
  }

  /**
   * Adds numeric start and end columns for bins of the specified interval size.
   * Each bin includes its start and excludes its end: `start <= value < end`.
   * A value exactly on an end boundary belongs to the next bin. Null source
   * values produce null in both output columns.
   *
   * @example
   * ```ts
   * // If the minimum is 5, bins have boundaries 5 and 15, 15 and 25, etc.
   * await table.bins("column1", 10, "binStart", "binEnd").log();
   * ```
   *
   * @example
   * ```ts
   * // Bins start at 0: a value of 10 has binStart 10 and binEnd 20.
   * await table
   *   .bins("column1", 10, "binStart", "binEnd", { startValue: 0 })
   *   .log();
   * ```
   * @param column - The numeric column containing values from which bins will be computed.
   * @param interval - The finite, positive interval size for binning the values.
   * @param startColumn - The required name of the new numeric column containing inclusive bin starts.
   * @param endColumn - The required name of the new numeric column containing exclusive bin ends. Must differ from startColumn.
   * @param options - An optional object with configuration options:
   * @param options.startValue - The finite starting value for binning, no greater than the minimum source value. Defaults to the minimum value in the specified column.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  bins(
    column: string,
    interval: number,
    startColumn: string,
    endColumn: string,
    options: {
      startValue?: number;
    } = {},
  ): this {
    bins(this, column, interval, startColumn, endColumn, options);
    return this;
  }

  /**
   * Computes proportions horizontally across specified columns for each row.
   *
   * For example, given a table showing counts of men, women, and non-binary individuals per year:
   *
   * | Year | Men | Women | NonBinary |
   * | :--- | :-- | :---- | :-------- |
   * | 2021 | 564 | 685   | 145       |
   * | 2022 | 354 | 278   | 56        |
   * | 2023 | 856 | 321   | 221       |
   *
   * This method computes the proportion of men, women, and non-binary individuals on each row, adding new columns for these proportions.
   *
   * @example
   * ```ts
   * // Compute horizontal proportions for 'Men', 'Women', and 'NonBinary' columns, rounded to 2 decimal places
   * await table.rowProportions(["Men", "Women", "NonBinary"], { decimals: 2 }).log();
   * ```
   *
   * The table will then look like this:
   *
   * | Year | Men | Women | NonBinary | MenPerc | WomenPerc | NonBinaryPerc |
   * | :--- | :-- | :---- | :-------- | :------ | :-------- | :------------ |
   * | 2021 | 564 | 685   | 145       | 0.4     | 0.49      | 0.10          |
   * | 2022 | 354 | 278   | 56        | 0.51    | 0.4       | 0.08          |
   * | 2023 | 856 | 321   | 221       | 0.61    | 0.23      | 0.16          |
   *
   * By default, the new columns will be named with a suffix of `"Perc"`. You can customize this suffix using the `suffix` option.
   *
   * @example
   * ```ts
   * // Compute horizontal proportions with a custom suffix "Prop"
   * await table.rowProportions(["Men", "Women", "NonBinary"], { suffix: "Prop", decimals: 2 }).log();
   * ```
   *
   * The table will then look like this:
   *
   * | Year | Men | Women | NonBinary | MenProp | WomenProp | NonBinaryProp |
   * | :--- | :-- | :---- | :-------- | :------ | :-------- | :------------ |
   * | 2021 | 564 | 685   | 145       | 0.4     | 0.49      | 0.10          |
   * | 2022 | 354 | 278   | 56        | 0.51    | 0.4       | 0.08          |
   * | 2023 | 856 | 321   | 221       | 0.61    | 0.23      | 0.16          |
   *
   * @example
   * ```ts
   * // Compute percentages that sum to 100 on each row before rounding
   * await table.rowProportions(["Men", "Women", "NonBinary"], { base: 100, decimals: 1 }).log();
   * ```
   *
   * @param columns - An array of column names for which proportions will be computed on each row.
   * @param options - An optional object with configuration options:
   * @param options.suffix - A string suffix to append to the names of the new columns storing the computed proportions. Defaults to `"Perc"`.
   * @param options.base - A finite positive value that the proportions in each row sum to before rounding. Defaults to `1`.
   * @param options.decimals - The number of decimal places to round the computed proportions. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  rowProportions(
    columns: string[],
    options: {
      suffix?: string;
      base?: number;
      decimals?: number;
    } = {},
  ): this {
    rowProportions(this, columns, options);
    return this;
  }

  /**
   * Selects a ranked numeric value within each row and adds its source column
   * name, its value, or both as new columns.
   *
   * Values are ranked from highest to lowest by default. Null values are
   * ignored. By default, a tie at the requested rank throws an error. Set
   * `options.ties` to `"first"` to select the first tied column in the supplied
   * order, or to `"all"` to produce one row for each tied column. The `"all"`
   * option can therefore increase the table's row count. If null values leave
   * a row without the requested rank, the new columns contain null.
   *
   * @example
   * ```ts
   * // Add the name and value of the highest-scoring party on each row.
   * await table.rowRanks(["CAQ", "PLQ", "PQ"], {
   *   nameColumn: "winner",
   *   valueColumn: "winningVotes",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Add only the second-lowest value on each row.
   * await table.rowRanks(["CAQ", "PLQ", "PQ"], {
   *   valueColumn: "secondLowestVotes",
   *   rank: 2,
   *   order: "asc",
   * }).log();
   * ```
   * @param columns - The numeric columns to rank within each row.
   * @param options - The output columns and ranking configuration. At least one of `nameColumn` or `valueColumn` is required.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  rowRanks(
    columns: string[],
    options: (
      | {
          /**
           * The name of a new column containing the selected source column's name.
           *
           * @example
           * ```ts
           * { nameColumn: "winner" }
           * ```
           */
          nameColumn: string;
          /**
           * The name of a new column containing the selected source column's value.
           *
           * @example
           * ```ts
           * { valueColumn: "winningVotes" }
           * ```
           */
          valueColumn?: string;
        }
      | {
          /**
           * The name of a new column containing the selected source column's name.
           *
           * @example
           * ```ts
           * { nameColumn: "winner" }
           * ```
           */
          nameColumn?: string;
          /**
           * The name of a new column containing the selected source column's value.
           *
           * @example
           * ```ts
           * { valueColumn: "winningVotes" }
           * ```
           */
          valueColumn: string;
        }
    ) & {
      /**
       * The one-based rank to select. Must not exceed the number of supplied
       * columns. Defaults to `1`.
       *
       * @example
       * ```ts
       * { rank: 2 }
       * ```
       */
      rank?: number;
      /**
       * The ranking order: `"desc"` ranks the highest value first and `"asc"`
       * ranks the lowest value first. Defaults to `"desc"`.
       *
       * @example
       * ```ts
       * { order: "asc" }
       * ```
       */
      order?: "asc" | "desc";
      /**
       * How to handle a tie at the requested rank: `"strict"` throws, `"first"`
       * selects the first supplied column, and `"all"` produces one row per
       * tied column. Defaults to `"strict"`.
       *
       * @example
       * ```ts
       * { ties: "all" }
       * ```
       */
      ties?: "strict" | "first" | "all";
    },
  ): this {
    rowRanks(this, columns, options);
    return this;
  }

  /**
   * Computes proportions vertically over a column's values, relative to the sum of all values in that column or group.
   *
   * @example
   * ```ts
   * // Add a new column 'perc' with each 'column1' value divided by the sum of all 'column1' values
   * await table.columnProportions("column1", "perc").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute proportions for 'column1' by 'column2', rounded to two decimal places
   * await table.columnProportions("column1", "perc", { by: "column2", decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute percentages that sum to 100 before rounding
   * await table.columnProportions("sales", "sales_percentage", { base: 100, decimals: 1 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute proportions for 'sales' by 'region' and 'product_type'
   * await table.columnProportions("sales", "sales_proportion", { by: ["region", "product_type"] }).log();
   * ```
   * @param column - The column containing values for which proportions will be computed. The proportions are calculated based on the sum of values in the specified column.
   * @param newColumn - The name of the new column where the proportions will be stored.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Proportions are calculated independently within each group.
   * @param options.base - A finite positive value that the proportions in the column or each group sum to before rounding. Defaults to `1`.
   * @param options.decimals - The number of decimal places to round the computed proportions. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  columnProportions(
    column: string,
    newColumn: string,
    options: {
      by?: string | string[];
      base?: number;
      decimals?: number;
    } = {},
  ): this {
    columnProportions(this, column, newColumn, options);
    return this;
  }

  /**
   * Adds a column with the relative change from a reference value for each row.
   * The result is `(value - reference) / reference * base`, calculated in double
   * precision. A null input value, a null reference, or a zero reference gives
   * a null result.
   *
   * A reference can be another numeric column on the same row or a statistic
   * computed from `column` over the whole table or within groups. The statistic
   * ignores null values.
   *
   * @example
   * ```ts
   * // Each row contains an employee's salary for this year and last year.
   * // Calculate the year-over-year percent change in salary for each employee.
   * await table.percentChange(
   *   "salary",
   *   "previousYearSalary",
   *   "salaryPercentChange",
   *   { base: 100 },
   * ).log();
   * ```
   *
   * @example
   * ```ts
   * // Show the percent change from each department's mean salary, rounded to one decimal.
   * await table.percentChange(
   *   "salary",
   *   { stat: "mean", by: "department" },
   *   "changeFromDepartmentMean",
   *   { base: 100, decimals: 1 },
   * ).log();
   * ```
   *
   * @example
   * ```ts
   * // Compare each salary with the median for its department and country.
   * // A result of 0.25 means the salary is 25% above that median.
   * await table.percentChange(
   *   "salary",
   *   { stat: "median", by: ["department", "country"] },
   *   "changeFromDepartmentCountryMedian",
   * ).log();
   * ```
   *
   * @param column - The numeric column containing the values to compare.
   * @param reference - A numeric column name or an object describing the reference statistic.
   * @param reference.stat - The statistic to compute from `column`, one of `"mean"`, `"median"`, `"min"`, or `"max"`.
   * @param reference.by - A column name or array of column names to group by. Defaults to the whole table.
   * @param newColumn - The name of the new column where the results will be stored.
   * @param options - Optional settings for scaling and rounding the results.
   * @param options.base - A finite positive multiplier. Defaults to `1` for fractional change. Use `100` for percent units.
   * @param options.decimals - A nonnegative integer giving the number of decimal places to round to after scaling. Defaults to no rounding.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  percentChange(
    column: string,
    reference:
      | string
      | {
          stat: "mean" | "median" | "min" | "max";
          by?: string | string[];
        },
    newColumn: string,
    options: {
      base?: number;
      decimals?: number;
    } = {},
  ): this {
    percentChange(this, column, reference, newColumn, options);
    return this;
  }

  /**
   * Creates a summary table from selected columns, optionally grouped by other columns.
   * This method allows you to aggregate data, calculate statistics (e.g., count,
   * mean, sum), and group results by categorical columns.
   *
   * Use `columns: "all"` to summarize every column except the columns in `by`.
   *
   * Statistic names must be unique and distinct from the grouping columns
   * and the `column` label added when summarizing multiple columns. Use an
   * object in `stats` to choose different names.
   * With `keepRows: true`, every original row is retained and the statistics
   * are added as new columns, so their names must be absent from the input.
   *
   * @example
   * ```ts
   * // Summarize all columns with all available statistics, overwriting the current table
   * await table.summarize({ columns: "all" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize all columns and store the results in a new table with a generated name
   * const summaryTable = await table.summarize({ columns: "all", outputTable: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize all columns and store the results in a new table named 'mySummary'
   * const mySummaryTable = await table.summarize({ columns: "all", outputTable: "mySummary" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize a single column ('sales') with all available statistics
   * await table.summarize({ columns: "sales" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize multiple columns ('sales' and 'profit') with all available statistics
   * await table.summarize({ columns: ["sales", "profit"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'sales' by 'region' (single category)
   * await table.summarize({ columns: "sales", by: "region" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'sales' by 'region' and 'product_type'
   * await table.summarize({ columns: "sales", by: ["region", "product_type"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'sales' by 'region' with a specific statistic (mean)
   * await table.summarize({ columns: "sales", by: "region", stats: "mean" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'sales' by 'region' with specific statistics (mean and sum)
   * await table.summarize({ columns: "sales", by: "region", stats: ["mean", "sum"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'sales' by 'region' with custom named statistics
   * await table.summarize({ columns: "sales", by: "region", stats: { averageSales: "mean", totalSales: "sum" } }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'price' and 'cost', rounding aggregated columns to 2 decimal places
   * await table.summarize({ columns: ["price", "cost"], decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Summarize 'timestamp_column' by converting to milliseconds first
   * await table.summarize({ columns: "timestamp_column", datesToMs: true, stats: "mean" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Add department statistics to every original row
   * await table.summarize({
   *   columns: "salary",
   *   by: "department",
   *   stats: { departmentMean: "mean", departmentTotal: "sum" },
   *   keepRows: true,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Store the original rows with their group counts in a new table
   * const enriched = await table.summarize({
   *   by: "department",
   *   stats: { departmentCount: "count" },
   *   keepRows: true,
   *   outputTable: true,
   * }).log();
   * ```
   * @param options - An object with configuration options for summarization:
   * @param options.columns - A column name, an array of column names, or `"all"` to select all columns. Use `["all"]` to select a column named `all`. If omitted, only the row count is returned by default.
   * @param options.by - The column name or an array of column names to group by.
   * @param options.stats - The statistics to compute. Can be a single statistic (e.g., `"mean"`), an array (e.g., `["min", "max"]`), or an object mapping output column names to statistics (e.g., `{ avgSalary: "mean" }`). Supported statistics are `"count"`, `"countDistinct"`, `"countNull"`, `"min"`, `"max"`, `"mean"`, `"median"`, `"sum"`, `"skew"`, `"stdDev"`, and `"variance"`.
   * @param options.decimals - The number of decimal places to round the summarized columns. Defaults to `undefined` (no rounding).
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @param options.datesToMs - If `true`, convert timestamps, dates, and times to milliseconds before computing statistics. Use this to get numeric statistics for dates and times.
   * @param options.keepRows - If `true`, keeps every original row and adds the statistics as columns. Supports at most one summarized column. Defaults to `false`.
   * @returns A table instance containing the summarized data, or the original rows plus statistics when `keepRows` is `true`, so methods can be chained. When summarizing more than one column, a `column` column identifies which input column each row summarizes.
   * @category Analyzing Data
   */
  summarize(
    options: {
      columns?: string | string[];
      by?: string | string[];
      stats?:
        | (
            | "count"
            | "countDistinct"
            | "countNull"
            | "min"
            | "max"
            | "mean"
            | "median"
            | "sum"
            | "skew"
            | "stdDev"
            | "variance"
          )
        | (
            | "count"
            | "countDistinct"
            | "countNull"
            | "min"
            | "max"
            | "mean"
            | "median"
            | "sum"
            | "skew"
            | "stdDev"
            | "variance"
          )[]
        | {
            [key: string]:
              | "count"
              | "countDistinct"
              | "countNull"
              | "min"
              | "max"
              | "mean"
              | "median"
              | "sum"
              | "skew"
              | "stdDev"
              | "variance";
          };
      decimals?: number;
      outputTable?: string | boolean;
      datesToMs?: boolean;
      keepRows?: boolean;
    } = {},
  ): this {
    return summarize(this, options) as this;
  }

  /**
   * Adds one or more summary rows to the table. Each row is calculated from
   * the original rows before any summary rows are added. This is useful for
   * preparing totals and other statistics before exporting tabular data.
   *
   * Passing `"all"` selects every numeric column. Columns that are neither
   * summarized nor used for labels contain `NULL` in the added rows. A stat
   * string is also used as its row label; pass an object to customize that
   * label. If `options.stats` is omitted, every supported stat is added.
   *
   * @example
   * ```ts
   * // Add a total row for every numeric column, labelled "sum" in "region".
   * await table.addSummaryRows("all", "region", { stats: "sum" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Add two summary rows with default labels.
   * await table.addSummaryRows(["sales", "expenses"], "region", {
   *   stats: ["sum", "mean"],
   *   position: "top",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Customize the labels written to the label column.
   * await table.addSummaryRows("all", "region", {
   *   stats: [
   *     { stat: "sum", label: "Total" },
   *     { stat: "mean", label: "Average" },
   *   ],
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Round the total and average in the summary rows to two decimal places.
   * await table.addSummaryRows("sales", "region", { stats: ["sum", "mean"], decimals: 2 }).log();
   * ```
   * @param columns - The numeric column name, an array of numeric column names, or `"all"` to summarize every numeric column.
   * @param labelColumn - The existing string column in which stat row labels will be written.
   * @param options - An optional object with configuration options:
   * @param options.stats - A stat, stat configuration, or array of either. Supported stats are `"countDistinct"`, `"countNull"`, `"min"`, `"max"`, `"mean"`, `"median"`, `"sum"`, `"skew"`, `"stdDev"`, and `"variance"`. An object's `label` defaults to its `stat`. If omitted, all supported stats are added.
   * @param options.position - Whether to add the summary rows at the `"top"` or `"bottom"` of the table. Defaults to `"bottom"`.
   * @param options.decimals - A nonnegative integer giving the number of decimal places to round to. Rounding applies only to summary rows and skips counts. Defaults to no rounding.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  addSummaryRows(
    columns: string | string[],
    labelColumn: string,
    options: {
      stats?:
        | "countDistinct"
        | "countNull"
        | "min"
        | "max"
        | "mean"
        | "median"
        | "sum"
        | "skew"
        | "stdDev"
        | "variance"
        | {
            stat:
              | "countDistinct"
              | "countNull"
              | "min"
              | "max"
              | "mean"
              | "median"
              | "sum"
              | "skew"
              | "stdDev"
              | "variance";
            label?: string;
          }
        | (
            | "countDistinct"
            | "countNull"
            | "min"
            | "max"
            | "mean"
            | "median"
            | "sum"
            | "skew"
            | "stdDev"
            | "variance"
            | {
                stat:
                  | "countDistinct"
                  | "countNull"
                  | "min"
                  | "max"
                  | "mean"
                  | "median"
                  | "sum"
                  | "skew"
                  | "stdDev"
                  | "variance";
                label?: string;
              }
          )[];
      position?: "top" | "bottom";
      decimals?: number;
    } = {},
  ): this {
    addSummaryRows(this, columns, labelColumn, options);
    return this;
  }

  /**
   * Computes the cumulative sum of values in a column. For this method to work properly, ensure your data is sorted first.
   *
   * @example
   * ```ts
   * // Compute the cumulative sum of 'sales' in a new 'cumulativeSales' column
   * // Ensure the table is sorted by a relevant column (e.g., date) before calling this method.
   * await table.accumulate("sales", "cumulativeSales").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the cumulative sum of 'orders' by 'customer_id'
   * // Ensure the table is sorted by 'customer_id' and then by a relevant order column (e.g., order_date).
   * await table.accumulate("orders", "cumulativeOrders", { by: "customer_id" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the cumulative sum of 'revenue' by 'region' and 'product_category'
   * await table.accumulate("revenue", "cumulativeRevenue", { by: ["region", "product_category"] }).log();
   * ```
   *
   * @example
   * ```ts
   * // Round cumulative sales to 2 decimal places
   * await table.accumulate("sales", "cumulativeSales", { decimals: 2 }).log();
   * ```
   * @param column - The name of the column storing the values to be accumulated.
   * @param newColumn - The name of the new column in which the computed cumulative values will be stored.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Accumulation is performed independently within each group.
   * @param options.decimals - The number of decimal places to round each cumulative sum to. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  accumulate(
    column: string,
    newColumn: string,
    options: {
      by?: string | string[];
      decimals?: number;
    } = {},
  ): this {
    accumulate(this, column, newColumn, options);
    return this;
  }

  /**
   * Computes rolling aggregations (e.g., rolling average, min, max) over a specified column.
   * For rows without enough preceding or following rows to form a complete window, `NULL` will be returned.
   * For this method to work properly, ensure your data is sorted by the relevant column(s) first.
   * Windows count rows, not calendar days.
   * For daily windows, first prepare one row per consecutive date within each group.
   * A window containing `NULL` values returns `NULL`.
   *
   * @example
   * ```ts
   * // Compute a 7-row rolling average of 'sales' with 3 preceding and 3 following rows
   * // (total window size of 7: 3 preceding + current + 3 following)
   * await table.rolling("sales", "rollingAvgSales", "mean", 3, 3).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute a rolling sum of 'transactions' by 'customer_id'
   * await table.rolling("transactions", "rollingSumTransactions", "sum", 5, 0, { by: "customer_id" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute a rolling maximum of 'temperature' rounded to 1 decimal place
   * await table.rolling("temperature", "rollingMaxTemp", "max", 2, 2, { decimals: 1 }).log();
   * ```
   * @param column - The name of the column storing the values to be aggregated.
   * @param newColumn - The name of the new column in which the computed rolling values will be stored.
   * @param stat - The aggregation function to apply: `"min"`, `"max"`, `"mean"`, `"median"`, or `"sum"`.
   * @param preceding - The number of preceding rows to include in the rolling window.
   * @param following - The number of following rows to include in the rolling window.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Rolling statistics are computed independently within each group.
   * @param options.decimals - The number of decimal places to round the aggregated values. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  rolling(
    column: string,
    newColumn: string,
    stat: "min" | "max" | "mean" | "median" | "sum",
    preceding: number,
    following: number,
    options: {
      by?: string | string[];
      decimals?: number;
    } = {},
  ): this {
    rolling(this, column, newColumn, stat, preceding, following, options);
    return this;
  }

  /**
   * Calculates correlations between columns. If no `x` and `y` columns are specified, the method computes the correlations for all numeric column combinations.
   * The correlation of `x` with `y` equals the correlation of `y` with `x`.
   * Grouping columns must be distinct from one another and from `x`, `y` and `corr`.
   *
   * @example
   * ```ts
   * // Compute correlations between all numeric columns, overwriting the current table
   * await table.correlations().log();
   * ```
   *
   * @example
   * ```ts
   * // Compute correlations between 'column1' and all other numeric columns
   * await table.correlations({ x: "column1" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the correlation between 'column1' and 'column2'
   * await table.correlations({ x: "column1", y: "column2" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute correlations within 'categoryColumn' and store results in a new table
   * const correlationTable = await table.correlations({ by: "categoryColumn", outputTable: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute correlations, rounded to 2 decimal places
   * await table.correlations({ decimals: 2 }).log();
   * ```
   * @param options - An optional object with configuration options:
   * @param options.x - The name of the column for the x-values. If omitted, correlations will be computed for all numeric columns.
   * @param options.y - The name of the column for the y-values. It can be provided only when `options.x` is also set. If both are omitted, correlations will be computed for all numeric column pairs.
   * @param options.by - The column name or an array of column names to group by. Correlations are calculated independently within each group.
   * @param options.decimals - The number of decimal places to round the correlation values. Defaults to `undefined` (no rounding).
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the correlation results (either the current table or a new table), so methods can be chained.
   * @category Analyzing Data
   */
  correlations(
    options: {
      x?: string;
      y?: string;
      by?: string | string[];
      decimals?: number;
      outputTable?: string | boolean;
    } = {},
  ): this {
    return correlations(this, options) as this;
  }

  /**
   * Performs linear regression analysis. The results include the slope, the y-intercept, and the R-squared value.
   * If no `x` and `y` columns are specified, the method computes linear regression analysis for all numeric column permutations.
   * Reversing `x` and `y` changes which variable the regression predicts.
   * Grouping columns must be distinct from one another and from `x`, `y`,
   * `slope`, `yIntercept` and `r2`.
   *
   * @example
   * ```ts
   * // Compute all linear regressions between all numeric columns, overwriting the current table
   * await table.linearRegressions().log();
   * ```
   *
   * @example
   * ```ts
   * // Compute linear regressions with 'column1' as the independent variable and all other numeric columns as dependent variables
   * await table.linearRegressions({ x: "column1" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the linear regression of 'sales' (y) over 'advertising' (x)
   * await table.linearRegressions({ x: "advertising", y: "sales" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute linear regressions by 'region' and store results in a new table
   * const regressionTable = await table.linearRegressions({ by: "region", outputTable: true }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute linear regressions, rounded to 3 decimal places
   * await table.linearRegressions({ decimals: 3 }).log();
   * ```
   * @param options - An optional object with configuration options:
   * @param options.x - The name of the column for the independent variable (x-values). If omitted, linear regressions will be computed for all numeric columns as x.
   * @param options.y - The name of the column for the dependent variable (y-values). It can be provided only when `options.x` is also set. If both are omitted, linear regressions will be computed for all numeric column permutations.
   * @param options.by - The column name or an array of column names to group by. Linear regressions are calculated independently within each group.
   * @param options.decimals - The number of decimal places to round the regression values (slope, intercept, r-squared). Defaults to `undefined` (no rounding).
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the linear regression results (either the current table or a new table), so methods can be chained.
   * @category Analyzing Data
   */
  linearRegressions(
    options: {
      x?: string;
      y?: string;
      by?: string | string[];
      decimals?: number;
      outputTable?: string | boolean;
    } = {},
  ): this {
    return linearRegressions(this, options) as this;
  }

  /**
   * Identifies outliers in a specified column using the Interquartile Range (IQR) method.
   *
   * @example
   * ```ts
   * // Look for outliers in the 'age' column and store results in a new 'isOutlier' column
   * await table.outliersIQR("age", "isOutlier").log();
   * ```
   *
   * @example
   * ```ts
   * // Look for outliers in 'salary' by 'gender'
   * await table.outliersIQR("salary", "salaryOutlier", { by: "gender" }).log();
   * ```
   * @param column - The name of the column in which outliers will be identified.
   * @param newColumn - An unused name for the boolean result (`TRUE` for an outlier).
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Outliers are detected independently within each group.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  outliersIQR(
    column: string,
    newColumn: string,
    options: {
      by?: string | string[];
    } = {},
  ): this {
    outliersIQR(this, column, newColumn, options);
    return this;
  }

  /**
   * Computes the Z-score for values in a specified column.
   *
   * @example
   * ```ts
   * // Calculate the Z-score for 'age' values and store results in a new 'ageZScore' column
   * await table.zScore("age", "ageZScore").log();
   * ```
   *
   * @example
   * ```ts
   * // Calculate Z-scores for 'salary' by 'department'
   * await table.zScore("salary", "salaryZScore", { by: "department" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Calculate Z-scores for 'score', rounded to 2 decimal places
   * await table.zScore("score", "scoreZScore", { decimals: 2 }).log();
   * ```
   * @param column - The name of the column for which Z-scores will be calculated.
   * @param newColumn - The name of the new column where the computed Z-scores will be stored.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Z-scores are calculated independently within each group.
   * @param options.decimals - The number of decimal places to round the Z-score values. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  zScore(
    column: string,
    newColumn: string,
    options: {
      by?: string | string[];
      decimals?: number;
    } = {},
  ): this {
    zScore(this, column, newColumn, options);
    return this;
  }

  /**
   * Normalizes the values in a column using min-max normalization.
   *
   * @example
   * ```ts
   * // Normalize the values in 'column1' and store them in a new 'normalizedColumn1' column
   * await table.normalize("column1", "normalizedColumn1").log();
   * ```
   *
   * @example
   * ```ts
   * // Normalize 'value' by 'group'
   * await table.normalize("value", "normalizedValue", { by: "group" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Normalize 'data' values, rounded to 2 decimal places
   * await table.normalize("data", "normalizedData", { decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Normalize 'score' values to a range from 0 to 10
   * await table.normalize("score", "scaledScore", { range: [0, 10] }).log();
   * ```
   * @param column - The name of the column in which values will be normalized.
   * @param newColumn - The name of the new column where normalized values will be stored.
   * @param options - An optional object with configuration options:
   * @param options.by - The column name or an array of column names to partition by. Normalization is performed independently within each group.
   * @param options.decimals - The number of decimal places to round the normalized values. Defaults to `undefined` (no rounding).
   * @param options.range - The inclusive range to scale normalized values to, as `[minimum, maximum]`. Both values must be finite and the minimum must be less than the maximum. Defaults to `[0, 1]`.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  normalize(
    column: string,
    newColumn: string,
    options: {
      by?: string | string[];
      decimals?: number;
      range?: [number, number];
    } = {},
  ): this {
    normalize(this, column, newColumn, options);
    return this;
  }

  /**
   * Indexes a numeric column by dividing each value by a reference value and multiplying the result by a base value.
   *
   * The reference can be calculated from the indexed column with a statistic, read from exactly one row selected by another column's value, or read from the unique row where another column reaches its minimum or maximum. With `options.by`, references are calculated or selected independently within each group. Null values in the indexed column remain null when their group has a valid reference. The operation throws when a group has no unique selected row or its reference value is null or zero.
   *
   * Exact temporal references are compared at their full DuckDB precision. JavaScript `Date` objects only have millisecond precision and always represent an instant. Construct them with an explicit timezone, such as `new Date("2001-01-01T00:00:00Z")`; date-time strings without `Z` or an offset use the user's local timezone.
   *
   * @example
   * ```ts
   * // Index each country's average home price to its January 2001 value.
   * await table.indexValues(
   *   "homePrice",
   *   "homePriceIndexed",
   *   {
   *     column: "date",
   *     equals: new Date("2001-01-01T00:00:00Z"),
   *   },
   *   {
   *     by: "country",
   *     base: 100,
   *     decimals: 1,
   *   },
   * ).log();
   * ```
   *
   * @example
   * ```ts
   * // Index each value against the mean of its group.
   * await table.indexValues("homePrice", "homePriceIndexed", { stat: "mean" }, {
   *   by: "country",
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Index each country's average home price to its earliest value.
   * // This throws if multiple rows share the earliest date in a country.
   * await table.indexValues("homePrice", "homePriceIndexed", {
   *   column: "date",
   *   at: "min",
   * }, { by: "country" }).log();
   * ```
   * @param column - The numeric column containing the values to index.
   * @param newColumn - The name of the new column where indexed values will be stored.
   * @param reference - A statistic calculated from `column`, a column and exact non-null `equals` value selecting a row, or a column and `at` set to `min` or `max` selecting its unique extreme row. The selected row's `column` value becomes the reference.
   * @param reference.stat - The statistic used to calculate the reference directly from the indexed column.
   * @param reference.column - The column used to select an exact reference row or its unique minimum or maximum row.
   * @param reference.equals - The non-null value used to select an exact reference row. Its JavaScript type must be compatible with the reference column's DuckDB type; string, numeric, boolean, and temporal values are not coerced across type families. Date values should be constructed with an explicit timezone.
   * @param reference.at - Selects the unique row where `reference.column` reaches its minimum or maximum.
   * @param options - An optional object with configuration options.
   * @param options.by - A column name or an array of column names to partition by. The reference is calculated independently within each group.
   * @param options.base - The finite positive value assigned to the reference. Defaults to `100`.
   * @param options.decimals - A finite non-negative integer specifying the number of decimal places to retain. By default, values are not rounded.
   * @returns The table, so methods can be chained.
   * @category Analyzing Data
   */
  indexValues(
    column: string,
    newColumn: string,
    reference:
      | {
          stat: "min" | "max" | "mean" | "median";
          column?: never;
          equals?: never;
          at?: never;
        }
      | {
          column: string;
          equals: string | number | bigint | boolean | Date;
          stat?: never;
          at?: never;
        }
      | {
          column: string;
          at: "min" | "max";
          stat?: never;
          equals?: never;
        },
    options: {
      by?: string | string[];
      base?: number;
      decimals?: number;
    } = {},
  ): this {
    indexValues(this, column, newColumn, reference, options);
    return this;
  }

  /**
   * Updates data in the table using a JavaScript function. The function receives the existing rows as an array of objects and must return the modified rows as an array of objects.
   * This method offers high flexibility for data manipulation but can be slow for large tables as it involves transferring data between DuckDB and JavaScript.
   * Before writing a JavaScript callback, check for an existing SDA method that
   * performs the same operation; it will usually be faster and more efficient.
   * Existing integer and enum columns retain their types. Fractional or
   * out-of-range integers and unknown enum members throw when written. The
   * original table is replaced after all callback results have been converted
   * successfully.
   *
   * If the table has geometry columns, the callback can read and modify their
   * GeoJSON geometry objects directly. Extra properties added to these objects
   * are ignored; create new columns on the returned rows to store additional
   * attributes. All geometry columns must use EPSG:4326; use reproject() first
   * if needed.
   *
   * @example
   * ```ts
   * // Double the value in each row with a JavaScript callback.
   * await table.loadArray([{ value: 1 }, { value: 2 }])
   *   .updateWithJS((rows) => rows.map((row) => ({
   *     value: Number(row.value) * 2,
   *   })))
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Process two rows per callback to limit how many rows are handled at once.
   * await table.loadArray([{ value: 1 }, { value: 2 }, { value: 3 }])
   *   .updateWithJS((rows) => rows.map((row) => ({
   *     value: Number(row.value) * 2,
   *   })), { batchSize: 2 })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Add a JSON object column to keep related attributes together.
   * await table.loadArray([{ name: "Station" }])
   *   .updateWithJS((rows) => rows.map((row) => ({
   *     ...row, details: { active: true, category: "weather" },
   *   })), { columnTypes: { details: "JSON" } })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Add a three-element float vector, such as an embedding.
   * await table.loadArray([{ name: "Station" }])
   *   .updateWithJS((rows) => rows.map((row) => ({
   *     ...row, embedding: [0.25, 0.5, 0.75],
   *   })), { columnTypes: { embedding: "FLOAT[3]" } })
   *   .log();
   * ```
   *
   * @example
   * ```ts
   * // Move each point slightly east by editing its longitude.
   * await sdb.newTable().loadArray([{
   *   geom: { type: "Point", coordinates: [-73, 45] },
   * }], { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } })
   *   .updateWithJS((rows) => rows.map((row) => {
   *     // This example loads only Points. Narrow the type for coordinate access.
   *     const geom = row.geom as { type: "Point"; coordinates: number[] } | null;
   *     if (geom !== null) geom.coordinates[0] += 0.01;
   *     return row;
   *   })).log();
   * ```
   *
   * @example
   * ```ts
   * // Create a geometry column from longitude and latitude values.
   * await sdb.newTable().loadArray([{ longitude: -73, latitude: 45 }])
   *   .updateWithJS((rows) => rows.map((row) => ({
   *     ...row, geom: { type: "Point", coordinates: [row.longitude, row.latitude] },
   *   })), { columnTypes: { geom: "GEOMETRY('EPSG:4326')" } }).log();
   * ```
   * @param dataModifier - A synchronous or asynchronous function that takes the existing rows (as an array of objects) and returns the modified rows (as an array of objects).
   * @param options - An optional object with configuration options:
   * @param options.batchSize - If provided, rows are processed in batches of this size instead of all at once, so large tables don't have to be materialized entirely in memory. This limits input rows per batch, but does not eliminate conversion work or bound geometry size or callback output expansion. The modifier function is called once per batch. Tables with a column named `rowid` or `__sda_rowid` (case-insensitive) are rejected before the modifier runs; rename the column or omit batchSize.
   * @param options.columnTypes - Explicit types for newly added columns, following loadArray's columnTypes contract. Declare geometry as GEOMETRY('EPSG:4326'); geometry is never inferred from object shape. Existing columns cannot be redeclared.
   * @returns The table, so methods can be chained.
   * @category Updating Data
   */
  updateWithJS(
    dataModifier:
      | ((
          rows: {
            [key: string]: unknown;
          }[],
        ) => Promise<
          {
            [key: string]: unknown;
          }[]
        >)
      | ((
          rows: {
            [key: string]: unknown;
          }[],
        ) => {
          [key: string]: unknown;
        }[]),
    options: {
      batchSize?: number;
      columnTypes?: { [key: string]: string };
    } = {},
  ): this {
    updateWithJS(this, dataModifier, options);
    return this;
  }

  /**
   * Returns the schema of the table, including column names and their data types.
   *
   * @example
   * ```ts
   * // Get the schema of the table
   * const schema = await table.getSchema();
   * console.table(schema); // Log the schema in a readable table format
   * ```
   * @returns A promise that resolves to an array of objects, where each object represents a column with its name and data type.
   * @category Getting Data
   */
  async getSchema(): Promise<
    {
      [key: string]: string | null;
    }[]
  > {
    return await getSchema(this);
  }

  /**
   * Returns descriptive statistical information about the columns, including details like data types, number of null values, and distinct values.
   *
   * @example
   * ```ts
   * // Get and log descriptive information about the table's columns
   * const description = await table.getDescription();
   * console.table(description);
   * ```
   * @returns A promise that resolves to an array of objects, each representing descriptive statistics for a column.
   * @category Getting Data
   */
  async getDescription(): Promise<
    {
      [key: string]: unknown;
    }[]
  > {
    return await getDescription(this);
  }

  /**
   * Returns the name of the table.
   *
   * @example
   * ```ts
   * // Get the table name
   * const tableName = table.getName();
   * console.log(tableName); // e.g., "employees"
   * ```
   * @returns The name of the table as a string.
   * @category Getting Data
   */
  getName(): string {
    return this.name;
  }

  /**
   * Returns a list of all column names in the table.
   *
   * @example
   * ```ts
   * // Get all column names from the table
   * const columns = await table.getColumns();
   * console.log(columns); // e.g., ["id", "name", "age"]
   * ```
   * @returns A promise that resolves to an array of strings, where each string is a column name.
   * @category Getting Data
   */
  async getColumns(): Promise<string[]> {
    return await getColumns(this);
  }

  /**
   * Normalizes string values in a column by:
   * 1. Stripping accents
   * 2. Optionally stripping punctuation (default: true)
   * 3. Converting to lowercase
   * 4. Normalizing whitespace (multiple spaces/tabs/newlines → single space)
   * 5. Trimming leading/trailing whitespace
   *
   * Produces identical output to `journalism-format`'s `normalizeString()` function
   * for all common cases including accented Latin characters.
   *
   * @example
   * ```ts
   * // Normalize text column and store in new column
   * await table.normalizeString("recipeName", "recipeNameNormalized").log();
   * // "Épicerie Parisienne!" → "epicerie parisienne"
   * ```
   *
   * @example
   * ```ts
   * // Keep punctuation for emails and URLs
   * await table.normalizeString("email", "emailNormalized", { stripPunctuation: false }).log();
   * // "User@Example.com" → "user@example.com"
   * await table.normalizeString("url", "urlNormalized", { stripPunctuation: false }).log();
   * // "https://Example.com/path" → "https://example.com/path"
   * ```
   *
   * @param column The column containing the text to normalize
   * @param newColumn An unused column name for the normalized results.
   * @param options Configuration options
   * @param options.stripPunctuation Strip punctuation and underscores (default: true)
   *
   * @returns The table, so methods can be chained.
   * @category Text Processing
   */
  normalizeString(
    column: string,
    newColumn: string,
    options: { stripPunctuation?: boolean } = {},
  ): this {
    normalizeString(this, column, newColumn, options);
    return this;
  }

  /**
   * Returns the number of columns in the table.
   *
   * @example
   * ```ts
   * // Get the number of columns in the table
   * const columnCount = await table.getColumnCount();
   * console.log(columnCount); // e.g., 3
   * ```
   * @returns A promise that resolves to a number representing the total count of columns.
   * @category Getting Data
   */
  async getColumnCount(): Promise<number> {
    const result = (await getColumns(this)).length;
    return result;
  }

  /**
   * Adds a new column containing the number of characters in each string in the specified column.
   * Counts are based on Unicode code points, not grapheme clusters. A user-perceived character composed of multiple code points, such as some emoji or decomposed accented letters, counts as multiple characters.
   * `NULL` input values produce `NULL` counts.
   *
   * @example
   * ```ts
   * // Add a character count for each value in the 'name' column
   * await table.addCharacterCount("name", "nameCharacterCount").log();
   * ```
   * @param column - The name of the column containing the strings to count.
   * @param newColumn - The name of the new column where the character counts will be stored.
   * @returns The table, so methods can be chained.
   * @category Text Processing
   */
  addCharacterCount(column: string, newColumn: string): this {
    addCharacterCount(this, column, newColumn);
    return this;
  }

  /**
   * Adds a new column containing the word count for each string in the specified column.
   * A word is any contiguous sequence of non-whitespace characters. Spaces, tabs, and line breaks separate words. Punctuation is not removed, so a standalone punctuation sequence counts as a word. Text without whitespace counts as one word, regardless of language. Empty or whitespace-only strings produce `0`, and `NULL` input values produce `NULL` counts.
   *
   * @example
   * ```ts
   * // Add a word count for each value in the 'article' column
   * await table.addWordCount("article", "wordCount").log();
   * ```
   * @param column - The name of the column containing the strings to count.
   * @param newColumn - The name of the new column where the word counts will be stored.
   * @returns The table, so methods can be chained.
   * @category Text Processing
   */
  addWordCount(column: string, newColumn: string): this {
    addWordCount(this, column, newColumn);
    return this;
  }

  /**
   * Returns the total number of characters in a column storing strings.
   * Counts are based on Unicode code points, not grapheme clusters. A user-perceived character composed of multiple code points, such as some emoji or decomposed accented letters, counts as multiple characters.
   *
   * @example
   * ```ts
   * // Get the total number of characters in the 'name' column
   * const totalChars = await table.getCharacterCount("name");
   * console.log(totalChars); // e.g., 523
   * ```
   * @param column - The name of the string column to count characters from.
   * @returns A promise that resolves to the total number of characters across all rows in the specified column.
   * @category Getting Data
   */
  async getCharacterCount(column: string): Promise<number> {
    return await getCharacterCount(this, column);
  }

  /**
   * Returns the number of rows in the table.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Get the number of rows in the table
   * const rowCount = await table.getRowCount();
   * console.log(rowCount); // e.g., 100
   * ```
   *
   * @example
   * ```ts
   * // Get the number of rows where 'category' is 'Book'
   * const bookCount = await table.getRowCount({ conditions: "category = 'Book'" });
   * console.log(bookCount);
   * ```
   * @param options - An optional object with configuration options:
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).
   * @returns A promise that resolves to a number representing the total count of rows.
   * @category Getting Data
   */
  async getRowCount(options: { conditions?: string } = {}): Promise<number> {
    return await getRowCount(this, options);
  }

  /**
   * Returns the total number of values in the table (number of columns multiplied by the number of rows).
   *
   * @example
   * ```ts
   * // Get the total number of values in the table
   * const valueCount = await table.getValueCount();
   * console.log(valueCount); // e.g., 300 (if 3 columns and 100 rows)
   * ```
   * @returns A promise that resolves to a number representing the total count of values.
   * @category Getting Data
   */
  async getValueCount(): Promise<number> {
    const result = (await this.getColumnCount()) * (await this.getRowCount());
    return result;
  }

  /**
   * Returns the data types of all columns in the table.
   *
   * @example
   * ```ts
   * // Get the data types of all columns
   * const dataTypes = await table.getTypes();
   * console.log(dataTypes);
   * ```
   * @returns A promise that resolves to an object where keys are column names and values are their corresponding data types (e.g., `{ "id": "BIGINT", "name": "VARCHAR" }`).
   * @category Getting Data
   */
  async getTypes(): Promise<{
    [key: string]: string;
  }> {
    return await getTypes(this);
  }

  /**
   * Returns a deterministic hash of the table's ordered schema and contents.
   * Pending operations are executed before the hash is calculated. Computing
   * the hash scans the complete table inside DuckDB without transferring its
   * rows to JavaScript.
   *
   * @example
   * ```ts
   * const hash = await table.getHash();
   * console.log(hash); // e.g., "8f14e45fceea..."
   * ```
   * @returns A promise that resolves to a SHA-256 hash string.
   * @category Getting Data
   */
  async getHash(): Promise<string> {
    return await getHash(this);
  }

  /**
   * Returns all values from a specific column.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get all values from the 'productName' column
   * const productNames = await table.getValues("productName");
   * console.log(productNames); // e.g., ["Laptop", "Mouse", "Keyboard"]
   * ```
   * @param column - The name of the column from which to retrieve values.
   * @returns A promise that resolves to an array containing all values from the specified column.
   * @category Getting Data
   */
  async getValues(column: string): Promise<unknown[]> {
    return await getValues(this, column);
  }

  /**
   * Returns the minimum value from a specific column.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * console.log(await table.getMin("price", { decimals: 2 }));
   * ```
   * @param column - The name of the column from which to retrieve the minimum value.
   * @param options.decimals - Nonnegative decimal places for the numeric minimum. Defaults to no rounding.
   * @returns A promise that resolves to the minimum value of the specified column.
   * @category Getting Data
   */
  async getMin(column: string, options: { decimals?: number } = {}): Promise<unknown> {
    return await getMin(this, column, options);
  }

  /**
   * Returns the maximum value from a specific column.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * console.log(await table.getMax("price", { decimals: 2 }));
   * ```
   * @param column - The name of the column from which to retrieve the maximum value.
   * @param options.decimals - Nonnegative decimal places for the numeric maximum. Defaults to no rounding.
   * @returns A promise that resolves to the maximum value of the specified column.
   * @category Getting Data
   */
  async getMax(column: string, options: { decimals?: number } = {}): Promise<unknown> {
    return await getMax(this, column, options);
  }

  /**
   * Returns the extent (minimum and maximum values) of a specific column as an array.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * console.log(await table.getExtent("price", { decimals: 2 }));
   * ```
   * @param column - The name of the column from which to retrieve the extent.
   * @param options.decimals - Nonnegative decimal places for the numeric bounds. Defaults to no rounding.
   * @returns A promise that resolves to an array `[min, max]` containing the minimum and maximum values of the specified column.
   * @category Getting Data
   */
  async getExtent(
    column: string,
    options: { decimals?: number } = {},
  ): Promise<[unknown, unknown]> {
    return await getExtent(this, column, options);
  }

  /**
   * Returns the mean (average) value from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the mean of the 'age' column
   * const meanAge = await table.getMean("age");
   * console.log(meanAge); // e.g., 35.75
   * ```
   *
   * @example
   * ```ts
   * // Get the mean of the 'salary' column, rounded to 2 decimal places
   * const meanSalary = await table.getMean("salary", { decimals: 2 });
   * console.log(meanSalary); // e.g., 55000.23
   * ```
   * @param column - The name of the numeric column from which to retrieve the mean value.
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the mean value of the specified column.
   * @category Getting Data
   */
  async getMean(
    column: string,
    options: {
      decimals?: number;
    } = {},
  ): Promise<number> {
    return await getMean(this, column, options);
  }

  /**
   * Returns the median value from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the median of the 'age' column
   * const medianAge = await table.getMedian("age");
   * console.log(medianAge); // e.g., 30
   * ```
   *
   * @example
   * ```ts
   * // Get the median of the 'salary' column, rounded to 2 decimal places
   * const medianSalary = await table.getMedian("salary", { decimals: 2 });
   * console.log(medianSalary); // e.g., 50000.00
   * ```
   * @param column - The name of the numeric column from which to retrieve the median value.
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the median value of the specified column.
   * @category Getting Data
   */
  async getMedian(
    column: string,
    options: {
      decimals?: number;
    } = {},
  ): Promise<number> {
    return await getMedian(this, column, options);
  }

  /**
   * Returns the sum of values from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the sum of the 'quantity' column
   * const totalQuantity = await table.getSum("quantity");
   * console.log(totalQuantity); // e.g., 1250
   * ```
   *
   * @example
   * ```ts
   * // Round the total to two decimal places.
   * const totalSales = await table.getSum("sales", { decimals: 2 });
   * console.log(totalSales);
   * ```
   * @param column - The name of the numeric column from which to retrieve the sum.
   * @param options - An optional object with configuration options:
   * @param options.decimals - A nonnegative integer giving the number of decimal places to round the sum to. Defaults to no rounding.
   * @returns A promise that resolves to the sum of values in the specified column.
   * @category Getting Data
   */
  async getSum(column: string, options: { decimals?: number } = {}): Promise<number> {
    return await getSum(this, column, options);
  }

  /**
   * Returns the skewness of values from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the skewness of the 'data' column
   * const dataSkew = await table.getSkew("data");
   * console.log(dataSkew); // e.g., 0.5
   * ```
   *
   * @example
   * ```ts
   * // Get the skewness of the 'values' column, rounded to 2 decimal places
   * const valuesSkew = await table.getSkew("values", { decimals: 2 });
   * console.log(valuesSkew); // e.g., -0.25
   * ```
   * @param column - The name of the numeric column from which to retrieve the skewness.
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the skewness value of the specified column.
   * @category Getting Data
   */
  async getSkew(
    column: string,
    options: {
      decimals?: number;
    } = {},
  ): Promise<number> {
    return await getSkew(this, column, options);
  }

  /**
   * Returns the standard deviation of values from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the standard deviation of the 'height' column
   * const heightStdDev = await table.getStdDev("height");
   * console.log(heightStdDev); // e.g., 5.2
   * ```
   *
   * @example
   * ```ts
   * // Get the standard deviation of the 'score' column, rounded to 3 decimal places
   * const scoreStdDev = await table.getStdDev("score", { decimals: 3 });
   * console.log(scoreStdDev); // e.g., 12.345
   * ```
   * @param column - The name of the numeric column from which to retrieve the standard deviation.
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the standard deviation value of the specified column.
   * @category Getting Data
   */
  async getStdDev(
    column: string,
    options: {
      decimals?: number;
    } = {},
  ): Promise<number> {
    return await getStdDev(this, column, options);
  }

  /**
   * Returns the variance of values from a specific numeric column.
   *
   * @example
   * ```ts
   * // Get the variance of the 'data' column
   * const dataVariance = await table.getVariance("data");
   * console.log(dataVariance); // e.g., 25.5
   * ```
   *
   * @example
   * ```ts
   * // Get the variance of the 'values' column, rounded to 2 decimal places
   * const valuesVariance = await table.getVariance("values", { decimals: 2 });
   * console.log(valuesVariance); // e.g., 10.23
   * ```
   * @param column - The name of the numeric column from which to retrieve the variance.
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the variance value of the specified column.
   * @category Getting Data
   */
  async getVariance(
    column: string,
    options: {
      decimals?: number;
    } = {},
  ): Promise<number> {
    return await getVariance(this, column, options);
  }

  /**
   * Returns the value of a specific quantile from the values in a given numeric column.
   *
   * @example
   * ```ts
   * // Get the first quartile (25th percentile) of 'column1'
   * const firstQuartile = await table.getQuantile("column1", 0.25);
   * console.log(firstQuartile); // e.g., 15.7
   * ```
   *
   * @example
   * ```ts
   * // Get the 90th percentile of 'score' values, rounded to 2 decimal places
   * const ninetiethPercentile = await table.getQuantile("score", 0.9, { decimals: 2 });
   * console.log(ninetiethPercentile); // e.g., 88.55
   * ```
   * @param column - The name of the numeric column from which to calculate the quantile.
   * @param quantile - The quantile to calculate, expressed as a number between 0 and 1 (e.g., `0.25` for the first quartile, `0.5` for the median, `0.75` for the third quartile).
   * @param options - An optional object with configuration options:
   * @param options.decimals - The number of decimal places to round the result to. Defaults to `undefined` (no rounding).
   * @returns A promise that resolves to the quantile value of the specified column.
   * @category Getting Data
   */
  async getQuantile(
    column: string,
    quantile: number,
    options: { decimals?: number } = {},
  ): Promise<number> {
    return await getQuantile(this, column, quantile, options);
  }

  /**
   * Returns unique values from a column, or unique combinations from an array of columns,
   * without modifying the table. Results are sorted in ascending order by the supplied
   * columns, in the order provided.
   * A column name returns an array of values. An array of column names returns an array
   * of row objects, even when the array contains only one column.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get unique values from the 'category' column
   * const uniqueCategories = await table.getUniques("category");
   * console.log(uniqueCategories); // e.g., ["Books", "Clothing", "Electronics"]
   * ```
   *
   * @example
   * ```ts
   * // Get unique pairs of start and end years, sorted by start year then end year
   * const uniqueYears = await table.getUniques(["yearStart", "yearEnd"]);
   * console.log(uniqueYears); // e.g., [{ yearStart: 2020, yearEnd: 2021 }, { yearStart: 2020, yearEnd: 2022 }]
   * ```
   * @param column - A column name, or a non-empty array of column names whose unique combinations will be retrieved.
   * @returns A promise that resolves to sorted unique values for a column name, or sorted unique row objects for an array of column names.
   * @category Getting Data
   */
  getUniques(column: string): Promise<unknown[]>;
  getUniques(column: string[]): Promise<{ [key: string]: unknown }[]>;
  getUniques(column: string | string[]): Promise<unknown[]>;
  async getUniques(column: string | string[]): Promise<unknown[]> {
    return await getUniques(this, column);
  }

  /**
   * Returns the first row of the table, optionally filtered by SQL conditions.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get the very first row of the table
   * const firstRow = await table.getFirstRow();
   * console.log(firstRow);
   * ```
   *
   * @example
   * ```ts
   * // Get the first row where the 'category' is 'Book'
   * const firstRowBooks = await table.getFirstRow({ conditions: `category === 'Book'` }); // Using JS syntax
   * console.log(firstRowBooks);
   * ```
   * @param options - An optional object with configuration options:
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).
   * @returns A promise that resolves to an object representing the first row, or `null` if no rows match the conditions.
   * @category Getting Data
   */
  async getFirstRow(
    options: {
      conditions?: string;
    } = {},
  ): Promise<{
    [key: string]: unknown;
  } | null> {
    return await getFirstRow(this, options);
  }

  /**
   * Returns the last row of the table, optionally filtered by SQL conditions.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get the very last row of the table
   * const lastRow = await table.getLastRow();
   * console.log(lastRow);
   * ```
   *
   * @example
   * ```ts
   * // Get the last row where the 'category' is 'Book'
   * const lastRowBooks = await table.getLastRow({ conditions: `category === 'Book'` }); // Using JS syntax
   * console.log(lastRowBooks);
   * ```
   * @param options - An optional object with configuration options:
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).
   * @returns A promise that resolves to an object representing the last row, or `null` if no rows match the conditions.
   * @category Getting Data
   */
  async getLastRow(
    options: {
      conditions?: string;
    } = {},
  ): Promise<{
    [key: string]: unknown;
  } | null> {
    return await getLastRow(this, options);
  }

  /**
   * Returns the top `n` rows of the table, optionally filtered by SQL conditions.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get the first 10 rows of the table
   * const top10 = await table.getTop(10);
   * console.log(top10);
   * ```
   *
   * @example
   * ```ts
   * // Get the first 5 rows where the 'category' is 'Books'
   * const top5Books = await table.getTop(5, { conditions: `category === 'Books'` }); // Using JS syntax
   * console.log(top5Books);
   * ```
   * @param count - The number of rows to return from the top of the table.
   * @param options - An optional object with configuration options:
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Books'"`).
   * @returns A promise that resolves to an array of objects representing the top `n` rows.
   * @category Getting Data
   */
  async getTop(
    count: number,
    options: {
      conditions?: string;
    } = {},
  ): Promise<
    {
      [key: string]: unknown;
    }[]
  > {
    return await getTop(this, count, options);
  }

  /**
   * Returns the bottom `n` rows of the table, optionally filtered by SQL conditions.
   * By default, the last row will be returned first. To preserve the original order, use the `originalOrder` option.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get the last 10 rows (last row first)
   * const bottom10 = await table.getBottom(10);
   * console.log(bottom10);
   * ```
   *
   * @example
   * ```ts
   * // Get the last 10 rows in their original order
   * const bottom10OriginalOrder = await table.getBottom(10, { originalOrder: true });
   * console.log(bottom10OriginalOrder);
   * ```
   *
   * @example
   * ```ts
   * // Get the last 5 rows where the 'category' is 'Books' (using JS syntax)
   * const bottom5Books = await table.getBottom(5, { conditions: `category === 'Books'` });
   * console.log(bottom5Books);
   * ```
   * @param count - The number of rows to return from the bottom of the table.
   * @param options - An optional object with configuration options:
   * @param options.originalOrder - A boolean indicating whether the rows should be returned in their original order (`true`) or in reverse order (last row first, `false`). Defaults to `false`.
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Books'"`).
   * @returns A promise that resolves to an array of objects representing the bottom `n` rows.
   * @category Getting Data
   */
  async getBottom(
    count: number,
    options: {
      originalOrder?: boolean;
      conditions?: string;
    } = {},
  ): Promise<
    {
      [key: string]: unknown;
    }[]
  > {
    return await getBottom(this, count, options);
  }

  /**
   * Returns a single row that matches the specified conditions. Always throws if no row matches. By default, also throws if more than one row matches.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values use the same JavaScript representations as `getData()`.
   *
   * @example
   * ```ts
   * // Get a row where 'name' is 'John'
   * const johnsRow = await table.getRow(`name = 'John'`);
   * console.log(johnsRow);
   * ```
   *
   * @example
   * ```ts
   * // Get a row where 'id' is 123 (using JS syntax)
   * const rowById = await table.getRow(`id === 123`);
   * console.log(rowById);
   * ```
   *
   * @example
   * ```ts
   * // Get the first matching row when multiple rows may match
   * const flexibleRow = await table.getRow(`status = 'pending'`, { strict: false });
   * console.log(flexibleRow);
   * ```
   * @param conditions - The conditions to match, specified as a SQL `WHERE` clause.
   * @param options - Optional settings:
   * @param options.strict - If `false`, returns the first row when multiple rows match. A missing match always throws. Defaults to `true`.
   * @returns A promise that resolves to an object representing the matched row.
   * @throws {Error} If no row matches, or if `strict` is `true` and more than one row matches the conditions.
   * @category Getting Data
   */
  async getRow(
    conditions: string,
    options: { strict?: boolean } = {},
  ): Promise<{
    [key: string]: unknown;
  }> {
    return await getRow(this, conditions, options);
  }

  /**
   * Returns the data from the table as an array of objects, optionally filtered by SQL conditions.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * Top-level DuckDB `DATE` and `TIMESTAMP` columns are returned as JavaScript
   * `Date` objects interpreted in UTC. JavaScript `Date` supports only milliseconds.
   *
   * `TIMESTAMPTZ` and `TIMESTAMPTZ_NS` values are returned as UTC strings,
   * preserving their microsecond and nanosecond precision. Infinite values are
   * returned as `"infinity"` or `"-infinity"`.
   *
   * Top-level `BIGINT`, `UBIGINT`, `HUGEINT`, and `UHUGEINT` columns are
   * returned as JavaScript numbers. Values outside `Number.MIN_SAFE_INTEGER`
   * through `Number.MAX_SAFE_INTEGER` throw instead of losing precision.
   * Use `convert({ columnName: "string" })` before `getData()` to retrieve
   * their exact digits as strings.
   *
   * SQL arrays and lists, including float vectors, return their actual elements
   * as JavaScript arrays. Null cells and null elements remain null.
   *
   * Nested SQL lists and structs become JavaScript arrays and objects. Within
   * them, `BIGINT`, `UBIGINT`, `HUGEINT`, `UHUGEINT`, and `DECIMAL` values remain
   * strings to preserve precision, even for small integers.
   *
   * @example
   * ```ts
   * // Get all data from the table
   * const allData = await table.getData();
   * console.log(allData);
   * ```
   *
   * @example
   * ```ts
   * // Get data filtered by a condition (using JS or SQL syntax)
   * const booksData = await table.getData({ conditions: `category === 'Book'` });
   * console.log(booksData);
   * ```
   *
   * @example
   * ```ts
   * // Get data filtered by a condition and specific columns
   * const booksData = await table.getData({ columns: ["title", "author"], conditions: `category === 'Book'` });
   * console.log(booksData);
   * ```
   *
   * @example
   * ```ts
   * // Return at most two rows.
   * const preview = await table.getData({ limit: 2 });
   * ```
   *
   * @example
   * ```ts
   * // Read nested integers without losing digits. SQL creates the nested types.
   * await sdb.customQuery(`CREATE TABLE nested_example AS SELECT
   *   [42::BIGINT, 9007199254740993::BIGINT] AS ids,
   *   {'count': 2::INTEGER, 'amount': 123.450::DECIMAL(6,3)} AS details`);
   * const nested = await sdb.getTable("nested_example");
   * const rows = await nested.getData();
   * // [{ ids: ["42", "9007199254740993"], details: { count: 2, amount: "123.450" } }]
   * await nested.log();
   * ```
   * @param options - An optional object with configuration options:
   * @param options.columns - An array of column names to include in the result. If omitted, all columns will be included.
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).
   * @param options.limit - The maximum number of rows to return. Must be an integer greater than or equal to `0`.
   * @returns A promise that resolves to an array of objects, where each object represents a row in the table.
   * @category Getting Data
   */
  async getData(
    options: {
      columns?: string | string[];
      conditions?: string;
      limit?: number;
    } = {},
  ): Promise<
    {
      [key: string]: unknown;
    }[]
  > {
    return await getData(this, options);
  }

  /**
   * Streams the table rows one by one as an async iterator, without
   * materializing the whole table in memory. Values are converted to
   * JavaScript types the same way as `getData()`.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * The underlying DuckDB result is streamed chunk by chunk, so tables
   * larger than the available memory can be iterated. A `for await...of` loop
   * closes the stream automatically, even if you break early. Run other
   * queries on the same database after the loop ends.
   *
   * @example
   * ```ts
   * // Stream all rows
   * for await (const row of table.stream()) {
   *   console.log(row);
   * }
   * ```
   *
   * @example
   * ```ts
   * // Stream specific columns and rows
   * for await (const row of table.stream({ columns: "temperature", conditions: `temperature > 20` })) {
   *   console.log(row);
   * }
   * ```
   * @param options - An optional object with configuration options:
   * @param options.columns - The column name or an array of column names to include. If omitted, all columns are streamed.
   * @param options.conditions - A SQL `WHERE` clause condition to filter the rows.
   * @returns An async generator yielding one row object at a time.
   * @category Getting Data
   */
  stream(
    options: {
      columns?: string | string[];
      conditions?: string;
    } = {},
  ): AsyncGenerator<{ [key: string]: unknown }, void, undefined> {
    return stream(this, options);
  }

  /**
   * Returns the data from the table as a CSV string, optionally filtered by SQL conditions.
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   * Temporal values are first converted as they are in `getData()`, then
   * serialized using UTC date and timestamp text.
   *
   * @example
   * ```ts
   * // Get all data from the table as CSV
   * const allDataCSV = await table.getDataAsCSV();
   * console.log(allDataCSV);
   * ```
   *
   * @example
   * ```ts
   * // Get data filtered by a condition (using JS syntax or SQL syntax) as CSV
   * const booksDataCSV = await table.getDataAsCSV({ conditions: `category === 'Book'` });
   * console.log(booksDataCSV);
   * ```
   *
   * @example
   * ```ts
   * // Get data filtered by a condition and specific columns as CSV
   * const booksDataCSV = await table.getDataAsCSV({ columns: ["title", "author"], conditions: `category === 'Book'` });
   * console.log(booksDataCSV);
   * ```
   * @param options - An optional object with configuration options:
   * @param options.columns - An array of column names to include in the CSV. If omitted, all columns will be included.
   * @param options.conditions - The filtering conditions specified as a SQL `WHERE` clause (e.g., `"category = 'Book'"`).
   * @returns A promise that resolves to a CSV-formatted string representation of the table data.
   * @category Getting Data
   */
  async getDataAsCSV(
    options: {
      columns?: string | string[];
      conditions?: string;
    } = {},
  ): Promise<string> {
    const data = await this.getData(options);
    return csvFormat(data);
  }

  // GEOSPATIAL

  /**
   * Creates point geometries from latitude (y) and longitude (x) columns.
   *
   * @example
   * ```ts
   * // Create point geometries in a new 'geom' column using latitude (y) and longitude (x) columns.
   * // The resulting coordinates are ordered as [longitude, latitude], or [x, y].
   * // The projection is assumed to be EPSG:4326 (WGS84).
   * await table.createPoints("lat", "lon", "geom").log();
   * ```
   *
   * @example
   * ```ts
   * // Create point geometries from coordinates in a projected coordinate system
   * await table.createPoints("y", "x", "geom", { projection: "EPSG:3347" }).log();
   * ```
   * @param latColumn - The name of the column storing the latitude (y-coordinate) values.
   * @param lonColumn - The name of the column storing the longitude (x-coordinate) values.
   * @param newColumn - An unused column name for the point geometries.
   * @param options - An optional object with configuration options:
   * @param options.projection - The projection of the coordinates. Defaults to EPSG:4326 (WGS84), passed as `"EPSG:4326"`.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  createPoints(
    latColumn: string,
    lonColumn: string,
    newColumn: string,
    options: { projection?: string } = {},
  ): this {
    createPoints(this, latColumn, lonColumn, newColumn, options);
    return this;
  }

  /**
   * Adds a column with boolean values indicating the validity of geometries.
   *
   * @example
   * ```ts
   * // Check if geometries are valid and store results in a new 'isValid' column
   * // The method will automatically detect the geometry column.
   * await table.addGeoValidity("isValid").log();
   * ```
   *
   * @example
   * ```ts
   * // Check validity of geometries in a specific column named 'myGeom'
   * await table.addGeoValidity("isValidMyGeom", { column: "myGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the boolean results (`TRUE` for valid, `FALSE` for invalid) will be stored.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries to be checked. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addGeoValidity(newColumn: string, options: { column?: string } = {}): this {
    addGeoValidity(this, newColumn, options);
    return this;
  }

  /**
   * Adds a column with the number of vertices (points) in each geometry.
   *
   * @example
   * ```ts
   * // Add a new column 'vertexCount' with the number of vertices for each geometry
   * // The method will automatically detect the geometry column.
   * await table.addVertexCount("vertexCount").log();
   * ```
   *
   * @example
   * ```ts
   * // Add vertex counts for geometries in a specific column named 'myGeom'
   * await table.addVertexCount("myGeomVertices", { column: "myGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the vertex counts will be stored.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addVertexCount(newColumn: string, options: { column?: string } = {}): this {
    addVertexCount(this, newColumn, options);
    return this;
  }

  /**
   * Attempts to make invalid geometries valid without removing any vertices.
   *
   * @example
   * ```ts
   * // Fix invalid geometries in the default geometry column
   * await table.fixGeo().log();
   * ```
   *
   * @example
   * ```ts
   * // Fix invalid geometries in a specific column named 'myGeom'
   * await table.fixGeo("myGeom").log();
   * ```
   * @param column - The name of the column storing the geometries to be fixed. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  fixGeo(column?: string): this {
    fixGeo(this, column);
    return this;
  }

  /**
   * Adds a column with boolean values indicating whether geometries are closed (e.g., polygons) or open (e.g., linestrings).
   *
   * @example
   * ```ts
   * // Check if geometries are closed and store results in a new 'isClosed' column
   * await table.addGeoClosedStatus("isClosed").log();
   * ```
   *
   * @example
   * ```ts
   * // Check closed status of geometries in a specific column named 'boundaryGeom'
   * await table.addGeoClosedStatus("boundaryClosed", { column: "boundaryGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the boolean results (`TRUE` for closed, `FALSE` for open) will be stored.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addGeoClosedStatus(newColumn: string, options: { column?: string } = {}): this {
    addGeoClosedStatus(this, newColumn, options);
    return this;
  }

  /**
   * Adds a column with the geometry type (e.g., `"POINT"`, `"LINESTRING"`, `"POLYGON"`) for each geometry.
   *
   * @example
   * ```ts
   * // Add a new column 'geometryType' with the type of each geometry
   * await table.addGeoType("geometryType").log();
   * ```
   *
   * @example
   * ```ts
   * // Get the geometry type for geometries in a specific column named 'featureGeom'
   * await table.addGeoType("featureType", { column: "featureGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the geometry types will be stored.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addGeoType(newColumn: string, options: { column?: string } = {}): this {
    addGeoType(this, newColumn, options);
    return this;
  }

  /**
   * Flips the coordinate order of geometries in a specified column (e.g., from `[longitude (x), latitude (y)]` to `[latitude (y), longitude (x)]` or vice-versa).
   * **Warning:** This method should be used with caution as it directly manipulates coordinate order and can affect the accuracy of geospatial operations if not used correctly.
   *
   * @example
   * ```ts
   * // Flip coordinates in the default geometry column
   * await table.flipCoordinates().log();
   * ```
   *
   * @example
   * ```ts
   * // Flip coordinates in a specific column named 'myGeom'
   * await table.flipCoordinates("myGeom").log();
   * ```
   * @param column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  flipCoordinates(column?: string): this {
    flipCoordinates(this, column);
    return this;
  }

  /**
   * Moves EPSG:4326 point geometries to random locations within a maximum great-circle distance of their original positions.
   *
   * Points are sampled uniformly within the requested distance using the spherical direct geodesic (destination-point) formula and the same spherical Earth model as DuckDB's `ST_Distance_Sphere()`. This accounts for longitude scale changing with latitude. This method adds random jitter; it does not provide anonymization or differential privacy guarantees.
   *
   * This method supports only `POINT` geometries in `EPSG:4326`. Null and empty geometries are preserved.
   *
   * @example
   * ```ts
   * // Move every point by no more than 500 metres
   * await table.addGeoNoise(500).log();
   * ```
   *
   * @example
   * ```ts
   * // Separate duplicated points by up to 0.1 kilometres
   * await table.addGeoNoise(0.1, {
   *   column: "geom",
   *   unit: "km",
   *   onlyDuplicates: true,
   * }).log();
   * ```
   * @param maxDistance - The maximum great-circle displacement in the selected unit. Must be a finite number greater than or equal to `0` and no greater than half Earth's circumference.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the EPSG:4326 point geometry column. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.unit - The unit of `maxDistance`: `"m"` for metres or `"km"` for kilometres. Defaults to `"m"`.
   * @param options.onlyDuplicates - If `true`, moves only points whose complete original geometry occurs more than once in the selected geometry column. Every point in a duplicated group is moved. Defaults to `false`.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addGeoNoise(
    maxDistance: number,
    options: {
      column?: string;
      unit?: "m" | "km";
      onlyDuplicates?: boolean;
    } = {},
  ): this {
    addGeoNoise(this, maxDistance, options);
    return this;
  }

  /**
   * Reduces the precision of geometries in a specified column to a given number of decimal places.
   *
   * @example
   * ```ts
   * // Reduce the precision of geometries in the default column to 3 decimal places
   * await table.reducePrecision(3).log();
   * ```
   *
   * @example
   * ```ts
   * // Reduce the precision of geometries in a specific column named 'myGeom' to 2 decimal places
   * await table.reducePrecision(2, { column: "myGeom" }).log();
   * ```
   * @param decimals - The number of decimal places to keep in the coordinates of the geometries.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  reducePrecision(decimals: number, options: { column?: string } = {}): this {
    reducePrecision(this, decimals, options);
    return this;
  }

  /**
   * Reprojects the geometries in a specified column to another Spatial Reference System (SRS).
   *
   * @example
   * ```ts
   * // Reproject geometries in the default column to EPSG:3347 (NAD83/Statistics Canada Lambert)
   * await table.reproject("EPSG:3347").log();
   * ```
   *
   * @example
   * ```ts
   * // Reproject geometries in a specific column named 'myGeom' to EPSG:3347
   * await table.reproject("EPSG:3347", { column: "myGeom" }).log();
   * ```
   * @param crs - The target SRS (e.g., `"EPSG:3347"`, or `"EPSG:4326"` for EPSG:4326 (WGS84)).
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  reproject(crs: string, options: { column?: string } = {}): this {
    reproject(this, crs, options);
    return this;
  }

  /**
   * Computes the area of geometries in square meters (`"m2"`) or optionally square kilometers (`"km2"`).
   * The input geometry is assumed to be in EPSG:4326 (WGS84).
   *
   * @example
   * ```ts
   * // Compute the area of geometries in square meters and store in 'area_m2'
   * await table.area("area_m2").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the area of geometries in square kilometers and store in 'area_km2'
   * await table.area("area_km2", { unit: "km2" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute areas in square kilometers rounded to two decimal places
   * await table.area("area_km2", { unit: "km2", decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the area of geometries in a specific column named 'myGeom'
   * await table.area("myGeomArea", { column: "myGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the computed areas will be stored.
   * @param options - An optional object with configuration options:
   * @param options.unit - The unit for the computed area: `"m2"` (square meters) or `"km2"` (square kilometers). Defaults to `"m2"`.
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.decimals - The number of decimal places to round the computed areas. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  area(
    newColumn: string,
    options: {
      unit?: "m2" | "km2";
      column?: string;
      decimals?: number;
    } = {},
  ): this {
    area(this, newColumn, options);
    return this;
  }

  /**
   * Computes the length of line geometries in meters (`"m"`) or optionally kilometers (`"km"`).
   * The input geometry is assumed to be in EPSG:4326 (WGS84).
   *
   * @example
   * ```ts
   * // Compute the length of line geometries in meters and store in 'length_m'
   * await table.length("length_m").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the length of line geometries in kilometers and store in 'length_km'
   * await table.length("length_km", { unit: "km" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute lengths in kilometers rounded to two decimal places
   * await table.length("length_km", { unit: "km", decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the length of geometries in a specific column named 'routeGeom'
   * await table.length("routeLength", { column: "routeGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the computed lengths will be stored.
   * @param options - An optional object with configuration options:
   * @param options.unit - The unit for the computed length: `"m"` (meters) or `"km"` (kilometers). Defaults to `"m"`.
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.decimals - The number of decimal places to round the computed lengths. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  length(
    newColumn: string,
    options: {
      unit?: "m" | "km";
      column?: string;
      decimals?: number;
    } = {},
  ): this {
    length(this, newColumn, options);
    return this;
  }

  /**
   * Computes the perimeter of polygon geometries in meters (`"m"`) or optionally kilometers (`"km"`).
   * The input geometry is assumed to be in EPSG:4326 (WGS84).
   *
   * @example
   * ```ts
   * // Compute the perimeter of polygon geometries in meters and store in 'perimeter_m'
   * await table.perimeter("perimeter_m").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the perimeter of polygon geometries in kilometers and store in 'perimeter_km'
   * await table.perimeter("perimeter_km", { unit: "km" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute perimeters in kilometers rounded to two decimal places
   * await table.perimeter("perimeter_km", { unit: "km", decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the perimeter of geometries in a specific column named 'landParcelGeom'
   * await table.perimeter("landParcelPerimeter", { column: "landParcelGeom" }).log();
   * ```
   * @param newColumn - The name of the new column where the computed perimeters will be stored.
   * @param options - An optional object with configuration options:
   * @param options.unit - The unit for the computed perimeter: `"m"` (meters) or `"km"` (kilometers). Defaults to `"m"`.
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.decimals - The number of decimal places to round the computed perimeters. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  perimeter(
    newColumn: string,
    options: {
      unit?: "m" | "km";
      column?: string;
      decimals?: number;
    } = {},
  ): this {
    perimeter(this, newColumn, options);
    return this;
  }

  /**
   * Computes a buffer (a polygon representing a specified distance around a geometry) for geometries in a specified column.
   * The distance is in the Spatial Reference System (SRS) unit of the input geometries.
   *
   * @example
   * ```ts
   * // Create a buffer of 1 unit around geometries in the default column, storing results in 'bufferedGeom'
   * await table.buffer("bufferedGeom", 1).log();
   * ```
   *
   * @example
   * ```ts
   * // Create a buffer of 10 units around geometries in a specific column named 'pointsGeom'
   * await table.buffer("pointsBuffer", 10, { column: "pointsGeom" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Replace the original geometry explicitly after computing the buffer.
   * await table.buffer("buffered", 10, { column: "geom" })
   *   .removeColumns("geom")
   *   .renameColumns({ buffered: "geom" })
   *   .log();
   * ```
   * @param newColumn - An unused column name for the buffered geometries.
   * @param distance - The distance for the buffer. This value is in the units of the geometry's SRS.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  buffer(newColumn: string, distance: number, options: { column?: string } = {}): this {
    buffer(this, newColumn, distance, options);
    return this;
  }

  /**
   * Merges the data of this table (considered the left table) with another table (the right table) based on a spatial relationship.
   * Note that the order of rows in the returned data is not guaranteed to be the same as in the original tables.
   * When both selected geometries have the same name and both are kept, the right geometry gets the capitalized right table name as a suffix. All retained names, including this generated name, must be distinct, ignoring ASCII case.
   *
   * @example
   * ```ts
   * // Merge data based on intersecting geometries, overwriting tableA
   * await tableA.joinGeo(tableB, "intersect").log();
   * ```
   *
   * @example
   * ```ts
   * // Merge data where geometries in tableA are inside geometries in tableB
   * await tableA.joinGeo(tableB, "inside").log();
   * ```
   *
   * @example
   * ```ts
   * // Join using both geometries without copying them into the result
   * await tableA.joinGeo(tableB, "intersect", {
   *   excludeLeftGeometry: true,
   *   excludeRightGeometry: true,
   * }).log();
   * ```
   *
   * @example
   * ```ts
   * // Merge data where geometries in tableA are within 10 units (SRS) of geometries in tableB
   * await tableA.joinGeo(tableB, "withinDistance", { distance: 10 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Join EPSG:4326 points less than 10 kilometres (10,000 metres) apart.
   * await tableA.joinGeo(tableB, "withinDistance", { distance: 10_000, distanceMethod: "haversine" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Merge data with specific geometry columns and an inner join type, storing results in a new table
   * const tableC = await tableA.joinGeo(tableB, "intersect", {
   *   leftColumn: "geometriesA",
   *   rightColumn: "geometriesB",
   *   type: "inner",
   *   outputTable: true,
   * }).log();
   * ```
   * @param rightTable - The SimpleTable instance to be joined with this table.
   * @param method - Use `"intersect"` for geometries that share a point, `"inside"` when the right geometry covers the left geometry, or `"withinDistance"` for geometries within the specified distance.
   * @param options - An optional object with configuration options:
   * @param options.leftColumn - The name of the column storing geometries in the left table (this table). If omitted, the method attempts to find one.
   * @param options.rightColumn - The name of the column storing geometries in the right table. If omitted, the method attempts to find one.
   * @param options.type - The join type (`"inner"`, `"left"`, `"right"`, or `"full"`). Defaults to `"left"`.
   * @param options.distance - Required if `method` is `"withinDistance"`. The target distance for the spatial join. The unit depends on `distanceMethod`.
   * @param options.distanceMethod - The method for distance calculations: `"srs"` (default, uses the SRS unit), `"haversine"` (uses meters, requires EPSG:4326 (WGS84) input), or `"spheroid"` (uses meters, requires EPSG:4326 (WGS84) input, most accurate but slowest).
   * @param options.excludeLeftGeometry - Whether to exclude the selected `leftColumn` geometry from the result. Defaults to `false`.
   * @param options.excludeRightGeometry - Whether to exclude the selected `rightColumn` geometry from the result. Defaults to `false`.
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the spatially joined data (either the current table or a new table), so methods can be chained.
   * @category Geospatial
   */
  joinGeo(
    rightTable: SimpleTable,
    method: "intersect" | "inside" | "withinDistance",
    options: {
      leftColumn?: string;
      rightColumn?: string;
      type?: "inner" | "left" | "right" | "full";
      distance?: number;
      distanceMethod?: "srs" | "haversine" | "spheroid";
      excludeLeftGeometry?: boolean;
      excludeRightGeometry?: boolean;
      outputTable?: string | boolean;
    } = {},
  ): this {
    options = { ...options };
    if (options.outputTable === true) {
      options.outputTable = `table${this.sdb.tableIncrement}`;
      this.sdb.tableIncrement += 1;
    }
    return joinGeo(this, method, rightTable, options) as this;
  }

  /**
   * Computes the intersection of two sets of geometries, creating new geometries where they overlap.
   *
   * @example
   * ```ts
   * // Compute the intersection of geometries in 'geomA' and 'geomB' columns, storing results in 'intersectGeom'
   * await table.intersection("geomA", "geomB", "intersectGeom").log();
   * ```
   * @param column1 - The name of the first column storing geometries.
   * @param column2 - The name of the second column storing geometries. Both columns must have the same projection.
   * @param newColumn - An unused column name for the computed intersection geometries.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  intersection(column1: string, column2: string, newColumn: string): this {
    intersection(this, column1, column2, newColumn);
    return this;
  }

  /**
   * Computes the geometric difference between two geometries, returning the portion of the first geometry that does not intersect the second.
   *
   * @example
   * ```ts
   * // Subtract 'geomB' from 'geomA', storing the result in 'geomA_minus_geomB'
   * await table.difference("geomA", "geomB", "geomA_minus_geomB").log();
   * ```
   * @param column1 - The name of the column storing the geometries from which the second geometries will be subtracted.
   * @param column2 - The name of the column storing the geometries to subtract. Both columns must have the same projection.
   * @param newColumn - An unused column name for the geometric differences.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  difference(column1: string, column2: string, newColumn: string): this {
    difference(this, column1, column2, newColumn);
    return this;
  }

  /**
   * Fills holes in polygon geometries.
   *
   * @example
   * ```ts
   * // Fill holes in geometries in the default geometry column
   * await table.fillHoles().log();
   * ```
   *
   * @example
   * ```ts
   * // Fill holes in geometries in a specific column named 'polygonGeom'
   * await table.fillHoles("polygonGeom").log();
   * ```
   * @param column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  fillHoles(column?: string): this {
    fillHoles(this, column);
    return this;
  }

  /**
   * Returns `TRUE` if two geometries intersect (overlap in any way), and `FALSE` otherwise.
   *
   * @example
   * ```ts
   * // Check if geometries in 'geomA' and 'geomB' intersect, storing results in 'doIntersect'
   * await table.intersects("geomA", "geomB", "doIntersect").log();
   * ```
   * @param column1 - The name of the first column storing geometries.
   * @param column2 - The name of the second column storing geometries. Both columns must have the same projection.
   * @param newColumn - The name of the new column where the boolean results (`TRUE` for intersection, `FALSE` otherwise) will be stored.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  intersects(column1: string, column2: string, newColumn: string): this {
    intersects(this, column1, column2, newColumn);
    return this;
  }

  /**
   * Returns `TRUE` if every point of a geometry in `column` is covered by a geometry in `containerColumn`, including their boundaries, and `FALSE` otherwise.
   *
   * @example
   * ```ts
   * // Check if geometries in 'pointGeom' are covered by 'polygonGeom', storing results in 'isCovered'
   * await table.coveredBy("pointGeom", "polygonGeom", "isCovered").log();
   * ```
   * @param column - The name of the column storing the geometries to be tested for containment.
   * @param containerColumn - The name of the column storing the geometries to be tested as containers. Both columns must have the same projection.
   * @param newColumn - The name of the new column where the boolean results (`TRUE` when covered, `FALSE` otherwise) will be stored.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  coveredBy(column: string, containerColumn: string, newColumn: string): this {
    coveredBy(this, column, containerColumn, newColumn);
    return this;
  }

  /**
   * Computes the union of two geometries, creating a new geometry that represents the merged area of both.
   *
   * @example
   * ```ts
   * // Compute the union of geometries in 'geomA' and 'geomB', storing results in 'unionGeom'
   * await table.union("geomA", "geomB", "unionGeom").log();
   * ```
   * @param column1 - The name of the first column storing geometries.
   * @param column2 - The name of the second column storing geometries. Both columns must have the same projection.
   * @param newColumn - An unused column name for the computed union geometries.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  union(column1: string, column2: string, newColumn: string): this {
    union(this, column1, column2, newColumn);
    return this;
  }

  /**
   * Extracts the latitude (y) and longitude (x) coordinates from point geometries.
   * The input geometry is assumed to be in EPSG:4326 (WGS84).
   * Choose two distinct names that do not already exist in the table.
   *
   * @example
   * ```ts
   * // Extract latitude (y) and longitude (x) from 'geom' into new 'lat' and 'lon' columns.
   * await table.extractLatLon("geom", "lat", "lon").log();
   * ```
   * @param column - The name of the column storing the point geometries.
   * @param latColumn - The name of the new column where the extracted latitude (y-coordinate) values will be stored.
   * @param lonColumn - The name of the new column where the extracted longitude (x-coordinate) values will be stored.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  extractLatLon(column: string, latColumn: string, lonColumn: string): this {
    extractLatLon(this, column, latColumn, lonColumn);
    return this;
  }

  /**
   * Simplifies polygons and multipolygons while preserving their coverage and geometry types. A higher tolerance results in more significant simplification.
   *
   * @example
   * ```ts
   * // Simplify geometries in the default column with a tolerance of 0.1
   * await table.simplify(0.1).log();
   * ```
   *
   * @example
   * ```ts
   * // Simplify geometries in 'myGeom' column, preserving the boundary
   * await table.simplify(0.05, { column: "myGeom", simplifyBoundary: false }).log();
   * ```
   * @param tolerance - A numeric value representing the simplification tolerance. A higher value leads to greater simplification.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.simplifyBoundary - If `true` (default), the boundary of the geometries will also be simplified. If `false`, only the interior of the geometries will be simplified, preserving the original boundary.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  simplify(tolerance: number, options: { column?: string; simplifyBoundary?: boolean } = {}): this {
    simplify(this, tolerance, options);
    return this;
  }

  /**
   * Computes the centroid of geometries.
   * The values are returned in the SRS unit of the input geometries.
   *
   * @example
   * ```ts
   * // Compute the centroid of geometries in the default column, storing results in 'centerPoint'
   * await table.centroid("centerPoint").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute the centroid of geometries in a specific column named 'areaGeom'
   * await table.centroid("areaCentroid", { column: "areaGeom" }).log();
   * ```
   * @param newColumn - An unused column name for the computed centroid geometries.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  centroid(newColumn: string, options: { column?: string } = {}): this {
    centroid(this, newColumn, options);
    return this;
  }

  /**
   * Generates a random point within the geometries of a specified column.
   *
   * @example
   * ```ts
   * // Generate a random point for each geometry in the default column, trying 100 points
   * await table.randomPoint("randomPoint", 100).log();
   * ```
   *
   * @example
   * ```ts
   * // Generate a random point for each geometry in a specific column named 'areaGeom', trying 50 points
   * await table.randomPoint("pointInArea", 50, { column: "areaGeom" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Generate a random point for each geometry, but don't throw if some points cannot be generated
   * await table.randomPoint("pointInArea", 1, { strict: false }).log();
   * ```
   * @param newColumn - An unused column name for the random points.
   * @param tries - The number of points to generate within the bounding box of each geometry to find one that is within the geometry itself.
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries within which the random points will be generated. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.strict - If `false`, the method will not throw an error if some points cannot be generated. Corresponding rows will have `NULL` in the new column. Defaults to `true`.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  randomPoint(
    newColumn: string,
    tries: number,
    options: { column?: string; strict?: boolean } = {},
  ): this {
    randomPoint(this, newColumn, tries, options);
    return this;
  }

  /**
   * Computes the distance between geometries in two specified columns.
   * By default, the distance is calculated in the Spatial Reference System (SRS) unit of the input geometries.
   * You can optionally specify `"spheroid"` or `"haversine"` methods to get results in meters or kilometers.
   * If using `"spheroid"` or `"haversine"`, the input geometries must be in EPSG:4326 (WGS84).
   *
   * @example
   * ```ts
   * // Compute distance between 'geomA' and 'geomB' in SRS units, store in 'distance_srs'
   * await table.distance("geomA", "geomB", "distance_srs").log();
   * ```
   *
   * @example
   * ```ts
   * // Compute Haversine distance in meters between 'point1' and 'point2', store in 'distance_m'
   * // Input geometries must be in EPSG:4326 (WGS84).
   * await table.distance("point1", "point2", "distance_m", { method: "haversine" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute Haversine distance in kilometers, rounded to 2 decimal places
   * // Input geometries must be in EPSG:4326 (WGS84).
   * await table.distance("point1", "point2", "distance_km", { method: "haversine", unit: "km", decimals: 2 }).log();
   * ```
   *
   * @example
   * ```ts
   * // Compute Spheroid distance in kilometers
   * // Input geometries must be in EPSG:4326 (WGS84).
   * await table.distance("area1", "area2", "distance_spheroid_km", { method: "spheroid", unit: "km" }).log();
   * ```
   * @param column1 - The name of the first column storing geometries.
   * @param column2 - The name of the second column storing geometries.
   * @param newColumn - The name of the new column where the computed distances will be stored.
   * @param options - An optional object with configuration options:
   * @param options.method - The method to use for distance calculations: `"srs"` (default, uses SRS unit), `"haversine"` (meters, requires EPSG:4326 (WGS84)), or `"spheroid"` (meters, requires EPSG:4326 (WGS84), most accurate but slowest).
   * @param options.unit - If `method` is `"spheroid"` or `"haversine"`, you can choose between `"m"` (meters, default) or `"km"` (kilometers).
   * @param options.decimals - The number of decimal places to round the distance values. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  distance(
    column1: string,
    column2: string,
    newColumn: string,
    options: {
      unit?: "m" | "km";
      method?: "srs" | "haversine" | "spheroid";
      decimals?: number;
    } = {},
  ): this {
    distance(this, column1, column2, newColumn, options);
    return this;
  }

  /**
   * Unnests geometries recursively, transforming multi-part geometries (e.g., MultiPolygon) into individual single-part geometries (e.g., Polygon).
   * The parts keep the original geometry column name. Each part retains the other values from its row.
   *
   * @example
   * ```ts
   * // Unnest geometries in the default column
   * await table.unnestGeo().log();
   * ```
   *
   * @example
   * ```ts
   * // Unnest geometries in a specific column named 'multiGeom'
   * await table.unnestGeo("multiGeom").log();
   * ```
   * @param column - The name of the column storing the geometries to be unnested. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  unnestGeo(column?: string): this {
    unnestGeo(this, column);
    return this;
  }

  /**
   * Adds the bounding box coordinates of geometries in a specified column as four new columns: `minLon`, `minLat`, `maxLon`, and `maxLat`.
   * All four names must be available. Rename or remove any existing columns with these names first.
   *
   * @example
   * ```ts
   * // Compute the bounding box for geometries in the default column
   * await table.addBoundingBox().log();
   * // The table now has minLon, minLat, maxLon, and maxLat columns.
   * ```
   *
   * @example
   * ```ts
   * // Compute the bounding box for geometries in 'geom' column and round coordinates to 2 decimal places
   * await table.addBoundingBox({ column: "geom", decimals: 2 }).log();
   * // The table now has minLon, minLat, maxLon, and maxLat columns with values rounded to 2 decimal places.
   * ```
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries for which the bounding box will be computed. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.decimals - The number of decimal places to round the bounding box coordinates. Defaults to `undefined` (no rounding).
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  addBoundingBox(
    options: {
      column?: string;
      decimals?: number;
    } = {},
  ): this {
    addBoundingBox(this, options);
    return this;
  }

  /**
   * Aggregates geometries in a specified column based on a chosen aggregation method.
   * Each grouping column must be distinct from the other grouping columns and from the geometry column.
   *
   * @example
   * ```ts
   * // Aggregate all geometries in the default column into a single union geometry
   * await table.aggregateGeo("union").log();
   * ```
   *
   * @example
   * ```ts
   * // Aggregate geometries by 'country' and compute their union
   * await table.aggregateGeo("union", { by: "country" }).log();
   * ```
   *
   * @example
   * ```ts
   * // Aggregate geometries in 'regions' column into their intersection, storing results in a new table
   * const intersectionTable = await table.aggregateGeo("intersection", { column: "regions", outputTable: true }).log();
   * ```
   * @param method - The aggregation method to apply: `"union"` (combines all geometries into a single multi-geometry) or `"intersection"` (computes the intersection of all geometries).
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries to be aggregated. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.by - The column name or an array of column names to group by. Geometries are aggregated independently within each group.
   * @param options.outputTable - If `true`, the results will be stored in a new table with a generated name. If a string, it will be used as the name for the new table. If `false` or omitted, the current table will be overwritten. Defaults to `false`.
   * @returns A table instance containing the aggregated geometries (either the current table or a new table), so methods can be chained.
   * @category Geospatial
   */
  aggregateGeo(
    method: "union" | "intersection",
    options: {
      column?: string;
      by?: string | string[];
      outputTable?: string | boolean;
    } = {},
  ): this {
    return aggregateGeo(this, method, options) as this;
  }

  /**
   * Transforms closed linestring geometries into polygon geometries.
   *
   * @example
   * ```ts
   * // Transform closed linestrings in the default geometry column into polygons
   * await table.linesToPolygons().log();
   * ```
   *
   * @example
   * ```ts
   * // Transform closed linestrings in a specific column named 'routeLines' into polygons
   * await table.linesToPolygons("routeLines").log();
   * ```
   * @param column - The name of the column storing the linestring geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @returns The table, so methods can be chained.
   * @category Geospatial
   */
  linesToPolygons(column?: string): this {
    linesToPolygons(this, column);
    return this;
  }

  /**
   * Returns the bounding box of geometries in `[minLon, minLat, maxLon, maxLat]` order.
   * By default, the method will try to find the column with the geometries. The input geometry is assumed to be in EPSG:4326 (WGS84).
   *
   * @example
   * ```ts
   * // Get the bounding box of geometries in the default column
   * const bbox = await table.getBoundingBox();
   * console.log(bbox); // e.g., [-75.0, 45.0, -73.0, 46.0]
   * ```
   *
   * @example
   * ```ts
   * const areaBbox = await table.getBoundingBox("areaGeom", { decimals: 2 });
   * console.log(areaBbox);
   * ```
   * @param column - The name of the column storing geometries. If omitted, the method will automatically attempt to find a geometry column.
   * @param options.decimals - Nonnegative decimal places for the coordinates. Defaults to no rounding.
   * @returns A promise that resolves to an array `[minLon, minLat, maxLon, maxLat]` representing the bounding box.
   * @category Geospatial
   */
  async getBoundingBox(
    column?: string,
    options: { decimals?: number } = {},
  ): Promise<[number, number, number, number]> {
    return await getBoundingBox(this, column, options);
  }

  /**
   * Returns the table's geospatial data as a GeoJSON FeatureCollection.
   * Each row becomes a Feature: the selected geometry column becomes its geometry,
   * and the remaining columns become its properties.
   * If the table has multiple geometry columns, you must specify which one to use.
   *
   * @example
   * ```ts
   * // Get GeoJSON data from the default geometry column
   * const geojson = await table.getGeoData();
   * console.log(geojson);
   * ```
   *
   * @example
   * ```ts
   * // Get GeoJSON data from a specific geometry column named 'myGeometries'
   * const myGeomJson = await table.getGeoData({ column: "myGeometries" });
   * console.log(myGeomJson);
   * ```
   *
   * @example
   * ```ts
   * // Get GeoJSON data and rewind polygon coordinates for D3.js compatibility
   * const rewoundGeojson = await table.getGeoData({ rewind: true });
   * console.log(rewoundGeojson);
   * ```
   * @param options - An optional object with configuration options:
   * @param options.column - The name of the column storing the geometries. If omitted, the table must have exactly one geometry column, which will be selected automatically.
   * @param options.rewind - If `true`, rewinds the coordinates of polygons to follow the spherical winding order (important for D3.js). Defaults to `false`.
   * @returns A promise that resolves to a GeoJSON object representing the table's geospatial data.
   * @category Getting Data
   */
  async getGeoData(options: { column?: string; rewind?: boolean } = {}): Promise<{
    type: string;
    features: unknown[];
  }> {
    let column = options.column;
    if (column === undefined) {
      column = await findGeoColumn(this, "getGeoData()");
    }

    return await getGeoData(this, column, options);
  }

  /**
   * Writes the table's data to a file in various formats (CSV, JSON, Parquet, DuckDB, SQLite).
   * Tables with geometry columns must use `writeGeoData()` instead.
   * If the specified path does not exist, it will be created.
   * In CSV files, `NULL` values become empty fields, while numeric zero remains numeric (e.g., `0.0`).
   * DuckDB files use the latest storage format supported by the bundled DuckDB version.
   *
   * When a single writer overwrites an existing local CSV, the previous file
   * stays in place until the new export succeeds.
   *
   * @example
   * ```ts
   * // Write data to a CSV file
   * await table.writeData("./output.csv");
   * ```
   *
   * @example
   * ```ts
   * // Write data to a JSON file with GZIP compression.
   * // The output file will be named output.json.gz.
   * await table.writeData("./output.json", { compression: true });
   * ```
   *
   * @example
   * ```ts
   * // Write data to a Parquet file
   * await table.writeData("./output.parquet");
   * ```
   *
   * @example
   * ```ts
   * // Write data to a DuckDB database file
   * await table.writeData("./my_database.db");
   * ```
   *
   * @example
   * ```ts
   * // Write data to a SQLite database file
   * await table.writeData("./my_database.sqlite");
   * ```
   *
   * @example
   * ```ts
   * // Write JSON data with dates formatted as ISO strings
   * await table.writeData("./output_dates.json", { formatDates: true });
   * ```
   * @param file - The absolute path to the output file (e.g., `"./output.csv"`, `"./output.json"`).
   * @param options - An optional object with configuration options:
   * @param options.compression - A boolean indicating whether to compress the output file. If `true`, CSV and JSON files will be compressed with GZIP, while Parquet files will use ZSTD. Defaults to `false`.
   * @param options.dataAsArrays - For JSON files only. If `true`, JSON files are written as a single object with arrays for each column (e.g., `{ "col1": [v1, v2], "col2": [v3, v4] }`) instead of an array of objects. This can reduce file size for web projects. You can use the `arraysToData` function from the [journalism-format library](https://nshiab.github.io/journalism-format/functions/arraysToData.html) to convert it back.
   * @param options.formatDates - For CSV and JSON files only. If `true`, date and timestamp columns will be formatted as ISO 8601 strings (e.g., `"2025-01-01T01:00:00.000Z"`). Defaults to `false`.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category File Operations
   */
  async writeData(
    file: string,
    options: {
      compression?: boolean;
      dataAsArrays?: boolean;
      formatDates?: boolean;
    } = {},
  ): Promise<this> {
    await writeData(this, file, options);
    return this;
  }

  /**
   * Writes the table's geospatial data to a file in GeoJSON, GeoParquet, or Shapefile format.
   * If the specified path does not exist, it will be created.
   *
   * @example
   * ```ts
   * // Write geospatial data to a GeoJSON file
   * await table.writeGeoData("./output.geojson");
   * ```
   *
   * @example
   * ```ts
   * // Write geospatial data to a ZSTD-compressed GeoParquet file
   * await table.writeGeoData("./output.geoparquet", { compression: true });
   * ```
   *
   * @example
   * ```ts
   * // Write geospatial data to a Shapefile with all relevant files  in the same folder
   * await table.writeGeoData("./shapefile-folder/output.shp");
   * ```
   *
   * @example
   * ```ts
   * // Write a Shapefile and its related files to output.shp.zip
   * await table.writeGeoData("./output.shp.zip");
   * ```
   *
   * @example
   * ```ts
   * // Write GeoJSON with specific precision and metadata
   * await table.writeGeoData("./output_high_precision.geojson", {
   *   precision: 6,
   *   metadata: { source: "SimpleDataAnalysis" },
   * });
   * ```
   * @param file - The absolute path to the output file (e.g., `"./output.geojson"`, `"./output.geoparquet"`, `"./shapefile-folder/output.shp"`, `"./output.shp.zip"`). A `.shp.zip` extension writes a ZIP archive using fast DEFLATE compression. Creating the archive temporarily requires enough disk space for both the uncompressed Shapefile and the ZIP, and ZIP archives are limited to 4 GB.
   * @param options - An optional object with configuration options:
   * @param options.precision - For GeoJSON, the maximum number of figures after the decimal separator to write in coordinates. Defaults to `undefined` (full precision).
   * @param options.compression - For GeoParquet, if `true`, uses ZSTD compression; otherwise, uses DuckDB's default SNAPPY compression. SNAPPY prioritizes faster compression, while ZSTD typically produces smaller files but takes longer to write. Read performance depends on the data and storage because smaller files can reduce I/O. This option is not supported for GeoJSON or Shapefiles. Defaults to `false`.
   * @param options.rewind - For GeoJSON, if `true`, rewinds the coordinates of polygons to follow the right-hand rule (RFC 7946). Defaults to `false`.
   * @param options.metadata - For GeoJSON, an object to be added as top-level metadata to the GeoJSON output.
   * @param options.formatDates - For GeoJSON, if `true`, formats date and timestamp columns to ISO 8601 strings. Defaults to `false`.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category File Operations
   */
  async writeGeoData(
    file: string,
    options: {
      precision?: number;
      compression?: boolean;
      rewind?: boolean;
      metadata?: unknown;
      formatDates?: boolean;
    } = {},
  ): Promise<this> {
    await writeGeoData(this, file, options);
    return this;
  }

  /**
   * Caches the results of computations in `./.sda-cache`.
   * You should add `./.sda-cache` to your `.gitignore` file.
   *
   * Callback code and function/class inputs ignore comments, indentation, and
   * line wrapping where safe.
   *
   * `cache()` automatically tracks whether earlier SDA operations changed the
   * table. It also tracks existing tables read through `SimpleTable` methods,
   * including those opened with `getTable()` inside `compute`. A change to any
   * tracked table invalidates the cached step. Tables created inside `compute`
   * are part of the computation itself and are not dependencies.
   *
   * Inside `compute`, you may modify the table being cached and create or
   * modify temporary tables, provided you remove them before the callback
   * finishes. Other tables that already existed may be read but not modified,
   * renamed, or removed. `customQuery()` bypasses enforcement of these rules.
   *
   * `SimpleDB.customQuery()` bypasses this tracking. Reading or changing a
   * table with `customQuery()` can therefore return stale cached data. Include
   * a value that identifies the custom query's dependencies in `options.inputs`
   * (such as a table content hash), or use tracked `SimpleTable` methods.
   *
   * Cache entries are stored as DuckDB database files. Full-text search (FTS)
   * indexes are persisted in the cache file and restored directly on a cache
   * hit. Vector similarity search (VSS/HNSW) indexes are not persisted in the
   * cache file; their definitions are stored as metadata and used to rebuild
   * the indexes on every cache hit. If loading the entry or restoring its
   * indexes fails, the computation runs again and replaces the cache entry.
   *
   * @example
   * ```ts
   * // Computations are re-run if the callback changes or earlier operations modify the table
   * const sdb = new SimpleDB();
   * const items = await sdb.newTable("items").cache((table) => {
   *   table
   *     .loadData("items.csv")
   *     .summarize({
   *       columns: "price",
   *       by: "department",
   *       stats: ["min", "max", "mean"],
   *     });
   * });
   * await items.log();
   *
   * // It's important to call close() on the SimpleDB instance to clean up the cache.
   * // This prevents the cache from growing indefinitely.
   * await sdb.close();
   * ```
   *
   * @example
   * ```ts
   * // Cache with a Time-To-Live (TTL) of 60 seconds
   * // The computations will be re-run if the cached data is older than 1 minute, the callback changes, or the table changes.
   * const sdb = new SimpleDB();
   * const table = await sdb.newTable().cache((table) => {
   *   table
   *     .loadData("items.csv")
   *     .summarize({
   *       columns: "price",
   *       by: "department",
   *       stats: ["min", "max", "mean"],
   *     });
   * }, { ttl: 60 });
   * await table.log();
   *
   * await sdb.close();
   * ```
   *
   * @example
   * ```ts
   * // Enable verbose logging for cache operations via SimpleDB instance
   * const sdb = new SimpleDB({ cacheVerbose: true });
   * const table = await sdb.newTable().cache((table) => {
   *   table
   *     .loadData("items.csv")
   *     .summarize({
   *       columns: "price",
   *       by: "department",
   *       stats: ["min", "max", "mean"],
   *     });
   * });
   * await table.log();
   *
   * await sdb.close();
   * ```
   *
   * @example
   * ```ts
   * // Read-only table dependencies are tracked automatically. Other captured values go in inputs.
   * const year = 2026;
   * const summary = await sdb.newTable("summary").cache(async (table) => {
   *   table.loadArray(
   *     await fires.getData({ conditions: `year = ${year}` }),
   *   );
   * }, { inputs: [year] });
   * await summary.log();
   * ```
   * @param compute - A function wrapping the computations to be cached. It receives the table on which `cache()` was called. This function will be executed on the first run or if the cached data is invalid/expired.
   * @param options - An optional object with configuration options:
   * @param options.inputs - An ordered array of additional values captured by `compute` that affect its result. Each position is compared structurally across runs, so adding, removing, moving, or changing an input invalidates the cache. Functions and class constructors are compared by source. `SimpleTable` dependencies read by `compute` are tracked automatically, and the table being cached is already tracked, so neither needs to be included here.
   * @param options.ttl - Cache lifetime in seconds. Omit for no expiration, use `0` to refresh the matching cache entry immediately, or provide a positive value to refresh once the entry reaches that age. The cache is also invalidated when the `compute` function, the table, or an input changes.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category Caching
   */
  async cache(
    compute: (table: this) => void | Promise<void>,
    options: {
      inputs?: readonly unknown[];
      ttl?: number;
    } = {},
  ): Promise<this> {
    await cache(this, compute, { ...options, verbose: this.sdb.cacheVerbose });
    return this;
  }

  /**
   * Logs up to a specified number of rows from the table to the console. By default, the first 10 rows are logged.
   * You can optionally log the column types and filter the data based on conditions.
   * The footer reports the total number of matching rows and, only when some rows
   * are omitted, the number actually shown (for example, `100 rows in total / showing 15 rows`).
   * SQL dates and timestamps retain their native precision for display, including
   * temporal infinities. Lists and objects are stringified using the same nested
   * representations as `getData()`, then truncated according to `charsToLog`.
   * Unsafe top-level large integers throw, just as with `getData()`.
   * Type annotations describe the SQL type and the JavaScript extraction type
   * before display formatting; nulls do not determine the column's annotation.
   * Colors reflect the SQL value's meaning, so exact decimal strings use numeric
   * coloring. Column width is independent of the content truncation budget.
   *
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Log the first 10 rows (default behavior)
   * await table.log();
   * ```
   *
   * @example
   * ```ts
   * // Log the first 50 rows
   * await table.log(50);
   * ```
   *
   * @example
   * ```ts
   * // Log all rows
   * await table.log("all");
   * ```
   *
   * @example
   * ```ts
   * // Log the first 20 rows and include column types
   * await table.log({ count: 20, types: true });
   * ```
   *
   * @example
   * ```ts
   * // Log rows where 'status' is 'active' (using JS syntax for conditions)
   * await table.log({ conditions: `status === 'active'` });
   * ```
   * @param options - Either the number of rows to log (a specific number or `"all"`) or an object with configuration options:
   * @param options.count - The maximum number of rows to log. Defaults to 10 or the value set in the SimpleDB instance. Use `"all"` to log all rows.
   * @param options.types - Whether to log the column types along with the data. Defaults to the value set in the SimpleDB instance.
   * @param options.conditions - A SQL `WHERE` clause condition to filter the data before logging. Defaults to no condition.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category Logging
   */
  async log(
    options:
      | "all"
      | number
      | {
          count?: number | "all";
          types?: boolean;
          conditions?: string;
        } = {},
  ): Promise<this> {
    await log(this, options);
    return this;
  }

  /**
   * Generates and logs a histogram of a numeric column to the console.
   *
   * @example
   * // Basic histogram of the 'temperature' column
   * ```typescript
   * await table.logHistogram("temperature")
   * ```
   *
   * @example
   * // Histogram with 20 bins and custom label formatting
   * ```typescript
   * await table.logHistogram("age", {
   *   bins: 20,
   *   formatLabels: (min, max) => `${min}-${max} years`,
   * });
   * ```
   * @param values - The name of the numeric column for which to generate the histogram.
   * @param options - An optional object with configuration options:
   * @param options.bins - The number of bins (intervals) to use for the histogram. Defaults to 10.
   * @param options.formatLabels - A function to format the labels for the histogram bins. It receives the lower and upper bounds of each bin as arguments.
   * @param options.compact - If `true`, the histogram will be displayed in a more compact format. Defaults to `false`.
   * @param options.width - The maximum width of the histogram bars in characters.
   * @returns A promise that resolves when the histogram has been logged to the console.
   * @category Dataviz
   */
  /**
   * Logs descriptive information about the columns in the table to the console. This includes details such as data types, number of null values, and number of distinct values for each column.
   * It internally calls the `getDescription` method to retrieve the descriptive statistics.
   *
   * @example
   * ```ts
   * // Log descriptive information for all columns in the table
   * await table.logDescription();
   * ```
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category Logging
   */
  async logDescription(): Promise<this> {
    await this.run();
    if (this.connection === undefined || !(await this.sdb.hasTable(this.name))) {
      console.log(`\nTable ${this.name}: no data`);
    } else {
      console.log(`\nTable ${this.name}:`);
      logData(null, await getDescription(this), this.charsToLog);
    }
    return this;
  }

  /**
   * Retrieves the projection of a specified geospatial column.
   *
   * @example
   * ```ts
   * // Get the projection of the 'geom' column
   * const projection = await table.getProjection("geom");
   * ```
   * @param column - The name of the geospatial column for which to retrieve the projection.
   * @returns A promise that resolves to the projection of the specified column.
   * @category Geospatial
   */
  async getProjection(column: string): Promise<string> {
    const res = (
      (await this.sdb.customQuery(
        `SELECT ST_CRS(${quoteIdentifier(column)}) AS proj FROM ${quoteIdentifier(
          this.name,
        )} LIMIT 1;`,
        { returnData: true },
      )) as { proj: string | null }[]
    )[0];
    const proj = res && res.proj !== "null" ? res.proj : null;

    return `GEOMETRY${proj ? `('${proj}')` : ""}`;
  }

  /**
   * Logs the projections of the geospatial data (if any) to the console.
   *
   * @example
   * ```ts
   * // Log the geospatial projections of the table
   * await table.logProjections();
   * ```
   * @returns A promise that resolves to the SimpleTable instance after logging the projections.
   * @category Logging
   */
  async logProjections(): Promise<this> {
    console.log(`\nTable ${this.name} projections:`);
    const types = await this.getTypes();
    const geoColumns = Object.entries(types)
      .filter(([, type]) => type.toLowerCase().includes("geometry"))
      .map(([column]) => column);

    if (geoColumns.length === 0) {
      console.log("No geometry columns found.");
    } else {
      for (const column of geoColumns) {
        const projection = types[column];
        console.log(`- Column ${quoteIdentifier(column)}: ${projection}`);
      }
    }

    return this;
  }

  /**
   * Logs the types of all columns in the table to the console.
   *
   * @example
   * ```ts
   * // Log the data types of all columns in the table
   * await table.logTypes();
   * ```
   * @returns A promise that resolves to the SimpleTable instance after logging the column types.
   * @category Logging
   */
  async logTypes(): Promise<this> {
    console.log(`\nTable ${this.name} types:`);
    console.log(await this.getTypes());
    return this;
  }

  /**
   * Logs a column's sorted unique values as an array without modifying the table.
   * If your terminal's runtime truncates the array, use `stringify` to see every value.
   * Pass an array of column names to display unique combinations as a table with
   * the same options and defaults as `log()` instead.
   *
   * @example
   * ```ts
   * // Logs unique values for the column "name"
   * await table.logUniques("name");
   * ```
   *
   * @example
   * ```ts
   * // Logs unique values for the column "name" and stringifies them
   * await table.logUniques("name", { stringify: true });
   * ```
   * @param column - The name of the column whose unique values will be logged.
   * @param options - An optional object with configuration options:
   * @param options.stringify - If `true`, logs the values as complete formatted JSON. Defaults to `false`. Only available with a column name, not an array of column names.
   * @returns A promise that resolves to the SimpleTable instance after logging the unique values.
   * @category Logging
   */
  logUniques(column: string, options?: { stringify?: boolean }): Promise<this>;

  /**
   * Logs unique combinations as a table without modifying the source table.
   * Combinations are sorted in ascending order by the columns in the order provided.
   * An array containing one column also produces a table.
   * Accepts the same options and defaults as `log()`, including a default of 10 rows
   * unless configured otherwise. The `stringify` option is only available when
   * passing a column name as a string.
   *
   * With the default `SimpleDB.expressionSyntax: "js"`, conditions support JavaScript-style operators (`&&`, `||`, `===`, `!==`). Set `expressionSyntax: "sql"` for unchanged SQL.
   *
   * @example
   * ```ts
   * // Log unique combinations of start and end years as a table
   * await table.logUniques(["yearStart", "yearEnd"]);
   * ```
   *
   * @example
   * ```ts
   * // Log up to 20 combinations with their column types
   * await table.logUniques(["yearStart", "yearEnd"], { count: 20, types: true });
   * ```
   *
   * @example
   * ```ts
   * // Log all combinations where the start year is at least 2020
   * await table.logUniques(["yearStart", "yearEnd"], {
   *   count: "all",
   *   conditions: "yearStart >= 2020",
   * });
   * ```
   * @param column - A non-empty array of column names whose unique combinations will be logged.
   * @param options - The number of rows to log, `"all"`, or an object with the same configuration options as `log()`:
   * @param options.count - The maximum number of combinations to log. Defaults to 10 or the table's `rowsToLog` setting. Use `"all"` to log all combinations.
   * @param options.types - Whether to include column types. Defaults to the table's `typesToLog` setting.
   * @param options.conditions - A SQL `WHERE` clause condition using the selected columns to filter the combinations before logging.
   * @returns A promise that resolves to the SimpleTable instance after logging the unique combinations.
   * @category Logging
   */
  logUniques(
    column: string[],
    options?:
      | "all"
      | number
      | {
          count?: number | "all";
          types?: boolean;
          conditions?: string;
        },
  ): Promise<this>;
  async logUniques(
    column: string | string[],
    options:
      | { stringify?: boolean }
      | "all"
      | number
      | {
          count?: number | "all";
          types?: boolean;
          conditions?: string;
        } = {},
  ): Promise<this> {
    await logUniques(this, column, options);
    return this;
  }

  /**
   * Logs the columns in the table to the console. You can optionally include their data types.
   *
   * @example
   * ```ts
   * // Log only the column names
   * await table.logColumns();
   * ```
   *
   * @example
   * ```ts
   * // Log column names along with their types
   * await table.logColumns({ types: true });
   * ```
   * @param options - An optional object with configuration options:
   * @param options.types - If `true`, logs the column names along with their data types. Defaults to `false`.
   * @returns A promise that resolves to the SimpleTable instance after logging the columns.
   * @category Logging
   */
  async logColumns(options: { types?: boolean } = {}): Promise<this> {
    console.log(`\nTable ${this.name} columns:`);
    if (options.types) {
      console.log(await this.getTypes());
    } else {
      console.log(await this.getColumns());
    }

    return this;
  }

  /**
   * Logs the total number of rows in the table to the console.
   *
   * @example
   * ```ts
   * // Log the total number of rows in the table
   * await table.logRowCount();
   * ```
   * @returns A promise that resolves to the SimpleTable instance after logging the row count.
   * @category Logging
   */
  async logRowCount(): Promise<this> {
    const rowCount = await this.getRowCount();
    console.log(`\nTable ${this.name}: ${formatNumber(rowCount)} rows.`);
    return this;
  }

  /**
   * Logs the bottom `n` rows of the table to the console. By default, the last row will be returned first. To preserve the original order, use the `originalOrder` option.
   *
   * Uses the same precision-preserving temporal display, nested stringification,
   * numeric coloring, and `charsToLog` truncation as `log()`. Unsafe top-level
   * large integers throw, just as with `getData()`.
   *
   * @example
   * ```ts
   * // Log bottom rows with default count (uses table's rowsToLog option)
   * await table.logBottom();
   * ```
   *
   * @example
   * ```ts
   * // Log the last 10 rows (displayed with last row first)
   * await table.logBottom(10);
   * ```
   *
   * @example
   * ```ts
   * // Log the last 5 rows in original order (top to bottom)
   * await table.logBottom(5, { originalOrder: true });
   * ```
   * @param count - The number of rows to log from the bottom of the table. Defaults to the table's `rowsToLog` option if not specified.
   * @param options - An optional object with logging preferences.
   * @param options.originalOrder - If true, the rows are displayed in their original order (top to bottom). Defaults to false.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category Logging
   */
  async logBottom(count?: number, options: { originalOrder?: boolean } = {}): Promise<this> {
    await logBottom(this, count, options);
    return this;
  }

  /**
   * Logs the extent (minimum and maximum values) of a numeric column to the console.
   *
   * @example
   * ```ts
   * // Log the extent of the 'price' column
   * await table.logExtent("price");
   * ```
   * @param column - The name of the numeric column for which to log the extent.
   * @returns A promise that resolves to the table, so methods can be chained.
   * @category Logging
   */
  async logExtent(column: string): Promise<this> {
    const extent = await this.getExtent(column);
    console.log(`\nTable ${this.name} (${column} extent):`);
    console.log(extent);
    return this;
  }
}
