import { describe, expect, it } from "vitest";
import { clone, findBlock, flatText, plain } from "../__fixtures__/helpers";
import {
  fingerprint,
  mdOffsetToText,
  parseMarkdown,
  serializeMarkdown,
  textOffsetToMd,
} from "../index";

describe("task markers in a Markdown snapshot", () => {
  it("keeps the first task's indentation and the indentation of the next row", () => {
    const source = "  - [ ] one\n  - [ ] two\n";
    const { doc, snapshot } = parseMarkdown(source);
    const first = doc.blocks[0]!.children[0]!;
    first.attrs.checked = true;
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toBe("  - [x] one\n  - [ ] two\n");
    expect(snapshot.text).toBe(source);
    first.attrs.checked = false;
    expect(serializeMarkdown(doc, clone(saved.snapshot)).text).toBe(source);
  });

  it("edits the selected duplicate and keeps the original UTF-16 offsets after reopening", () => {
    const label = "Задача 🐾 e\u0301 [[wiki]]";
    const source = [
      "\uFEFF---",
      "number: 0042",
      "---",
      "",
      `  * [X] ${label}`,
      `  * [ ] ${label}`,
      `  * [ ] ${label}`,
      "",
    ].join("\r\n");
    const { doc, snapshot } = parseMarkdown(source);
    const original = serializeMarkdown(doc, snapshot);
    const task = doc.blocks[0]!.children[1]!;
    task.attrs.checked = true;
    const saved = serializeMarkdown(doc, clone(snapshot));
    expect(saved.text).toBe(source.replace("[ ]", "[x]"));
    expect(saved.map).toEqual(original.map);
    const offset = label.indexOf("wiki");
    const md = source.indexOf("wiki", source.indexOf("[ ]"));
    expect(textOffsetToMd(saved.map, task.id, offset)).toBe(md);
    expect(mdOffsetToText(saved.map, md)).toEqual({ blockId: task.id, offset });
    const reopened = parseMarkdown(saved.text, { previous: clone(saved.snapshot) });
    expect(reopened.doc).toEqual(doc);
    expect(serializeMarkdown(reopened.doc, reopened.snapshot)).toEqual(saved);
  });

  it.each(["+ [ ] parent", "+ parent", "1. parent"])(
    "keeps nested task layout under %s when changing two markers at once",
    (parent) => {
      const source = `${parent}\n    - [X] done\n    - [ ] next\n    - [X] last\n`;
      const { doc, snapshot } = parseMarkdown(source);
      const done = findBlock(doc, (b) => flatText(b) === "done");
      const next = findBlock(doc, (b) => flatText(b) === "next");
      done.attrs.checked = false;
      next.attrs.checked = true;
      const saved = serializeMarkdown(doc, snapshot);
      expect(saved.text).toBe(
        source.replace("[X] done", "[ ] done").replace("[ ] next", "[x] next"),
      );
      expect(parseMarkdown(saved.text, { previous: saved.snapshot }).doc).toEqual(doc);
    },
  );

  it("keeps a simultaneous label change when checking a different task", () => {
    const { doc, snapshot } = parseMarkdown("  - [ ] one\n  - [X] two\n");
    const list = doc.blocks[0]!;
    list.children[0]!.attrs.checked = true;
    list.children[1]!.content = plain("second");
    const saved = serializeMarkdown(doc, snapshot);
    const reopened = parseMarkdown(saved.text);
    expect(fingerprint(reopened.doc.blocks[0]!)).toBe(fingerprint(list));
    expect(serializeMarkdown(doc, saved.snapshot).text).toBe(saved.text);
  });

  it("can still change the marker to keep two newly adjacent lists separate", () => {
    const source = "- [ ] first\n\n# Divider\n\n  - [ ] second\n";
    const { doc, snapshot } = parseMarkdown(source);
    doc.blocks.splice(1, 1);
    doc.blocks[1]!.children[0]!.attrs.checked = true;
    const saved = serializeMarkdown(doc, snapshot);
    const reopened = parseMarkdown(saved.text, { previous: saved.snapshot });
    expect(reopened.doc.blocks.map(fingerprint)).toEqual(doc.blocks.map(fingerprint));
    expect(serializeMarkdown(doc, saved.snapshot).text).toBe(saved.text);
  });

  it("reads a changed list with its registered inline atoms and original indentation", () => {
    const source = "   * [ ]  :ok: and $x$\n   * [X] __word__\n";
    const atoms = { inlineMath: true, customEmoji: { ok: "/ok.svg" } };
    const { doc, snapshot } = parseMarkdown(source, { atoms });
    doc.blocks[0]!.children[0]!.attrs.checked = true;
    const saved = serializeMarkdown(doc, snapshot);
    expect(saved.text).toBe(source.replace("[ ]", "[x]"));
    expect(parseMarkdown(saved.text, { previous: saved.snapshot, atoms }).doc).toEqual(doc);
  });

  it("writes the current state without a snapshot", () => {
    const { doc } = parseMarkdown("- [X] first\n- [ ] second\n");
    doc.blocks[0]!.children[1]!.attrs.checked = true;
    expect(serializeMarkdown(doc).text).toBe("- [x] first\n- [x] second\n");
  });
});
