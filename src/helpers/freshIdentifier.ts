import foldIdentifier from "./foldIdentifier.ts";

/** Choose an internal SQL alias without shadowing a user column or table. */
export default function freshIdentifier(taken: string[], preferred: string): string {
  const used = new Set(taken.map(foldIdentifier));
  let candidate = preferred;
  let suffix = 1;
  while (used.has(foldIdentifier(candidate))) candidate = `${preferred}_${suffix++}`;
  return candidate;
}
