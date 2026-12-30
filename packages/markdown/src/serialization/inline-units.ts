import { EMOJI_NAME, isAtom, mathWritable, mentionHref, mentionLabel } from "../atoms";
import { cssColor } from "../inline-html";
import type { EmphasisHint } from "../inline-parse";
import { linkAttrs, markKey } from "../model";
import type { Mark, Span } from "../types";
import { pairKey } from "./emphasis";
import { ENTITY_GLOBAL, longestRun } from "./escapes";
import type { EmoPair, InlineOptions, Unit } from "./inline-types";

interface Leaf {
  leaf: true;
  span: Span;
  ti: number;
  kind: "text" | "code" | "raw";
  /** The leaf of the next span. */
  next?: Leaf;
}

interface MarkNode {
  leaf?: false;
  mark: Mark;
  children: (MarkNode | Leaf)[];
}

const OPEN_ORDER: Record<string, number> = {
  link: 0,
  mention: 0,
  underline: 1,
  textColor: 1,
  highlight: 2,
  superscript: 3,
  subscript: 4,
  bold: 5,
  italic: 6,
  strikethrough: 7,
};

const TAGS: Record<string, string> = {
  underline: "u",
  highlight: "mark",
  superscript: "sup",
  subscript: "sub",
};

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
/** A scheme in any case, `www.` in lower case, as the readers take an address (`autolinks.ts`). */
const BARE_URL_RE = /^(?:[Hh][Tt][Tt][Pp][Ss]?:\/\/|www\.)[^\s<>()&*_~`|[\]\\"'{}]+$/;
/** Link destination: raw form when safe, `<...>` otherwise. */
export function linkDestination(href: string): string {
  if (href === "") return "<>";
  let balanced = true;
  let depth = 0;
  for (const c of href) {
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth < 0) balanced = false;
    }
  }
  if (depth !== 0) balanced = false;
  // biome-ignore lint/suspicious/noControlCharactersInRegex: control chars are not allowed in raw destinations
  if (balanced && !/[\s<>\\\u0000-\u001f\u007f]/.test(href)) {
    return href.replace(ENTITY_GLOBAL, "\\&");
  }
  const inner = href
    .replace(/[\\<>]/g, "\\$&")
    .replace(ENTITY_GLOBAL, "\\&")
    .replace(/\r\n?|\n/g, "%0A");
  return `<${inner}>`;
}

const lineBreakReference = (c: string): string => (c === "\r" ? "&#13;" : "&#10;");

/** A link title; its line breaks are references, so a blank line in it cannot end the paragraph. */
export function linkTitle(title: string): string {
  const escaped = title.replace(/[\\"]/g, "\\$&").replace(ENTITY_GLOBAL, "\\&");
  return `"${escaped.replace(/\r|\n/g, lineBreakReference)}"`;
}

/** Builds the mark nesting tree from flat spans. */
function buildTree(spans: Span[]): MarkNode {
  const root: MarkNode = { mark: { type: "" }, children: [] };
  const containerMarks = spans.map((s) => {
    // A mention is written as a link, so it takes the place of a link on the same text.
    let linkSeen = s.marks.some((m) => m.type === "mention");
    const out: Mark[] = [];
    for (const m of s.marks) {
      if (m.type === "code" || m.type === "mdRaw") continue;
      if (m.type === "link") {
        if (linkSeen) continue;
        linkSeen = true;
      }
      out.push(m);
    }
    return out;
  });
  const keys = containerMarks.map((ms) => ms.map((m) => markKey(m)));
  const extent = (key: string, from: number): number => {
    let n = 0;
    for (let i = from; i < spans.length && keys[i]!.includes(key); i++) n++;
    return n;
  };
  const stack: { key: string; node: MarkNode }[] = [];
  let ti = 0;
  let previous: Leaf | undefined;
  spans.forEach((span, i) => {
    const ks = keys[i]!;
    let keep = 0;
    while (keep < stack.length && ks.includes(stack[keep]!.key)) keep++;
    stack.length = keep;
    const open = containerMarks[i]!.map((m, idx) => ({ m, key: ks[idx]! }))
      .filter((x) => !stack.some((s) => s.key === x.key))
      .map((x) => ({ ...x, ext: extent(x.key, i) }))
      .sort((a, b) => b.ext - a.ext || (OPEN_ORDER[a.m.type] ?? 9) - (OPEN_ORDER[b.m.type] ?? 9));
    for (const o of open) {
      const node: MarkNode = { mark: o.m, children: [] };
      (stack[stack.length - 1]?.node ?? root).children.push(node);
      stack.push({ key: o.key, node });
    }
    const raw = span.marks.some((m) => m.type === "mdRaw");
    const code = !raw && span.marks.some((m) => m.type === "code");
    const leaf: Leaf = { leaf: true, span, ti, kind: raw ? "raw" : code ? "code" : "text" };
    if (previous) previous.next = leaf;
    previous = leaf;
    (stack[stack.length - 1]?.node ?? root).children.push(leaf);
    ti += span.text.length;
  });
  return root;
}

function emphasisPair(type: string): EmoPair | null {
  if (type === "bold")
    return { delim: "**", openTag: "<strong>", closeTag: "</strong>", tag: false };
  if (type === "italic") return { delim: "*", openTag: "<em>", closeTag: "</em>", tag: false };
  if (type === "strikethrough")
    return { delim: "~~", openTag: "<s>", closeTag: "</s>", tag: false };
  return null;
}

function buildUnits(root: MarkNode, o: InlineOptions): Unit[] {
  const units: Unit[] = [];
  const used = o.emphasis ? new Set<EmphasisHint>() : undefined;
  const leaves = (node: MarkNode): Leaf[] =>
    node.children.flatMap((child) => (child.leaf ? [child] : leaves(child)));
  /** The length of the block's text: an image that is all of it is written apart. */
  const total = leaves(root).reduce((n, leaf) => n + leaf.span.text.length, 0);
  /** Inline code; `ti` is where `text` starts in the block text. */
  const emitCode = (text: string, ti: number): void => {
    const fence = "`".repeat(longestRun(text, "`") + 1);
    const pad =
      text.startsWith("`") ||
      text.endsWith("`") ||
      (text.startsWith(" ") && text.endsWith(" ") && /[^ ]/.test(text))
        ? " "
        : "";
    units.push({ k: "syn", s: fence + pad });
    units.push({ k: "code", s: text, ti });
    units.push({ k: "syn", s: pad + fence });
  };
  const emitLeaf = (leaf: Leaf): void => {
    const text = leaf.span.text;
    if (leaf.kind === "raw") {
      units.push({ k: "lit", s: text, ti: leaf.ti });
      return;
    }
    // A line ending is "\n", "\r\n" or "\r" of the text (D-94): one line break of the document.
    if (leaf.kind === "code") {
      // A reader makes a line ending inside code a space (CommonMark), so a line break of
      // code text closes the code, is written as a line break and opens it again (D-89).
      let from = 0;
      for (let i = 0; i <= text.length; i++) {
        const c = text[i];
        if (i < text.length && c !== "\n" && c !== "\r") continue;
        if (i > from) emitCode(text.slice(from, i), leaf.ti + from);
        if (i === text.length) break;
        if (c === "\r" && text[i + 1] === "\n") i++;
        units.push({ k: "nl", ti: leaf.ti + i });
        from = i + 1;
      }
      return;
    }
    let ti = leaf.ti;
    for (const ch of text) {
      if (ch === "\n") units.push({ k: "nl", ti });
      else if (ch === " " && o.softBreaks?.has(ti)) units.push({ k: "nl", ti, soft: true });
      else if (ch === "\r") {
        if (text[ti - leaf.ti + 1] !== "\n") units.push({ k: "nl", ti });
      } else units.push({ k: "t", ch, ti });
      ti += ch.length;
    }
  };
  const cell = (s: string): string => (o.kind === "cell" ? s.replace(/\|/g, "\\|") : s);
  /** An atom is written whole; false when its attributes or text cannot be, then it is text. */
  const emitAtom = (node: MarkNode): boolean => {
    const { type, attrs = {} } = node.mark;
    const inner = leaves(node);
    const ti = inner[0]!.ti;
    const text = inner.map((leaf) => leaf.span.text).join("");
    const whole = (s: string): number =>
      units.push(s === text ? { k: "lit", s, ti } : { k: "lit", s, ti, len: text.length });
    const around = (open: string, close: string): void => {
      units.push({ k: "syn", s: open });
      emit(node);
      units.push({ k: "syn", s: close });
    };
    if (type === "mention") {
      const href = mentionHref(attrs);
      if (!href) return false;
      const label = attrs.label;
      const named = typeof label === "string" && label && label !== mentionLabel(attrs.kind, text);
      const title = named ? ` ${cell(linkTitle(label))}` : "";
      around("[", `](${href}${title})`);
    } else if (type === "inlineMath") {
      // `$x$5` is not a formula: a digit of text after it is written as a reference, and
      // verbatim source that starts with one leaves the formula as text.
      const after = inner[inner.length - 1]!.next;
      if (!mathWritable(text) || (after?.kind === "raw" && /^[0-9]/.test(after.span.text)))
        return false;
      units.push({ k: "syn", s: "$", math: 1 });
      whole(cell(text));
      units.push({ k: "syn", s: "$", math: 2 });
    } else if (type === "customEmoji") {
      if (typeof attrs.name !== "string" || !EMOJI_NAME.test(attrs.name)) return false;
      // Text that repeats the shortcode is that many emoji; any other text is one.
      const code = `:${attrs.name}:`;
      const s = code.repeat(text.length / code.length) === text ? text : code;
      units.push(
        s === text
          ? { k: "lit", s, ti, emoji: true }
          : { k: "lit", s, ti, len: text.length, emoji: true },
      );
    } else {
      const alt = typeof attrs.alt === "string" ? attrs.alt : text;
      // An image alone in its block takes an empty title: alone without one it is the image
      // block when read back.
      const sole = text.length === total;
      const close = `](${cell(linkDestination(String(attrs.src ?? "")))}${sole ? ' ""' : ""})`;
      if (alt === text) around("![", close);
      else whole(`![${alt.replace(/\r\n?|\n/g, " ").replace(/[!-/:-@[-`{-~]/g, "\\$&")}${close}`);
    }
    return true;
  };
  // For equal extents the tree normally puts the link first. Only invert that
  // nesting for a matched pair enclosing a single explicit link in the source.
  const matchedPair = (node: MarkNode, outsideLink = false): EmoPair | null => {
    const type = node.mark.type;
    const pair = emphasisPair(type);
    if (pair && o.emphasis && used && type !== "strikethrough") {
      const inner = leaves(node);
      const last = inner[inner.length - 1]!;
      const hint = o.emphasis.get(pairKey(type, inner[0]!.ti, last.ti + last.span.text.length));
      if (hint && !used.has(hint) && (!outsideLink || hint.wrapsLink)) {
        used.add(hint);
        if (hint.underscore) pair.delim = "_".repeat(pair.delim.length);
        return pair;
      }
    }
    return outsideLink ? null : pair;
  };
  const emit = (node: MarkNode): void => {
    for (const child of node.children) {
      if (child.leaf) {
        emitLeaf(child);
        continue;
      }
      if (isAtom(child.mark) && emitAtom(child)) continue;
      const type = child.mark.type;
      const pair = matchedPair(child);
      if (pair) {
        units.push({ k: "emo", pair, open: true });
        emit(child);
        units.push({ k: "emo", pair, open: false });
        continue;
      }
      if (type === "textColor") {
        const color = cssColor(child.mark.attrs?.color);
        if (color) units.push({ k: "syn", s: `<span style="color:${color}">` });
        emit(child);
        if (color) units.push({ k: "syn", s: "</span>" });
        continue;
      }
      const tag = TAGS[type];
      if (tag) {
        const color = type === "highlight" ? cssColor(child.mark.attrs?.color) : null;
        units.push({ k: "syn", s: color ? `<${tag} style="background:${color}">` : `<${tag}>` });
        emit(child);
        units.push({ k: "syn", s: `</${tag}>` });
        continue;
      }
      if (type === "link") {
        emitLink(child);
        continue;
      }
      emit(child);
    }
  };
  // At either end of a label, skip nested emphasis including mixed runs such as **~~.
  const markLabelEdge = (start: number, step: 1 | -1): void => {
    let i = start;
    while (units[i]?.k === "emo") i += step;
    const unit = units[i];
    if (i !== start && unit?.k === "t") unit.emphasizedLabelEdge = true;
  };
  const emitLink = (node: MarkNode): void => {
    const { href, title } = linkAttrs(node.mark);
    const only = node.children.length === 1 ? node.children[0] : undefined;
    const text = only?.leaf && only.kind === "text" ? only.span.text : null;
    if (text !== null && only?.leaf && title === undefined && o.tier < 2 && o.kind !== "alt") {
      const noPipe = o.kind !== "cell" || !href.includes("|");
      const bare =
        o.tier === 0 &&
        noPipe &&
        BARE_URL_RE.test(text) &&
        /[A-Za-z0-9/]$/.test(text) &&
        (href === text || href === `http://${text}`) &&
        (href !== text || /^https?:/i.test(text));
      if (bare) {
        units.push({ k: "lit", s: text, ti: only.ti });
        return;
      }
      // biome-ignore lint/suspicious/noControlCharactersInRegex: autolinks cannot contain control chars
      const angle = /^[A-Za-z][A-Za-z0-9+.-]{1,31}:[^\s<>&\u0000-\u001f]*$/.test(href);
      if (noPipe && angle && href === text) {
        units.push({ k: "syn", s: "<" });
        units.push({ k: "lit", s: text, ti: only.ti });
        units.push({ k: "syn", s: ">" });
        return;
      }
      if (noPipe && href === `mailto:${text}` && EMAIL_RE.test(text)) {
        units.push({ k: "syn", s: "<" });
        units.push({ k: "lit", s: text, ti: only.ti });
        units.push({ k: "syn", s: ">" });
        return;
      }
    }
    const wrapper = only && !only.leaf && o.emphasis ? only : undefined;
    const pair = wrapper && matchedPair(wrapper, true);
    if (pair) units.push({ k: "emo", pair, open: true });
    const bracket: Unit = { k: "syn", s: "[" };
    units.push(bracket);
    const labelStart = units.length;
    emit(pair ? wrapper : node);
    if (o.tier < 2) {
      markLabelEdge(labelStart, 1);
      markLabelEdge(units.length - 1, -1);
    }
    // The reader disables bare autolinks inside a label. Keep a restored
    // [https://…](…) label literal without bypassing other character escapes.
    if (pair) bracket.labelEnd = units.length;
    const suffix = title === undefined ? "" : ` ${linkTitle(title)}`;
    units.push({ k: "syn", s: cell(`](${linkDestination(href)}${suffix})`) });
    if (pair) units.push({ k: "emo", pair, open: false });
  };
  emit(root);
  return units;
}

export function inlineUnits(spans: Span[], options: InlineOptions): Unit[] {
  return buildUnits(buildTree(spans), options);
}
