import { type Block, type GoTipeEditor, GoTipeError, copySelection } from "@gotipe/core";
import { setTextAlign } from "@gotipe/core/extensions";
import { serializeMarkdown } from "@gotipe/markdown";
import { useEffect, useRef, useState } from "react";
import { useBlockEditorI18n } from "../../i18n/strings";
import { PageIcon, type PageIconName } from "../../page/icons";
import { AlignOptions, useAlignable, useTextAlign } from "../../text/align";
import { TextColorPicker } from "../text-color-picker";
import { MARK_KEYS, ariaKeys } from "./keys";
import { LinkEditor } from "./link-editor";
import { offerLinkField } from "./link-shortcut";
import { useFormatReason } from "./reasons";
import { hasMark } from "./schema";
import type { SelectionTool } from "./selection-layout";
import { MenuKey, Tip } from "./tip";
import { useFormattingMenu } from "./use-formatting-menu";

/** Marks “More” offers when the editor has them (`Superscript`, `Subscript`: not in DefaultPreset). */
const SCRIPTS = ["superscript", "subscript"] as const;
const EMPTY: ReadonlySet<SelectionTool> = new Set();
const MARKS = ["bold", "italic", "underline", "strikethrough", "code"] as const;
const ICONS: Record<(typeof MARKS)[number], PageIconName> = {
  bold: "bold",
  italic: "italic",
  underline: "underline",
  strikethrough: "strike",
  code: "inlineCode",
};

export function MoreMenu({
  editor,
  overflow = EMPTY,
}: {
  editor: GoTipeEditor;
  overflow?: ReadonlySet<SelectionTool>;
}) {
  const menu = useFormattingMenu(editor);
  const i18n = useBlockEditorI18n();
  const markdown = useRef("");
  const generation = useRef(0);
  const [copying, setCopying] = useState(false);
  const [requestLink, setRequestLink] = useState(false);
  const align = useTextAlign(editor);
  const alignable = useAlignable(editor);
  const scripts = SCRIPTS.filter((mark) => hasMark(editor, mark));
  const activeMarks = editor.getViewState().toolbar.activeMarks ?? [];
  const hiddenLink = overflow.has("link");
  const reason = useFormatReason(editor);
  const shortcut = useRef<() => boolean>(() => false);
  useEffect(() => {
    if (!hiddenLink) return;
    return offerLinkField(editor, {
      atSelection: true,
      open: () => shortcut.current(),
    });
  }, [editor, hiddenLink]);
  useEffect(() => {
    if (!menu.open) {
      generation.current++;
      setCopying(false);
      setRequestLink(false);
    }
    return () => {
      generation.current++;
    };
  }, [menu.open]);
  const show = () => {
    const payload = copySelection(editor.getJSON(), editor.getViewState().selection);
    const blocks: Block[] =
      payload && "blocks" in payload
        ? payload.blocks
        : payload
          ? [
              {
                id: "selection",
                type: "paragraph",
                attrs: {},
                content: payload.spans,
                children: [],
              },
            ]
          : [];
    // The serializer adds one document newline. Selected trailing spaces belong
    // to the user's text and must survive copying.
    markdown.current = serializeMarkdown({ version: 0, blocks }).text.replace(/\r?\n$/, "");
    menu.show();
  };
  shortcut.current = () => {
    if (reason || !menu.editable || menu.open) return false;
    setRequestLink(true);
    show();
    return true;
  };
  const copy = async () => {
    if (copying || !menu.editable) return;
    const current = ++generation.current;
    setCopying(true);
    try {
      const clipboard = editor.element?.ownerDocument.defaultView?.navigator.clipboard;
      if (!clipboard) throw new Error("Clipboard is unavailable in this browser context.");
      await clipboard.writeText(markdown.current);
      if (current === generation.current && !editor.isDestroyed) menu.close(true);
    } catch (failure) {
      if (current !== generation.current || editor.isDestroyed) return;
      const message = failure instanceof Error ? failure.message : String(failure);
      menu.setError(i18n.t("format.copyFailed", { message }));
      editor.reportError(new GoTipeError("CLIPBOARD_FAILED", message));
    } finally {
      if (current === generation.current) setCopying(false);
    }
  };
  return (
    <div>
      <button
        ref={menu.trigger}
        type="button"
        aria-label={i18n.t("editor.moreFormatting")}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        disabled={!menu.editable}
        onClick={() => (menu.open ? menu.close() : show())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            show();
            requestAnimationFrame(() =>
              menu.popup.current?.querySelector<HTMLButtonElement>("button")?.focus(),
            );
          }
        }}
      >
        <PageIcon name="more" />
        <Tip label={i18n.t("editor.more")} />
      </button>
      {menu.open && (
        <div
          ref={menu.popup}
          className="gotipe-block-more-menu"
          role="menu"
          aria-label={i18n.t("format.more")}
          data-gotipe-formatting-popup=""
          style={menu.style}
          onKeyDown={menu.keydown}
        >
          <span className="gotipe-menu-label" aria-hidden="true">
            {i18n.t("format.more")}
          </span>
          {MARKS.filter(
            (mark) =>
              hasMark(editor, mark) &&
              (mark === "strikethrough" || mark === "code" || overflow.has(mark)),
          ).map((mark) => (
            <button
              key={mark}
              type="button"
              role="menuitemcheckbox"
              aria-checked={activeMarks.includes(mark)}
              aria-keyshortcuts={ariaKeys(MARK_KEYS[mark])}
              data-mark={mark}
              className={activeMarks.includes(mark) ? "active" : undefined}
              onClick={() => menu.run((chain) => chain.toggleMark(mark))}
            >
              <PageIcon name={ICONS[mark]} />
              <span className="gotipe-menu-text">{i18n.t(`toolbar.${mark}`)}</span>
              <MenuKey binding={MARK_KEYS[mark]} />
            </button>
          ))}
          {hiddenLink && <LinkEditor editor={editor} atSelection menuItem autoOpen={requestLink} />}
          <TextColorPicker editor={editor} menuItem />
          {scripts.map((mark) => (
            <button
              key={mark}
              type="button"
              role="menuitemcheckbox"
              aria-checked={activeMarks.includes(mark)}
              data-mark={mark}
              onClick={() => menu.run((chain) => chain.toggleMark(mark))}
            >
              {i18n.t(`format.${mark}`)}
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={() => menu.run((chain) => chain.clearFormatting())}
          >
            {i18n.t("format.clear")}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={copying || !markdown.current}
            onClick={() => void copy()}
          >
            {i18n.t(copying ? "format.copying" : "format.copyMarkdown")}
          </button>
          <div className="gotipe-menu-sep" role="separator" />
          <div className="gotipe-menu-group" role="group" aria-label={i18n.t("align.label")}>
            <AlignOptions
              current={align}
              disabled={!alignable}
              pick={(value) => menu.apply(() => setTextAlign(editor, value))}
            />
          </div>
          {menu.error && (
            <p role="alert" className="gotipe-sr-only">
              {menu.error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
