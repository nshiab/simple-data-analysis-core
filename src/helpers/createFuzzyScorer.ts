import type { FuzzyMethod } from "./buildFuzzyMatchSql.ts";

type Pattern = {
  chars: string[];
  masks: Map<string, number>[];
};

function pattern(text: string): Pattern {
  const chars = Array.from(text);
  const masks: Map<string, number>[] = [];
  for (let i = 0; i < chars.length; i++) {
    const block = (masks[i >>> 5] ??= new Map<string, number>());
    block.set(chars[i], (block.get(chars[i]) ?? 0) | (1 << i));
  }
  return { chars, masks };
}

function countBits(bits: number): number {
  bits -= (bits >>> 1) & 0x55555555;
  bits = (bits & 0x33333333) + ((bits >>> 2) & 0x33333333);
  return (((bits + (bits >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

// A set bit marks each increase along one row of the longest common
// subsequence matrix. Carry the shift and subtraction across 32-bit blocks.
function advance(state: Int32Array, a: Pattern, char: string): number {
  let carry = 1;
  for (let j = 0; j < state.length; j++) {
    const row = state[j];
    const matches = row | (a.masks[j].get(char) ?? 0);
    const diff = (matches >>> 0) - ((row << 1) >>> 0) - carry;
    carry = (row >>> 31) + Number(diff < 0);
    state[j] = matches & ~diff;
  }
  let length = 0;
  for (const bits of state) length += countBits(bits);
  return length;
}

function lcs(a: Pattern, b: string[], start = 0, end = b.length): number {
  if (a.masks.length === 1) {
    let state = 0;
    for (let i = start; i < end; i++) {
      const matches = state | (a.masks[0].get(b[i]) ?? 0);
      state = matches & ~(matches - ((state << 1) | 1));
    }
    return countBits(state);
  }
  const state = new Int32Array(a.masks.length);
  let length = 0;
  for (let i = start; i < end; i++) length = advance(state, a, b[i]);
  return length;
}

function similarity(distance: number, total: number): number {
  return total === 0 ? 100 : (1 - distance / total) * 100;
}

function ratio(a: Pattern, b: Pattern): number {
  const total = a.chars.length + b.chars.length;
  return similarity(total - 2 * lcs(a, b.chars), total);
}

function partialPattern(text: string) {
  return { forward: pattern(text), backward: pattern(Array.from(text).reverse().join("")) };
}

function prefixScore(a: Pattern, b: Pattern): number {
  const state = new Int32Array(a.masks.length);
  let best = 0;
  for (let i = 0; i < a.chars.length - 1; i++) {
    const overlap = advance(state, a, b.chars[i]);
    const total = a.chars.length + i + 1;
    best = Math.max(best, similarity(total - 2 * overlap, total));
  }
  return best;
}

function partialRatio(
  a: ReturnType<typeof partialPattern>,
  b: ReturnType<typeof partialPattern>,
): number {
  const n = a.forward.chars.length;
  const m = b.forward.chars.length;
  if (n > m) return partialRatio(b, a);
  if (!n) return m ? 0 : 100;

  let longest = 0;
  for (let start = 0; start <= m - n;) {
    const length = lcs(a.forward, b.forward.chars, start, start + n);
    if (length === n) return 100;
    longest = Math.max(longest, length);
    // Sliding the window one character can increase the LCS by at most one.
    start += longest - length + 1;
  }
  // Partial alignments can also start or end outside the longer string.
  const best = Math.max(
    similarity(2 * (n - longest), 2 * n),
    prefixScore(a.forward, b.forward),
    prefixScore(a.backward, b.backward),
  );
  return n === m
    ? Math.max(best, prefixScore(b.forward, a.forward), prefixScore(b.backward, a.backward))
    : best;
}

function tokens(text: string): string[] {
  // RapidFuzz uses Unicode whitespace plus the four ASCII separators,
  // and sorts by code point rather than UTF-16 code unit.
  return (
    text
      // oxlint-disable-next-line no-control-regex
      .split(/[\p{White_Space}\x1c-\x1f]+/u)
      .filter(Boolean)
      .sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
  );
}

function tokenSetRatio(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  const shared = [...a].filter((token) => b.has(token));
  if (shared.length === a.size || shared.length === b.size) return 100;

  const left = pattern([...a].filter((token) => !b.has(token)).join(" "));
  const right = Array.from([...b].filter((token) => !a.has(token)).join(" "));
  const common = Array.from(shared.join(" ")).length;
  const total = left.chars.length + right.length;
  const distance = total - 2 * lcs(left, right);
  // Match the native token-set scorer’s arithmetic order for threshold ties.
  if (!common) return 100 - (100 * distance) / total;
  const extra = Math.min(left.chars.length, right.length) + 1;
  return Math.max(
    100 - (100 * distance) / (total + 2 * (common + 1)),
    100 - (100 * extra) / (2 * common + extra),
  );
}

function cached<T>(prepare: (text: string) => T, score: (a: T, b: T) => number) {
  const cache = new Map<string, T>();
  function get(text: string): T {
    let value = cache.get(text);
    if (value === undefined) {
      value = prepare(text);
      cache.set(text, value);
    }
    return value;
  }
  return (left: string, right: string) => score(get(left), get(right));
}

export default function createFuzzyScorer(method: FuzzyMethod) {
  switch (method) {
    case "ratio":
      return cached(pattern, ratio);
    case "partial_ratio":
      return cached(partialPattern, partialRatio);
    case "token_sort_ratio":
      return cached((s) => pattern(tokens(s).join(" ")), ratio);
    case "token_set_ratio":
      return cached((s) => new Set(tokens(s)), tokenSetRatio);
  }
}
