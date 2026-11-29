import { type Page, expect } from "@playwright/test";

type EditorHookName = "__GOTIPE_NOTION_EDITOR__" | "__GOTIPE_ATOMS_EDITOR__";

/** Wait for the development hook without changing the document, focus or selection. */
export async function waitForEditorHook(
  page: Page,
  hookName: EditorHookName,
  message: string,
): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate((name) => {
          const editor = (
            window as Window & Partial<Record<EditorHookName, { setContent?: unknown }>>
          )[name];
          return typeof editor?.setContent === "function";
        }, hookName),
      { message },
    )
    .toBe(true);
}
