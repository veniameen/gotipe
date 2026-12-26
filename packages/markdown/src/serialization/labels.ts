import type { PNode } from "../parse";
import type { Block } from "../types";

export function plainParagraph(block: Block): boolean {
  return (
    block.type === "paragraph" &&
    Array.isArray(block.content) &&
    block.content.every((span) => !span.marks?.length)
  );
}

function isolated(text: string, from: number, end: number): boolean {
  return (
    (from === 0 || /[ \t\n]/.test(text[from - 1]!)) &&
    (end === text.length || /[ \t\n]/.test(text[end]!))
  );
}

/** Carry each pair once, in the unchanged prefix or suffix, in UTF-16 text coordinates. */
export function keptBrackets(
  segments: PNode["segs"] | undefined,
  before: string,
  after: string,
): ReadonlySet<number> | undefined {
  if (!segments) return;
  let head = 0;
  while (head < before.length && before[head] === after[head]) head++;
  const delta = after.length - before.length;
  let tail = before.length;
  while (tail > head && tail + delta > head && before[tail - 1] === after[tail + delta - 1]) tail--;
  const offsets = new Set<number>();
  let i = 0;
  for (const match of before.matchAll(/\[[\p{L}\p{N}:.-]+\]/gu)) {
    const from = match.index;
    const end = from + match[0].length;
    if ((end > head && from < tail) || !isolated(before, from, end)) continue;
    // Both brackets and the text between them must be literal, with no escapes or entities.
    while (i < segments.length && segments[i]!.textTo <= from) i++;
    const seg = segments[i];
    if (!seg?.exact || seg.textFrom > from || seg.textTo < end) continue;
    const shift = end <= head ? 0 : delta;
    if (!isolated(after, from + shift, end + shift)) continue;
    offsets.add(from + shift);
    offsets.add(end + shift - 1);
  }
  return offsets.size ? offsets : undefined;
}
