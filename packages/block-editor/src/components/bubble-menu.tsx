import { type GoTipeEditor, GoTipeError } from "@gotipe/core";
import { BubbleMenu } from "@gotipe/react";
import { useCallback, useRef } from "react";
import { useBlockEditorI18n } from "../i18n/strings";
import { PageIcon, type PageIconName } from "../page/icons";
import { aiControls } from "./ai-controls";
import { BlockTypeDropdown } from "./block-type-dropdown";
import { MARK_KEYS, ariaKeys } from "./formatting/keys";
import { LinkEditor } from "./formatting/link-editor";
import { MoreMenu } from "./formatting/more-menu";
import { PRIMARY_MARKS, useSelectionLayout } from "./formatting/selection-layout";
import { Tip } from "./formatting/tip";

export interface BlockEditorBubbleMenuProps {
  editor: GoTipeEditor;
  /** Improve first, when the editor has `defineAi` and `defineAiContext`, which answer it. */
  enableAI?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Mark toggle helpers                                                */
/* ------------------------------------------------------------------ */

function isMarkActive(editor: GoTipeEditor, markType: string): boolean {
  const state = editor.getViewState();
  return (state.toolbar.activeMarks ?? []).includes(markType);
}

/* ------------------------------------------------------------------ */
/*  Separator                                                          */
/* ------------------------------------------------------------------ */

function Separator() {
  return <div className="gotipe-bubble-menu-separator" />;
}

/* ------------------------------------------------------------------ */
/*  Formatting buttons                                                 */
/* ------------------------------------------------------------------ */

interface FormatButtonProps {
  label: string;
  mark: string;
  icon: PageIconName;
  binding: string;
  active: boolean;
  onClick: () => void;
}

function FormatButton({ label, mark, icon, binding, active, onClick }: FormatButtonProps) {
  return (
    <button
      type="button"
      className={active ? "active" : ""}
      aria-label={label}
      aria-pressed={active}
      aria-keyshortcuts={ariaKeys(binding)}
      data-mark={mark}
      onClick={onClick}
    >
      <PageIcon name={icon} />
      <Tip label={label} binding={binding} />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  More menu (Superscript, Subscript, Clear Formatting, Copy as MD)  */
/* ------------------------------------------------------------------ */

export function BlockEditorBubbleMenu({ editor, enableAI = false }: BlockEditorBubbleMenuProps) {
  const i18n = useBlockEditorI18n();
  const runWithFocus = useCallback(
    (apply: (chain: ReturnType<GoTipeEditor["chain"]>) => void) => {
      if (!editor.isEditable || editor.isDestroyed) return;
      try {
        const chain = editor.chain().focus();
        apply(chain);
        if (!chain.run()) throw new Error("The editor declined the formatting change");
      } catch (failure) {
        editor.reportError(
          new GoTipeError(
            "TRANSFORM_ERROR",
            failure instanceof Error ? failure.message : String(failure),
          ),
        );
      }
    },
    [editor],
  );

  const handleAIImprove = useCallback(() => {
    editor.emit("executeAiCommand", { commandId: "rewrite" });
  }, [editor]);
  const improve = enableAI && aiControls(editor).improve;

  return (
    <BubbleMenu
      editor={editor}
      ariaLabel={i18n.t("a11y.toolbarLabel")}
      className="gotipe-selection-menu"
    >
      {() => (
        <SelectionTools
          editor={editor}
          improve={improve}
          run={runWithFocus}
          onImprove={handleAIImprove}
        />
      )}
    </BubbleMenu>
  );
}

function SelectionTools({
  editor,
  improve,
  run,
  onImprove,
}: {
  editor: GoTipeEditor;
  improve: boolean;
  run: (apply: (chain: ReturnType<GoTipeEditor["chain"]>) => void) => void;
  onImprove: () => void;
}) {
  const i18n = useBlockEditorI18n();
  const row = useRef<HTMLDivElement>(null);
  const hidden = useSelectionLayout(row, improve);
  return (
    <div ref={row} className="gotipe-selection-track">
      {improve && (
        <button
          type="button"
          className="gotipe-bubble-model"
          aria-label={i18n.t("editor.improveLabel")}
          onClick={onImprove}
        >
          <PageIcon name="sparkle" />
          <Tip label={i18n.t("editor.improve")} />
        </button>
      )}
      <BlockTypeDropdown editor={editor} />
      <Separator />
      {PRIMARY_MARKS.filter((mark) => !hidden.has(mark)).map((mark) => (
        <FormatButton
          key={mark}
          label={i18n.t(`toolbar.${mark}`)}
          mark={mark}
          icon={mark}
          binding={MARK_KEYS[mark]}
          active={isMarkActive(editor, mark)}
          onClick={() =>
            run((chain) => {
              chain.toggleMark(mark);
            })
          }
        />
      ))}
      {!hidden.has("link") && <LinkEditor editor={editor} atSelection />}
      <span className="gotipe-selection-space" />
      <MoreMenu editor={editor} overflow={hidden} />
    </div>
  );
}
