/**
 * Align unchanged prefixes and suffixes first. In the middle, prefer the earlier
 * match on the right when two longest subsequences have the same length.
 * A missing match is -1. Block ids and line breaks keep their own work limits.
 */
export function matchingIndices(
  a: readonly string[],
  b: readonly string[],
  kind: "blocks" | "words",
): Int32Array {
  const match = new Int32Array(a.length).fill(-1);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) {
    match[head] = head;
    head++;
  }
  let endA = a.length;
  let endB = b.length;
  while (endA > head && endB > head && a[endA - 1] === b[endB - 1]) {
    match[--endA] = --endB;
  }
  const rows = endA - head;
  const columns = endB - head;
  if (!rows || !columns) return match;
  if (kind === "words" && (rows + 1) * (columns + 1) > 1_000_000) return match;
  if (rows * columns > 4_000_000) {
    // Very large block sequences use greedy in-order matches for the middle.
    const positions = new Map<string, number[]>();
    for (let j = head; j < endB; j++) {
      const key = b[j]!;
      const list = positions.get(key);
      if (list) list.push(j);
      else positions.set(key, [j]);
    }
    let previous = head - 1;
    for (let i = head; i < endA; i++) {
      const j = positions.get(a[i]!)?.find((index) => index > previous);
      if (j === undefined) continue;
      match[i] = j;
      previous = j;
    }
    return match;
  }
  // lengths of the longest common subsequence of the suffixes, then one walk forward
  const width = columns + 1;
  const table = new Uint32Array((rows + 1) * width);
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = columns - 1; j >= 0; j--) {
      table[i * width + j] =
        a[head + i] === b[head + j]
          ? table[(i + 1) * width + j + 1]! + 1
          : Math.max(table[(i + 1) * width + j]!, table[i * width + j + 1]!);
    }
  }
  let i = 0;
  let j = 0;
  while (i < rows && j < columns) {
    if (a[head + i] === b[head + j]) {
      match[head + i] = head + j;
      i++;
      j++;
    } else if (table[(i + 1) * width + j]! >= table[i * width + j + 1]!) i++;
    else j++;
  }
  return match;
}
