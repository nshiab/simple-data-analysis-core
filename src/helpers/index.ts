/**
 * Helper utilities for Simple Data Analysis Core.
 *
 * These helpers are exported for reuse by `simple-data-analysis` and other
 * consumers, removing the need to duplicate their implementations.
 *
 * @example
 * ```ts
 * import { parseValue, stringToArray } from "@nshiab/simple-data-analysis-core/helpers";
 *
 * const literal = parseValue("hello");
 * const arr = stringToArray("single");
 * ```
 */

export { default as assertNewColumns } from "./assertNewColumns.ts";
export { default as createDirectory } from "./createDirectory.ts";
export { default as ensureExtension } from "./ensureExtension.ts";
export { default as foldIdentifier } from "./foldIdentifier.ts";
export { default as formatNumber } from "./formatNumber.ts";
export { default as mergeOptions } from "./mergeOptions.ts";
export { default as parseValue } from "./parseValue.ts";
export { default as prettyDuration } from "./prettyDuration.ts";
export { default as queryDB } from "./queryDB.ts";
export { default as queueAsyncBarrier } from "./queueAsyncBarrier.ts";
export { default as quoteIdentifier } from "./quoteIdentifier.ts";
export { default as stringToArray } from "./stringToArray.ts";
export { default as updateColumnsWithJS } from "./updateColumnsWithJS.ts";
