import { snapshotTree } from "../ids";
import { type PNode, parseInternal } from "../parse";
import { matchingIndices } from "../sequence-match";
import type { Block, InlineAtoms, SnapshotBlock, SnapshotNode } from "../types";
import { type EmphasisIndex, keptEmphasis } from "./emphasis";
import { keptBrackets, plainParagraph } from "./labels";

/**
 * Soft line breaks of an edited block (D-88). The reader makes a soft break a space, as
 * CommonMark does, so the document no longer knows where the file's lines ended. The writer
 * finds out from the snapshot: it reads the block's old source again and, for every block
 * whose words on both sides of a soft break are still side by side, writes that space as a
 * line ending again. An edit rewrites the lines it touches; the others stay byte for byte.
 */

/** A block's text in the snapshot and the offsets of the spaces that were line endings. */
export interface SnapshotLines {
  labelSegments?: PNode["segs"];
  emphasis?: PNode["emphasis"];
  text: string;
  breaks: number[];
  /**
   * How the source spelled each line break, soft or hard, by the offset of its space or "\n":
   * the blanks, the `\`, the line ending and the prefix of the next line between the words
   * around it, without the syntax the writer writes itself (D-93).
   */
  spelling: Map<number, string>;
}

/** The line breaks an edited block keeps (`keptBreaks`). */
export interface KeptBreaks {
  brackets?: ReadonlySet<number>;
  emphasis?: EmphasisIndex;
  /** The spaces to write as soft line breaks. */
  soft: ReadonlySet<number>;
  /** The source to write for a line break, by the offset of its space or "\n" (D-93). */
  spelling: ReadonlyMap<number, string>;
}

/** The end of the source between two words: blanks, a `\`, a line ending, the next prefix. */
const SPELLING = /[ \t]*\\?(?:\r\n|\r|\n)[ \t>]*$/;

/** How the source of `node` spells each of its line breaks (`SnapshotLines.spelling`). */
function spellings(source: string, node: PNode, text: string): Map<number, string> {
  // where each character of the text starts and ends in the source, where segments tell it
  const start = new Int32Array(text.length).fill(-1);
  const end = new Int32Array(text.length).fill(-1);
  for (const s of node.segs) {
    if (!s.exact) {
      start[s.textFrom] = s.mdFrom;
      end[s.textTo - 1] = s.mdTo;
      continue;
    }
    for (let i = s.textFrom; i < s.textTo; i++) {
      start[i] = s.mdFrom + i - s.textFrom;
      end[i] = start[i]! + 1;
    }
  }
  const out = new Map<number, string>();
  const soft = new Set(node.softBreaks);
  for (let t = 1; t + 1 < text.length; t++) {
    if (text[t] !== "\n" && !soft.has(t)) continue;
    const from = end[t - 1]!;
    const to = start[t + 1]!;
    if (from < 0 || to < from) continue;
    // syntax before the line ending (`**`, `](u)`), which the writer writes itself, is left
    // out; a gap with another line ending in it is not spelled again
    const gap = source.slice(from, to);
    const spelled = SPELLING.exec(gap);
    if (spelled && !/[\r\n]/.test(gap.slice(0, spelled.index))) out.set(t, spelled[0]);
  }
  return out;
}

/** The rich or raw text of a block, as offsets count it. */
export function blockText(block: Block): string {
  const content = block.content;
  if (Array.isArray(content)) return content.map((span) => span?.text ?? "").join("");
  return typeof content === "string" ? content : "";
}

/**
 * The soft breaks of a snapshot block and of the blocks inside it, by id. Its source is read
 * again and matched with the snapshot's tree node by node; a source that now reads as another
 * structure gives none, and the block is written with spaces.
 */
export function snapshotLines(
  text: string,
  block: SnapshotBlock,
  atoms?: InlineAtoms,
  allowLabels = false,
): Map<string, SnapshotLines> {
  const lines = new Map<string, SnapshotLines>();
  const source = text.slice(block.start, block.end);
  const labelsAllowed = allowLabels && block.type === "paragraph" && source.includes("[");
  if (!labelsAllowed && !/[\r\n_]|\*\[/.test(source)) return lines;
  const parsed = parseInternal(source, true, atoms);
  const top = parsed.nodes.length === 1 ? parsed.nodes[0]! : null;
  const visit = (old: SnapshotNode, read: PNode): boolean => {
    if (old.type !== read.block.type || old.children.length !== read.children.length) return false;
    const text = blockText(read.block);
    const multiline =
      read.softBreaks?.length || (Array.isArray(read.block.content) && text.includes("\n"));
    const labelSegments =
      labelsAllowed && read === top && plainParagraph(read.block) ? read.segs : undefined;
    if (multiline || read.emphasis || labelSegments) {
      const spelling = multiline ? spellings(source, read, text) : new Map<number, string>();
      lines.set(old.id, {
        text,
        breaks: read.softBreaks ?? [],
        spelling,
        emphasis: read.emphasis,
        labelSegments,
      });
    }
    return old.children.every((child, index) => visit(child, read.children[index]!));
  };
  if (!top || !visit(snapshotTree(block), top)) lines.clear();
  return lines;
}

/**
 * Words of a text between its spaces and line breaks, and the offset of the separator after
 * each word: a typed line break next to a soft one leaves the words around them matching.
 */
function words(text: string): { words: string[]; gaps: number[] } {
  const boundary = /[ \n]/g;
  return {
    words: text.split(boundary),
    gaps: Array.from(text.matchAll(boundary), (gap) => gap.index),
  };
}

/**
 * The line breaks `text` keeps of its snapshot. A break of the snapshot stays after the word
 * before it while that word is still there, so the line it ends is kept and words typed at the
 * start of the next line stay on the next line; with that word edited it stays before the word
 * after it. With both edited the two lines are written as one. A kept break, and a "\n" of the
 * text where the snapshot had one, keeps its spelling (D-93).
 */
export function keptBreaks(old: SnapshotLines, text: string): KeptBreaks {
  const emphasis = keptEmphasis(old.emphasis, old.text, text);
  const brackets = keptBrackets(old.labelSegments, old.text, text);
  if (old.text === text || (!old.breaks.length && !old.text.includes("\n")))
    return { soft: new Set(old.breaks), spelling: old.spelling, emphasis, brackets };
  const before = words(old.text);
  const after = words(text);
  const match = matchingIndices(before.words, after.words, "words");
  const breaks = new Set(old.breaks);
  const soft = new Set<number>();
  const spelling = new Map<number, string>();
  before.gaps.forEach((offset, index) => {
    const isSoft = breaks.has(offset);
    if (!isSoft && old.text[offset] !== "\n") return;
    const left = match[index]!;
    const right = match[index + 1]!;
    const gap = left >= 0 ? after.gaps[left] : right > 0 ? after.gaps[right - 1] : undefined;
    // a typed line break there already ends the line
    if (gap === undefined || text[gap] !== (isSoft ? " " : "\n")) return;
    if (isSoft) soft.add(gap);
    const spelled = old.spelling.get(offset);
    if (spelled !== undefined) spelling.set(gap, spelled);
  });
  return { soft, spelling, emphasis, brackets };
}
