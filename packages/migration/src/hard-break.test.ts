import { describe, expect, it } from "vitest";
import { UnsupportedContent, convertProseMirrorToGoTipe } from "./index";

const link = { type: "link", attrs: { href: "https://example.org/route?id=4#view" } };
const marks = [link, { type: "bold" }];

function paragraph(content: unknown[]) {
  return { type: "doc", content: [{ type: "paragraph", attrs: { id: "route" }, content }] };
}

describe.each(["hardBreak", "hard_break"])("ProseMirror/Tiptap %s", (type) => {
  it("keeps a link and bold on the break itself", () => {
    const source = paragraph([
      { type: "text", text: "🧭 Start" },
      { type, marks },
      { type: "text", text: "Маршрут e\u0301 🚲" },
    ]);
    const result = convertProseMirrorToGoTipe(source);
    expect(result.document.blocks[0]?.content).toMatchObject([
      { text: "🧭 Start", marks: [] },
      { text: "\n", marks },
      { text: "Маршрут e\u0301 🚲", marks: [] },
    ]);
  });

  it("does not inherit marks even when both neighbors have them", () => {
    const source = paragraph([
      { type: "text", text: "A", marks },
      { type },
      { type: "text", text: "B", marks },
    ]);
    const result = convertProseMirrorToGoTipe(source);
    expect(result.document.blocks[0]?.content).toMatchObject([
      { text: "A", marks },
      { text: "\n", marks: [] },
      { text: "B", marks },
    ]);
  });

  it("reports custom attributes and metadata against the containing paragraph", () => {
    const source = paragraph([
      { type: "text", text: "Start" },
      { type, attrs: { spacing: 2 }, annotation: "route start" },
    ]);
    const result = convertProseMirrorToGoTipe(source);
    const at = { blockId: "route", sourceType: type };
    const path = "content[0].content[1]";
    expect(result.unmapped).toEqual(
      expect.arrayContaining([
        { ...at, path: `${path}.attrs`, fields: { spacing: 2 } },
        { ...at, path, fields: { annotation: "route start" } },
      ]),
    );
  });

  it("keeps a single link across both lines inside a blockquote", () => {
    const parts = [
      { type: "text", text: "🧭 A", marks: [link] },
      { type, marks: [link] },
      { type: "text", text: "Маршрут e\u0301 🚲", marks: [link] },
    ];
    const quote = { type: "blockquote", content: [{ type: "paragraph", content: parts }] };
    const result = convertProseMirrorToGoTipe({ type: "doc", content: [quote] }, { strict: true });
    expect(result.document.blocks[0]?.content).toMatchObject([
      { text: "🧭 A\nМаршрут e\u0301 🚲", marks: [link] },
    ]);
    expect(result.warnings).toEqual([]);
    expect(result.unmapped).toEqual([]);
  });

  it("preserves unexpected child content instead of discarding it", () => {
    const node = { type, content: [{ type: "text", text: "extra" }] };
    const source = paragraph([node]);
    const result = convertProseMirrorToGoTipe(source);
    expect(JSON.parse(String(result.document.blocks[0]?.content))).toEqual(source.content[0]);
    expect(() => convertProseMirrorToGoTipe(source, { strict: true })).toThrow(UnsupportedContent);
  });

  const unsupported = paragraph([
    { type: "text", text: "Start" },
    { type, marks: [{ type: "review", attrs: { id: 7 } }] },
  ]);

  it("preserves the paragraph for an unsupported mark", () => {
    const result = convertProseMirrorToGoTipe(unsupported);
    const block = result.document.blocks[0];
    expect(block?.type).toBe("markdownRaw");
    expect(JSON.parse(String(block?.content))).toEqual(unsupported.content[0]);
    expect(result.preserved).toMatchObject([{ blockId: "route", path: "content[0]" }]);
  });

  it("rejects an unsupported mark in strict mode", () => {
    expect(() => convertProseMirrorToGoTipe(unsupported, { strict: true })).toThrow(
      UnsupportedContent,
    );
  });
});
