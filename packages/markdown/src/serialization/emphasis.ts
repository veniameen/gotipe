import type { UnderscorePair } from "../inline-parse";

/** Candidate output range to the index of its original delimiter pair. */
export type UnderscoreIndex = ReadonlyMap<string, number>;

export function pairKey(type: string, from: number, to: number): string {
  return `${type}:${from}:${to}`;
}

/**
 * Keep only pairs entirely inside an unchanged prefix or suffix. Match by UTF-16
 * range and mark type, so two occurrences of the same word can use different
 * delimiters. A mark that spans an edit uses the normal writer.
 */
export function keptUnderscores(
  pairs: readonly UnderscorePair[] | undefined,
  before: string,
  after: string,
): UnderscoreIndex | undefined {
  if (!pairs?.length) return;
  const delta = after.length - before.length;
  const limit = Math.min(before.length, after.length);
  let head = 0;
  while (head < limit && before[head] === after[head]) head++;
  // The prefix can include the first letters of a word in the suffix
  // ("Ask Sam" -> "Ask Sara and Sam"). If both positions contain the whole
  // word, the first one with the original mark wins when building the units.
  let tail = before.length;
  if (before !== after) {
    while (tail > 0 && tail + delta > 0 && before[tail - 1] === after[tail + delta - 1]) tail--;
  }
  const kept = new Map<string, number>();
  for (const [id, { type, from, to }] of pairs.entries()) {
    if (to <= head) kept.set(pairKey(type, from, to), id);
    if (from >= tail) kept.set(pairKey(type, from + delta, to + delta), id);
  }
  return kept.size ? kept : undefined;
}
