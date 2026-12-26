import { describe, expect, it } from "vitest";
import { clone, flatText } from "../__fixtures__/helpers";
import {
  fingerprint,
  mdOffsetToText,
  parseMarkdown,
  serializeMarkdown,
  textOffsetToMd,
} from "../index";

function edit(source: string, word = "five", next = "ten") {
  const { doc, snapshot } = parseMarkdown(source);
  const p = doc.blocks[0]!;
  if (p.type !== "paragraph" || !Array.isArray(p.content)) throw new Error("expected paragraph");
  const span = p.content.find((s) => s.text.includes(word))!;
  span.text = span.text.replace(word, next);
  return { doc, snapshot, p, span };
}

describe("literal bracket labels in an edited Markdown paragraph", () => {
  it.each([
    "[03:12] The cache expired after five minutes.",
    "\ufeff---\r\nid: 0042\r\n---\r\n\r\n[03:12]\r\nWait five minutes.\r\n\r\nSee [notes](./notes).\r\n",
    "🕐 [01:02:03] Пройдёт five минут [итог] скоро.",
    "After five minutes [03:12] we stopped.",
    "[tag] five [tag] done.",
    "Read [03:12] then five and \\[literal\\] again.",
  ])("keeps unchanged labels in %j, including their UTF-16 offsets", (source) => {
    const { doc, snapshot, p, span } = edit(source);
    const saved = serializeMarkdown(doc, clone(snapshot));
    expect(saved.text).toBe(source.replace("five", "ten"));
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(p));
    const text = flatText(p);
    for (const match of text.matchAll(/\[[^\]]+\]/g)) {
      if (match[0] === "[literal]") continue;
      for (const offset of [match.index, match.index + match[0].length - 1]) {
        const md = textOffsetToMd(saved.map, p.id, offset)!;
        expect(saved.text[md]).toBe(text[offset]);
        expect(mdOffsetToText(saved.map, md)).toEqual({ blockId: p.id, offset });
      }
    }
    span.text = span.text.replace("ten", "seven");
    expect(serializeMarkdown(doc, clone(saved.snapshot)).text).toBe(
      source.replace("five", "seven"),
    );
  });

  it.each([
    ["\\[03:12\\] Wait five.", "five", "ten"],
    ["[03:12] Wait five.", "03:12", "03:21"],
    ["[03:12] Wait.", " Wait.", "(./page)"],
    ["[03:12] Wait.", " Wait.", "[id]"],
    ["Wait five.", "five", "[03:12]"],
    ["[03:12] Wait.", " Wait.", ": /path"],
    ["Wait [03:12] later.", "Wait ", "!"],
  ])("keeps escaping syntax for %j after replacing %j with %j", (source, word, next) => {
    const { doc, snapshot, p } = edit(source, word, next);
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toContain("\\[");
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(p));
  });

  it("does not turn a literal into a shortcut link when the document gains a definition", () => {
    const { doc, snapshot, p } = edit("[03:12] Wait five.");
    doc.blocks.push(...parseMarkdown("[03:12]: /clip").doc.blocks);
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toContain("\\[03:12\\]");
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(p));
  });

  it.each([
    "&#91;03:12&#93; Wait five.",
    "[03:12](clip) Wait five.",
    "`[03:12]` Wait five.",
    "[03:12] Wait five.\n\n[03:12]: /clip",
    "[03:12] Wait five.\n\n> [03:12]: /clip",
    "[03:12] Wait five.\n\n[id]: /clip",
  ])("keeps the normal writer for references, raw content or nonliteral labels in %j", (source) => {
    const { doc, snapshot, p } = edit(source);
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text.split("\n")[0]).toBe(serializeMarkdown(doc).text.split("\n")[0]);
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(p));
  });

  it("does not copy a single source token into a duplicated label", () => {
    const { doc, snapshot } = edit("[cue] five", "five", "[cue] five");
    expect(serializeMarkdown(doc, snapshot).text).toBe("[cue] \\[cue\\] five");
  });

  it("keeps the normal escaping without a snapshot and after adding marks", () => {
    const { doc, snapshot, span } = edit("[03:12] Wait five.");
    expect(serializeMarkdown(doc).text).toContain("\\[03:12\\]");
    span.marks = [{ type: "bold" }];
    expect(serializeMarkdown(doc, snapshot).text).toContain("\\[03:12\\]");
  });
});
