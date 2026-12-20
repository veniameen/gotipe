import { fingerprint } from "../model";
import { parseInternal } from "../parse";
import type { Block, InlineAtoms, MarkdownSnapshot, SnapshotNode } from "../types";
import { LIST_TYPES, type Neighbour } from "./hazards";

/** Match only a parsed task's own bullet. Labels and nested items can contain other boxes. */
function updateMarkers(source: string, tree: SnapshotNode, block: Block): string | undefined {
  const marker = /[-+*][ \t]+\[([ xX])\](?=[ \t\r\n]|$)/y;
  let result = "";
  let cursor = 0;
  function visit(node: SnapshotNode, current: Block): boolean {
    if (node.type !== current.type || node.id !== current.id) return false;
    if (node.type === "todoItem") {
      marker.lastIndex = node.start;
      const box = marker.exec(source);
      const checked = current.attrs?.checked;
      if (!box || marker.lastIndex > node.end || typeof checked !== "boolean") return false;
      if ((box[1] !== " ") !== checked) {
        const index = marker.lastIndex - 2;
        if (index < cursor) return false;
        result += source.slice(cursor, index) + (checked ? "x" : " ");
        cursor = index + 1;
      }
    }
    const children = current.children ?? [];
    return (
      children.length === node.children.length &&
      node.children.every((child, i) => visit(child, children[i]!))
    );
  }
  if (visit(tree, block) && cursor > 0) return result + source.slice(cursor);
}

/**
 * Changing a box preserves all source ranges. Read the candidate with the first line's
 * original indent and require the entire list to match, including any simultaneous edits.
 * The ordinary neighbour checks can still require a new bullet and a full render.
 */
export function preserveTaskMarkers(
  items: (Neighbour & { fp: string })[],
  snap: MarkdownSnapshot,
  indent: (item: Neighbour, snap: MarkdownSnapshot) => string,
  atoms: (block: Block) => InlineAtoms | undefined,
): void {
  for (const item of items) {
    if (item.preserved || item.oi < 0 || !LIST_TYPES.has(item.block.type)) continue;
    const old = snap.blocks[item.oi]!;
    if (!old.tree) continue;
    const source = snap.text.slice(old.start, old.end);
    const edited = updateMarkers(source, old.tree, item.block);
    if (edited === undefined) continue;
    const { nodes } = parseInternal(indent(item, snap) + edited, false, atoms(item.block));
    if (nodes.length !== 1 || fingerprint(nodes[0]!.block) !== item.fp) continue;
    item.taskSource = edited;
    item.preserved = true;
  }
}
