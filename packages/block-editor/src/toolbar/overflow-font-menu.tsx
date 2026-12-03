import type { GoTipeEditor } from "@gotipe/core";
import { useId } from "react";
import { useFormatReason } from "../components/formatting/reasons";
import { Tip } from "../components/formatting/tip";
import { useFormattingMenu } from "../components/formatting/use-formatting-menu";
import { useBlockEditorI18n } from "../i18n/strings";
import { PageIcon } from "../page/icons";
import { FontFamilyPicker, FontSizeStepper } from "../text/font";

/** Font controls keep their own commands and lifetime when the narrow bar groups them in More. */
export function OverflowFontMenu({ editor }: { editor: GoTipeEditor }) {
  const i18n = useBlockEditorI18n();
  const menu = useFormattingMenu(editor);
  const reason = useFormatReason(editor);
  const tip = useId();
  const label = i18n.t("toolbar.fontAndSize");
  return (
    <div className="gotipe-format-anchor">
      <button
        ref={menu.trigger}
        type="button"
        role="menuitem"
        className="gotipe-format-tool is-menu-item"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={menu.open}
        aria-disabled={reason ? true : undefined}
        aria-describedby={reason ? tip : undefined}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          if (reason) return;
          if (menu.open) menu.close();
          else menu.show();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" && !menu.open && !reason) {
            event.preventDefault();
            menu.show();
          }
        }}
      >
        <PageIcon name="letter" />
        <span className="gotipe-menu-text">{label}</span>
        <PageIcon name="chevronRight" />
        <Tip id={tip} label={reason ?? label} />
      </button>
      <div
        ref={menu.popup}
        className="gotipe-fixed-toolbar-font-popup"
        role="dialog"
        aria-label={label}
        inert={!menu.open}
        data-gotipe-formatting-popup=""
        style={{
          ...menu.style,
          ...(!menu.open ? { visibility: "hidden", pointerEvents: "none" } : {}),
        }}
        onKeyDown={menu.keydown}
      >
        <div className="gotipe-fixed-toolbar-font-tools" data-gotipe-unit-measure="">
          <FontFamilyPicker editor={editor} />
          <FontSizeStepper editor={editor} />
        </div>
      </div>
    </div>
  );
}
