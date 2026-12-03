// @vitest-environment jsdom
import { Subscript, Superscript } from "@gotipe/core/extensions";
import { type GoTipeEditor, createEditor } from "@gotipe/core/js";
import { DefaultPreset } from "@gotipe/core/presets";
import { act } from "react";
import { type Root, createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MoreMenu } from "./more-menu";
import { hasMark } from "./schema";

let container: HTMLDivElement;
let root: Root;
const editors: GoTipeEditor[] = [];
const frame = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 40)));

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  for (const editor of editors.splice(0)) editor.destroy();
  container.remove();
});

async function editorWith(extensions: unknown[]) {
  const editor = await createEditor({
    extensions: extensions as Parameters<typeof createEditor>[0]["extensions"],
    content: {
      version: 1,
      blocks: [
        {
          id: "p0",
          type: "paragraph",
          attrs: {},
          content: [{ text: "H2O", marks: [] }],
          children: [],
        },
      ],
    },
  });
  editors.push(editor);
  return editor;
}

/** Opens “More” on a selection and lists its rows. */
async function rows(editor: GoTipeEditor) {
  act(() => root.render(<MoreMenu key={editors.indexOf(editor)} editor={editor} />));
  act(() =>
    editor.setSelection({
      anchor: { blockId: "p0", offset: 1 },
      head: { blockId: "p0", offset: 2 },
    }),
  );
  act(() => container.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!.click());
  await frame();
  return [...container.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"]')].map(
    (row) => row.getAttribute("data-mark") ?? row.getAttribute("aria-label") ?? row.textContent,
  );
}

describe("“More” offers only the marks the editor has", () => {
  it.each([
    ["bold", "Control+B"],
    ["italic", "Control+I"],
    ["underline", "Control+U"],
    ["strikethrough", "Control+Shift+X"],
    ["code", "Control+E"],
  ])("announces %s for the selected text and toggles only that text", async (mark, shortcut) => {
    const editor = await editorWith([DefaultPreset]);
    const original = editor.getJSON().blocks;
    const select = (from: number, to: number) =>
      act(() =>
        editor.setSelection({
          anchor: { blockId: "p0", offset: from },
          head: { blockId: "p0", offset: to },
        }),
      );
    const toggleMenu = () =>
      act(() => container.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!.click());
    const item = () =>
      container.querySelector<HTMLButtonElement>(`[role="menuitemcheckbox"][data-mark="${mark}"]`)!;
    act(() =>
      root.render(<MoreMenu editor={editor} overflow={new Set(["bold", "italic", "underline"])} />),
    );
    select(1, 2);
    toggleMenu();
    await frame();
    expect(item().getAttribute("aria-checked")).toBe("false");
    expect(item().getAttribute("aria-keyshortcuts")).toBe(shortcut);
    act(() => item().click());
    expect(editor.getJSON().blocks[0]!.content).toEqual([
      { text: "H", marks: [] },
      { text: "2", marks: [{ type: mark, attrs: {} }] },
      { text: "O", marks: [] },
    ]);
    expect(editor.getViewState().selection).toMatchObject({
      anchor: { blockId: "p0", offset: 1 },
      head: { blockId: "p0", offset: 2 },
    });
    toggleMenu();
    await frame();
    expect(item().getAttribute("aria-checked")).toBe("true");
    expect(item().classList.contains("active")).toBe(true);
    toggleMenu();
    select(0, 1);
    toggleMenu();
    await frame();
    expect(item().getAttribute("aria-checked")).toBe("false");
    expect(item().classList.contains("active")).toBe(false);
    toggleMenu();
    select(1, 2);
    toggleMenu();
    await frame();
    expect(item().getAttribute("aria-checked")).toBe("true");
    act(() => item().click());
    expect(editor.getJSON().blocks).toEqual(original);
  });

  it("declines a displaced Link on raw text and opens it after returning to rich text", async () => {
    const editor = await editorWith([DefaultPreset]);
    act(() => {
      editor.chain().setBlockType("codeBlock").run();
      editor.setSelection({
        anchor: { blockId: "p0", offset: 0 },
        head: { blockId: "p0", offset: 3 },
      });
      root.render(<MoreMenu editor={editor} overflow={new Set(["link"])} />);
    });
    const documentBefore = editor.getJSON();
    const selectionBefore = editor.getViewState().selection;
    act(() => editor.emit("openLinkDialog"));
    await frame();
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(editor.getJSON()).toEqual(documentBefore);
    expect(editor.getViewState().selection).toEqual(selectionBefore);

    act(() => editor.chain().setBlockType("paragraph").run());
    act(() => editor.emit("openLinkDialog"));
    await frame();
    expect(container.querySelectorAll(".gotipe-link-editor")).toHaveLength(1);
    expect(container.querySelector<HTMLInputElement>(".gotipe-link-editor input")).toBe(
      document.activeElement,
    );
    const copy = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent === "Copy as Markdown",
    );
    expect(copy).toBeDefined();
    expect(copy?.disabled).toBe(false);
  });

  it("leaves out superscript and subscript in DefaultPreset", async () => {
    const editor = await editorWith([DefaultPreset]);
    expect(hasMark(editor, "superscript")).toBe(false);
    expect(hasMark(editor, "bold")).toBe(true);
    expect(await rows(editor)).toEqual([
      "strikethrough",
      "code",
      "Text color",
      "Clear Formatting",
      "Copy as Markdown",
    ]);
  });

  it("offers each script mark the editor has, and it marks the selection", async () => {
    const only = await editorWith([DefaultPreset, Superscript]);
    expect(await rows(only)).toEqual([
      "strikethrough",
      "code",
      "Text color",
      "superscript",
      "Clear Formatting",
      "Copy as Markdown",
    ]);

    const editor = await editorWith([DefaultPreset, Superscript, Subscript]);
    expect(await rows(editor)).toEqual([
      "strikethrough",
      "code",
      "Text color",
      "superscript",
      "subscript",
      "Clear Formatting",
      "Copy as Markdown",
    ]);
    const subscript = () =>
      container.querySelector<HTMLButtonElement>(
        '[role="menuitemcheckbox"][data-mark="subscript"]',
      )!;
    expect(subscript().getAttribute("aria-checked")).toBe("false");
    act(() => subscript().click());
    const [, two] = editor.getJSON().blocks[0]!.content as { text: string; marks: unknown[] }[];
    expect(two).toEqual({ text: "2", marks: [{ type: "subscript", attrs: {} }] });
    act(() => container.querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!.click());
    await frame();
    expect(subscript().getAttribute("aria-checked")).toBe("true");
    act(() => subscript().click());
    expect(editor.getJSON().blocks[0]!.content).toEqual([{ text: "H2O", marks: [] }]);
  });
});
