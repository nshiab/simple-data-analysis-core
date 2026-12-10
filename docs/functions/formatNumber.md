[**Simple Data Analysis Core v2.1.32**](../index.md)

***

[Simple Data Analysis Core](../globals.md) / formatNumber

# Function: formatNumber()

> **formatNumber**(`number`, `options?`): `string`

Defined in: [src/helpers/formatNumber.ts:97](https://github.com/nshiab/simple-data-analysis-core/blob/v2.1.32/src/helpers/formatNumber.ts#L97)

Formats a number with thousands separators, decimals, abbreviations, and more.

## Parameters

### number

`number`

The number to be formatted.

### options?

An object containing various formatting options.

#### abbreviation?

`boolean`

If `true`, the number will be abbreviated (e.g., 1,200,000 becomes "1.2M").

#### decimals?

`number`

The number of decimal places to round to.

#### prefix?

`string`

A string to prepend before the formatted number.

#### significantDigits?

`number`

The number of significant digits to round to.

#### suffix?

`string`

A string to append after the formatted number.

## Returns

`string`

The formatted number as a string.

## Examples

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
