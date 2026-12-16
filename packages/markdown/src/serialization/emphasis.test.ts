import { describe, expect, it } from "vitest";
import { clone, findBlock, flatText } from "../__fixtures__/helpers";
import {
  fingerprint,
  mdOffsetToText,
  parseMarkdown,
  serializeMarkdown,
  textOffsetToMd,
} from "../index";

describe("emphasis in a rewritten snapshot block", () => {
  it.each([
    "Ask __Sam__ and _Sam_ or **Sam** and *Sam*.",
    "Ask __two people__ about _two tasks_.\r\nNext _line_.\r\n",
    "Ask ___both___ and __one _more_ thing__.",
    "Ask [__Sam__](https://example.org) about `_x_`.",
    "# Ask _first_",
    "- Ask _one_\n- Then __two__",
    "> [!NOTE]\r\n> Ask __someone__\r\n> and _again_.",
    "| Who | Task |\n| --- | --- |\n| Ask __Sam__ | _Check_ |",
  ])("keeps matched markers and text offsets after a prefix edit in %j", (source) => {
    const { doc, snapshot } = parseMarkdown(source);
    const block = findBlock(doc, (b) => flatText(b).startsWith("Ask"));
    if (!Array.isArray(block.content)) throw new Error("expected rich text");
    block.content[0]!.text = `Ещё 🐾 ${block.content[0]!.text}`;
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toBe(source.replace("Ask", "Ещё 🐾 Ask"));
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(doc.blocks[0]!));
    const offset = "Ещё 🐾 Ask ".length + 1;
    const md = textOffsetToMd(saved.map, block.id, offset)!;
    expect(saved.text[md]).toBe(flatText(block)[offset]);
    expect(mdOffsetToText(saved.map, md)).toEqual({ blockId: block.id, offset });
    block.content[0]!.text = `Now ${block.content[0]!.text}`;
    expect(serializeMarkdown(doc, clone(saved.snapshot)).text).toBe(
      saved.text.replace("Ещё", "Now Ещё"),
    );
  });

  it.each([
    ["Ask __Sam__ and _Sue_.", "Ask ", "Ask Sara and ", "Ask Sara and __Sam__ and _Sue_."],
    ["Ask __Sam__ and _Sue_.", "Ask ", "Ask Sam and ", "Ask Sam and __Sam__ and _Sue_."],
    [
      "Ask [__Sam__](https://a.com) today.",
      "Ask ",
      "Ask Sasha and ",
      "Ask Sasha and [__Sam__](https://a.com) today.",
    ],
    ["Ask __Sam__ and _Sue_.", "Ask ", "Ask", "Ask**Sam** and _Sue_."],
    ["Ask _Sam_ and __Sue__.", " and ", "and ", "Ask *Sam*and __Sue__."],
    ["_Sam_ asks __Sue__.", " asks ", " called ", "_Sam_ called __Sue__."],
  ])("checks new word boundaries in %j", (source, from, to, target) => {
    const { doc, snapshot } = parseMarkdown(source);
    const spans = doc.blocks[0]!.content;
    if (!Array.isArray(spans)) throw new Error("expected rich text");
    spans.find((s) => s.text === from)!.text = to;
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toBe(target);
    expect(fingerprint(parseMarkdown(saved.text).doc.blocks[0]!)).toBe(fingerprint(doc.blocks[0]!));
  });

  it("does not copy markers onto a replacement mark, code or escaped text", () => {
    const { doc, snapshot } = parseMarkdown("Say __yes__ or _no_, then \\_end\\_.");
    const spans = doc.blocks[0]!.content;
    if (!Array.isArray(spans)) throw new Error("expected rich text");
    spans[1]!.marks = [{ type: "italic" }];
    spans[3]!.marks = [{ type: "code" }];
    expect(serializeMarkdown(doc, snapshot).text).toBe("Say *yes* or `no`, then \\_end\\_.");
  });

  it("uses each source pair at most once when the same marked text is inserted", () => {
    const { doc, snapshot } = parseMarkdown("Ask __Sam__.");
    const spans = doc.blocks[0]!.content;
    if (!Array.isArray(spans)) throw new Error("expected rich text");
    spans.splice(2, 0, { text: " and ", marks: [] }, clone(spans[1]!));
    expect(serializeMarkdown(doc, snapshot).text).toBe("Ask __Sam__ and **Sam**.");
  });

  it("keeps canonical output when the writer has no snapshot", () => {
    const { doc } = parseMarkdown("Ask __Sam__ and _Sue_.");
    expect(serializeMarkdown(doc).text).toBe("Ask **Sam** and *Sue*.\n");
  });
});
