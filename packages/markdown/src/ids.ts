import { fingerprint } from "./model";
import type { PNode } from "./parse";
import { matchingIndices } from "./sequence-match";
import type { Block, Doc, MarkdownSnapshot, SnapshotBlock, SnapshotNode } from "./types";

/** A block of the previous version: id, type and matching key (source slice or fingerprint). */
export interface PrevNode {
  id: string;
  type: string;
  key: string;
  children: PrevNode[];
}

/** Snapshots without nested ranges can still supply the id of the top-level block. */
export function snapshotTree(block: SnapshotBlock): SnapshotNode {
  const { id, type, start, end } = block;
  return block.tree ?? { id, type, start: 0, end: end - start, children: [] };
}

export function prevFromSnapshot(snap: MarkdownSnapshot): PrevNode[] {
  const fromTree = (n: SnapshotNode, origin: number): PrevNode => ({
    id: n.id,
    type: n.type,
    key: snap.text.slice(origin + n.start, origin + n.end),
    children: n.children.map((c) => fromTree(c, origin)),
  });
  return snap.blocks.map((block) => fromTree(snapshotTree(block), block.start));
}

export function prevFromDoc(doc: Doc): PrevNode[] {
  const from = (b: Block): PrevNode => ({
    id: b.id,
    type: b.type,
    key: fingerprint(b),
    children: (b.children ?? []).map(from),
  });
  return (doc.blocks ?? []).map(from);
}

function collectIds(nodes: PrevNode[], out: Set<string>): Set<string> {
  for (const n of nodes) {
    out.add(n.id);
    collectIds(n.children, out);
  }
  return out;
}

/**
 * Assign ids to freshly parsed nodes. With previous nodes: identical keys are matched
 * in order (LCS); nodes between matched neighbours are paired 1:1 by position
 * (equal-length runs) or by equal type from both ends of the run; paired nodes inherit
 * the previous id and their children are matched recursively. Others get new ids.
 */
export function assignIds(
  nodes: PNode[],
  prev: PrevNode[] | null,
  keyOf: (n: PNode) => string,
  createId: () => string,
): void {
  const reserved = prev ? collectIds(prev, new Set()) : new Set<string>();
  const taken = new Set<string>();
  const fresh = (): string => {
    let id = createId();
    for (let tries = 0; tries < 100 && (taken.has(id) || reserved.has(id) || id === ""); tries++) {
      id = createId();
    }
    if (typeof id !== "string" || !id || taken.has(id) || reserved.has(id))
      throw new Error("Markdown createId must produce unique non-empty IDs");
    taken.add(id);
    return id;
  };
  const run = (ns: PNode[], ps: PrevNode[] | null): void => {
    if (!ps || ps.length === 0) {
      for (const n of ns) {
        n.block.id = fresh();
        run(n.children, null);
      }
      return;
    }
    const paired = matchingIndices(
      ns.map(keyOf),
      ps.map((p) => p.key),
      "blocks",
    );
    let pi = 0;
    let pj = 0;
    const flush = (end: number, previousEnd: number): void => {
      let i = end;
      let j = previousEnd;
      const sameLength = i - pi === j - pj;
      while (pi < i && pj < j && (sameLength || ns[pi]!.block.type === ps[pj]!.type)) {
        paired[pi++] = pj++;
      }
      while (pi < i && pj < j && ns[i - 1]!.block.type === ps[j - 1]!.type) {
        paired[--i] = --j;
      }
    };
    // Fill gaps behind the current match, keeping all later anchors intact.
    for (const [i, j] of paired.entries()) {
      if (j < 0) continue;
      flush(i, j);
      pi = i + 1;
      pj = j + 1;
    }
    flush(ns.length, ps.length);
    ns.forEach((n, i) => {
      const p = ps[paired[i]!];
      if (p?.id && !taken.has(p.id)) {
        n.block.id = p.id;
        taken.add(p.id);
        run(n.children, p.children);
      } else {
        n.block.id = fresh();
        run(n.children, null);
      }
    });
  };
  run(nodes, prev);
}
