import ensureExtension from "../helpers/ensureExtension.ts";
import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import parseValue from "../helpers/parseValue.ts";
import queueOp from "../helpers/queueOp.ts";
import getExtension from "../helpers/getExtension.ts";
import stringToArray from "../helpers/stringToArray.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import scanSQL from "../helpers/scanSQL.ts";
import queryDB from "../helpers/queryDB.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import type SimpleTable from "../class/SimpleTable.ts";

export default function loadData(
  simpleTable: SimpleTable,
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
) {
  files = Array.isArray(files) ? [...files] : files;
  options = structuredClone(options);
  // Building the SELECT doesn't need the database, so invalid arguments
  // (like the columns option with an Excel file) throw at call time.
  const sources = stringToArray(files);
  const select = loadDataSelect(sources, options);

  queueOp(simpleTable, {
    kind: "source",
    method: "loadData()",
    parameters: { files, options },
    rawSQL: options.conditions === undefined ? undefined : [options.conditions],
    schema: knownSourceSchema(sources, options),
    buildSelect: async () => {
      if (sources.some((file) => /^(https?|s3):\/\//i.test(file)))
        await ensureExtension(simpleTable, "httpfs", { feature: "loadData()" });
      if (typeof select === "string") return select;
      if ("excel" in select) {
        await ensureExtension(simpleTable, "excel", { feature: "loadData()" });
        return select.excel;
      }
      return buildParquetSelect(simpleTable, files, options, select);
    },
  });
}

type LoadDataOptions = {
  fileType?: "csv" | "dsv" | "json" | "parquet" | "excel";
  autoDetect?: boolean;
  conditions?: string;
  limit?: number;
  includeFilename?: boolean;
  unifyColumns?: boolean;
  columnTypes?: { [key: string]: string };
  columns?: string[];
  header?: boolean;
  allText?: boolean;
  delim?: string;
  skip?: number;
  nullPadding?: boolean;
  ignoreErrors?: boolean;
  compression?: "none" | "gzip" | "zstd";
  encoding?: string;
  strict?: boolean;
  jsonFormat?: "unstructured" | "newlineDelimited" | "array";
  records?: boolean;
  sheet?: string;
};

function knownSourceSchema(
  files: string[],
  options: LoadDataOptions,
): { [column: string]: string } | undefined {
  if (options.columns === undefined || options.columns.length === 0) {
    return undefined;
  }
  const extension = getExtension(files[0]);
  const textSource =
    options.fileType === "csv" ||
    options.fileType === "dsv" ||
    options.fileType === "excel" ||
    extension === "csv" ||
    extension === "xlsx" ||
    typeof options.delim === "string";
  if (!textSource) return undefined;
  if (options.allText === true) {
    return Object.fromEntries(options.columns.map((column) => [column, "VARCHAR"]));
  }
  if (
    options.columnTypes !== undefined &&
    options.columns.every((column) => options.columnTypes?.[column] !== undefined)
  ) {
    return Object.fromEntries(
      options.columns.map((column) => [column, options.columnTypes![column].toUpperCase()]),
    );
  }
  return undefined;
}

export function loadDataQuery(table: string, files: string[], options: LoadDataOptions = {}) {
  const select = loadDataSelect(files, options);
  if (typeof select !== "string" && !("excel" in select)) {
    throw new Error("Parquet column types require the queued loadData() method.");
  }
  return `CREATE OR REPLACE TABLE ${quoteIdentifier(table)} AS ${typeof select === "string" ? select : select.excel};`;
}

type ParquetSelect = { scan: string; overrides: [string, string][]; limit: string };

function loadDataSelect(
  files: string[],
  options: LoadDataOptions,
): string | ParquetSelect | { excel: string } {
  if (Object.values(options.columnTypes ?? {}).some((type) => /^\s*geometry\b/i.test(type))) {
    throw new Error(
      "Geometry column types are not supported by loadData(). Use loadGeoData() instead.",
    );
  }
  const fileExtension = getExtension(files[0]);
  if (
    options.fileType !== undefined &&
    !["csv", "dsv", "json", "parquet", "excel"].includes(options.fileType)
  ) {
    throw unsupportedFileTypeError(files[0], options.fileType, fileExtension);
  }
  const filesAsString = "[" + files.map((file) => parseValue(file)).join(", ") + "]";

  const isExcel = options.fileType === "excel" || fileExtension === "xlsx";
  if (options.columns && options.columns.length > 0 && isExcel) {
    throw new Error("The 'columns' option is not supported for Excel files.");
  }
  const selectColumns =
    options.columns && options.columns.length > 0
      ? options.columns.map((c) => `${quoteIdentifier(c)}`).join(", ")
      : "*";

  const autoDetect =
    typeof options.autoDetect === "boolean"
      ? `, auto_detect=${String(options.autoDetect).toUpperCase()}`
      : ", auto_detect=TRUE";
  const columnTypes = options.columnTypes
    ? `${Object.entries(options.columnTypes)
        .map(([column, type]) => `${parseValue(column)}: ${parseValue(type)}`)
        .join(", ")}`
    : null;
  const includeFilename =
    typeof options.includeFilename === "boolean"
      ? `, filename=${String(options.includeFilename).toUpperCase()}`
      : "";
  const unifyColumns =
    typeof options.unifyColumns === "boolean"
      ? `, union_by_name=${String(options.unifyColumns).toUpperCase()}`
      : "";
  const generalOptions = `${autoDetect}${includeFilename}${unifyColumns}`;

  const conditions = options.conditions ? ` WHERE ${options.conditions}` : "";
  const limit = typeof options.limit === "number" ? ` LIMIT ${options.limit}` : "";

  if (
    options.fileType === "csv" ||
    fileExtension === "csv" ||
    options.fileType === "dsv" ||
    typeof options.delim === "string"
  ) {
    const header =
      typeof options.header === "boolean"
        ? `, header=${String(options.header).toUpperCase()}`
        : ", header=TRUE";
    const allText =
      typeof options.allText === "boolean"
        ? `, all_varchar=${String(options.allText).toUpperCase()}`
        : "";
    const delim = options.delim ? `, delim=${parseValue(options.delim)}` : "";
    const skip = options.skip ? `, skip=${options.skip}` : "";
    const ignoreErrors = options.ignoreErrors ? `, ignore_errors	=${options.ignoreErrors}` : "";
    const nullPadding = options.nullPadding ? `, null_padding=${options.nullPadding}` : "";
    const compression = options.compression
      ? `, compression=${parseValue(options.compression)}`
      : "";
    const encoding = options.encoding ? `, encoding=${parseValue(options.encoding)}` : "";
    const strict = options.strict === false ? `, strict_mode=FALSE` : "";
    const types = columnTypes === null ? "" : `, types={${columnTypes}}`;

    return `SELECT ${selectColumns} FROM read_csv_auto(${filesAsString}${generalOptions}${types}${header}${allText}${delim}${skip}${compression}${encoding}${strict}${nullPadding}${ignoreErrors})${conditions}${limit}`;
  } else if (options.fileType === "json" || fileExtension === "json") {
    // DuckDB expects "newline_delimited" (snake_case), unlike the other two
    // format values, which already match the public camelCase option.
    const jsonFormat = options.jsonFormat
      ? `, format=${parseValue(
          options.jsonFormat === "newlineDelimited" ? "newline_delimited" : options.jsonFormat,
        )}`
      : "";
    const records =
      typeof options.records === "boolean"
        ? `, records=${String(options.records).toUpperCase()}`
        : "";
    const columns = columnTypes === null ? "" : `, columns={${columnTypes}}`;
    return `SELECT ${selectColumns} FROM read_json_auto(${filesAsString}${generalOptions}${columns}${jsonFormat}${records})${conditions}${limit}`;
  } else if (options.fileType === "parquet" || fileExtension === "parquet") {
    const scan = `read_parquet(${filesAsString}${includeFilename}${unifyColumns})`;
    const overrides = Object.entries(options.columnTypes ?? {});
    if (overrides.length > 0) return { scan, overrides, limit };
    return `SELECT ${selectColumns} FROM ${scan}${conditions}${limit}`;
  } else if (options.fileType === "excel" || fileExtension === "xlsx") {
    if (files.length > 1) {
      throw new Error(
        "For excel files or files with extension .xlsx, you can pass only one file at the time.",
      );
    }

    const header =
      typeof options.header === "boolean"
        ? `, header=${String(options.header).toUpperCase()}`
        : ", header=TRUE";
    const allText =
      typeof options.allText === "boolean"
        ? `, all_varchar=${String(options.allText).toUpperCase()}`
        : "";

    return {
      excel: `SELECT ${selectColumns} FROM read_xlsx(${parseValue(files[0])}${
        options.sheet ? `, sheet=${parseValue(options.sheet)}` : ""
      }${header}${allText})${conditions}${limit}`,
    };
  } else {
    throw unsupportedFileTypeError(files[0], options.fileType, fileExtension);
  }
}

async function buildParquetSelect(
  table: SimpleTable,
  files: string | string[],
  options: LoadDataOptions,
  { scan, overrides, limit }: ParquetSelect,
): Promise<string> {
  // Bind the same file set so the override aliases keep the source spelling and
  // order, including columns DuckDB adds while unifying different file schemas.
  const description = await queryDB(
    table,
    `DESCRIBE SELECT * FROM ${scan}`,
    mergeOptions(table, {
      table: table.name,
      method: "loadData()",
      parameters: { files, options },
      returnData: true,
      noClean: true,
    }),
  );
  const visible = (description ?? []).map((row) => row.column_name as string);
  const canonical = new Map(visible.map((name) => [foldIdentifier(name), name]));

  // DuckDB exposes implicit virtual columns by name on the scan but leaves
  // them out of SELECT *. Carry them through the subquery when referenced.
  const implicit = new Set(
    ["filename", "file_row_number", "file_row_group_number"].filter((name) => !canonical.has(name)),
  );
  const references = new Set((options.columns ?? []).map(foldIdentifier));
  const tokens = scanSQL(options.conditions ?? "").filter((token) => token.kind !== "trivia");
  let expandsColumns = false;
  for (const [index, token] of tokens.entries()) {
    if (token.kind === "sql") {
      const key = foldIdentifier(token.text);
      references.add(key);
      if (key === "columns" && tokens[index + 1]?.text === "(") expandsColumns = true;
    } else if (token.text.startsWith('"')) {
      references.add(foldIdentifier(token.text.slice(1, -1).replaceAll('""', '"')));
    }
  }
  const virtual = new Map(
    [...implicit]
      .filter((name) => references.has(name))
      .map((name) => [name, quoteIdentifier(name)]),
  );
  const replacements: string[] = [];
  for (const [column, type] of overrides) {
    const key = foldIdentifier(column);
    const isVirtual = implicit.has(key);
    const name = quoteIdentifier(isVirtual ? key : (canonical.get(key) ?? column));
    // A typed null supplies the target type while keeping the type name a SQL literal.
    const target = parseValue(JSON.stringify(type));
    const cast = `cast_to_type(${name}, from_json('null'::JSON, ${target})) AS ${name}`;
    if (isVirtual) virtual.set(key, cast);
    else replacements.push(cast);
  }

  const star = replacements.length > 0 ? `* REPLACE (${replacements.join(", ")})` : "*";
  const typed = [star, ...virtual.values()].join(", ");
  const projection = options.columns?.length ? options.columns : visible;
  let conditions = options.conditions;
  if (conditions && virtual.size > 0 && expandsColumns) {
    // Expand COLUMNS() against the visible schema. Explicit virtual-column
    // references can still resolve through the enclosing Parquet relation.
    const visibleColumns = visible
      .map((name) => `read_parquet.${quoteIdentifier(name)}`)
      .join(", ");
    conditions = `EXISTS (SELECT 1 FROM (SELECT ${visibleColumns}) AS read_parquet WHERE ${conditions}\n)`;
  }
  const where = conditions ? ` WHERE ${conditions}` : "";
  return `SELECT ${projection.map(quoteIdentifier).join(", ")} FROM (SELECT ${typed} FROM ${scan}) AS read_parquet${where}${limit}`;
}

function unsupportedFileTypeError(
  file: string,
  fileType: string | undefined,
  fileExtension: string,
): Error {
  const receivedFileType = JSON.stringify(fileType) ?? String(fileType);
  return new Error(
    `loadData() could not determine a supported file type for ${JSON.stringify(
      file,
    )}. options.fileType: ${receivedFileType}. Detected extension: ${JSON.stringify(
      `.${fileExtension}`,
    )}. Supported file types: "csv", "dsv", "json", "parquet", and "excel" (for .xlsx files).`,
  );
}
