import foldIdentifier from "./foldIdentifier.ts";

/** Choose an internal SQL alias without shadowing a user column. */
export default function freshColumnName(taken: string[], preferred: string): string {
  const used = new Set(taken.map(foldIdentifier));
  let candidate = preferred;
  let suffix = 1;
  while (used.has(foldIdentifier(candidate))) candidate = `${preferred}_${suffix++}`;
  return candidate;
}
