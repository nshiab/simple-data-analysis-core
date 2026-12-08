import quoteIdentifier from "../helpers/quoteIdentifier.ts";
import cleanPath from "../helpers/cleanPath.ts";
import createDirectory from "../helpers/createDirectory.ts";
import foldIdentifier from "../helpers/foldIdentifier.ts";
import getExtension from "../helpers/getExtension.ts";
import hasGeometryColumn from "../helpers/hasGeometryColumn.ts";
import mergeOptions from "../helpers/mergeOptions.ts";
import queryDB from "../helpers/queryDB.ts";
import type SimpleTable from "../class/SimpleTable.ts";
import writeDataAsArrays from "../helpers/writeDataAsArrays.ts";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
} from "node:fs";
import { dirname, extname, join, resolve } from "node:path";

type WriteDataOptions = {
  compression?: boolean;
  dataAsArrays?: boolean;
  formatDates?: boolean;
  partitionBy?: string[];
};

export default async function writeData(
  simpleTable: SimpleTable,
  file: string,
  options: WriteDataOptions = {},
) {
  const extension = getExtension(file);
  assertWriteDataOptions(file, extension, options);
  const partitionBy = options.partitionBy?.slice();

  if (await hasGeometryColumn(simpleTable)) {
    throw new Error("Table contains geometry columns. Use writeGeoData() instead.");
  }

  if (partitionBy !== undefined) {
    await writePartitionedData(simpleTable, file, extension, { ...options, partitionBy });
    return;
  }

  createDirectory(file);

  if (options.dataAsArrays) {
    await writeDataAsArrays(simpleTable, file);
  } else {
    await queryDB(
      simpleTable,
      writeDataQuery(simpleTable.name, file, extension, options),
      mergeOptions(simpleTable, {
        table: simpleTable.name,
        method: "writeData()",
        parameters: { file, options },
      }),
    );
  }
}

function assertWriteDataOptions(file: string, extension: string, options: WriteDataOptions): void {
  const supported = ["csv", "json", "parquet", "db", "sqlite"];
  if (!supported.includes(extension)) {
    throw new Error(
      `writeData() does not support the extension ${JSON.stringify(
        extension,
      )}. Use .csv, .json, .parquet, .db, or .sqlite.`,
    );
  }
  if (options.dataAsArrays === true && extension !== "json") {
    throw new Error("writeData() dataAsArrays works only with JSON files.");
  }
  if (options.partitionBy !== undefined) {
    if (
      !["csv", "json", "parquet"].includes(extension) ||
      extname(file).toLowerCase() !== `.${extension}` ||
      /^[a-z][a-z0-9+.-]*:\/\//i.test(file)
    ) {
      throw new Error("writeData() partitionBy requires a local .csv, .json, or .parquet path.");
    }
    if (options.dataAsArrays === true) {
      throw new Error("writeData() cannot combine partitionBy with dataAsArrays.");
    }
    if (
      !Array.isArray(options.partitionBy) ||
      options.partitionBy.length === 0 ||
      [...options.partitionBy].some(
        (column) => typeof column !== "string" || column.length === 0 || column.includes("\0"),
      ) ||
      new Set(options.partitionBy.map(foldIdentifier)).size !== options.partitionBy.length
    ) {
      throw new Error("writeData() partitionBy requires a nonempty list of distinct column names.");
    }
  }
}

async function writePartitionedData(
  table: SimpleTable,
  file: string,
  extension: string,
  options: WriteDataOptions & { partitionBy: string[] },
) {
  const output = resolve(file);
  assertNewDataset(output);
  mkdirSync(dirname(output), { recursive: true });
  const stage = mkdtempSync(join(dirname(output), ".sda-export-"));
  const dataset = join(stage, "dataset");
  try {
    const copyOptions = tabularCopyOptions(extension, options);
    if (extension === "csv") copyOptions.unshift("FORMAT CSV");
    copyOptions.push(`PARTITION_BY (${options.partitionBy.map(quoteIdentifier).join(", ")})`);
    copyOptions.push("WRITE_PARTITION_COLUMNS TRUE");
    if (options.compression && extension !== "parquet") {
      copyOptions.push(`FILE_EXTENSION '${extension}.gz'`);
    }
    await queryDB(
      table,
      `COPY ${quoteIdentifier(table.name)} TO '${cleanPath(dataset)}' (${copyOptions.join(", ")});`,
      mergeOptions(table, {
        table: table.name,
        method: "writeData()",
        parameters: { file, options },
      }),
    );
    if (readdirSync(dataset).length === 0) {
      throw new Error("writeData() cannot create a partitioned dataset from an empty table.");
    }
    assertNewDataset(output);
    renameSync(dataset, output);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function assertNewDataset(output: string): void {
  if (lstatSync(output, { throwIfNoEntry: false }) !== undefined) {
    throw new Error(
      `writeData() cannot create a partitioned dataset because ${output} already exists.`,
    );
  }
}

function writeDataQuery(
  table: string,
  file: string,
  fileExtension: string,
  options: { compression?: boolean; formatDates?: boolean },
) {
  const cleanedFile = cleanPath(file);
  if (["csv", "json", "parquet"].includes(fileExtension)) {
    const path =
      options.compression && fileExtension !== "parquet" ? cleanedFile + ".gz" : cleanedFile;
    return `COPY ${quoteIdentifier(table)} TO '${path}' (${tabularCopyOptions(fileExtension, options).join(", ")});`;
  } else if (fileExtension === "db") {
    if (existsSync(file)) {
      rmSync(file);
    }
    const database = quoteIdentifier("my_database");
    return `ATTACH '${cleanedFile}' AS ${database} (STORAGE_VERSION 'latest');
COPY FROM DATABASE ${quoteIdentifier("memory")} TO ${database};
CREATE OR REPLACE TABLE ${database}.${quoteIdentifier(
      table,
    )} AS SELECT * FROM ${quoteIdentifier(table)};
DETACH ${database};`;
  } else if (fileExtension === "sqlite") {
    if (existsSync(file)) {
      rmSync(file);
    }
    const database = quoteIdentifier("my_sqlite_db");
    return `INSTALL sqlite; LOAD sqlite;
    ATTACH '${cleanedFile}' AS ${database} (TYPE SQLITE);
    CREATE TABLE ${database}.${quoteIdentifier(table)} AS SELECT * FROM ${quoteIdentifier(table)};
    DETACH ${database};`;
  } else {
    throw new Error(`writeData() does not support the extension ${JSON.stringify(fileExtension)}.`);
  }
}

function tabularCopyOptions(
  extension: string,
  options: { compression?: boolean; formatDates?: boolean },
): string[] {
  if (extension === "parquet") {
    return options.compression ? ["FORMAT PARQUET", "COMPRESSION ZSTD"] : ["FORMAT PARQUET"];
  }
  const clauses =
    extension === "csv" ? ["DELIMITER ','", "HEADER TRUE"] : ["FORMAT JSON", "ARRAY TRUE"];
  if (options.compression) clauses.push("COMPRESSION GZIP");
  if (options.formatDates) clauses.push("DATEFORMAT '%xT%X.%gZ'", "TIMESTAMPFORMAT '%xT%X.%gZ'");
  return clauses;
}
