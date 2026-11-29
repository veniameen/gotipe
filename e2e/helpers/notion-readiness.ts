import { type Page, expect } from "@playwright/test";

/** Wait for the development hook without changing the document, focus or selection. */
export async function waitForNotionEditorHook(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const editor = (
            window as Window & {
              __GOTIPE_NOTION_EDITOR__?: { setContent?: unknown };
            }
          ).__GOTIPE_NOTION_EDITOR__;
          return typeof editor?.setContent === "function";
        }),
      { message: "Notion editor hook must expose setContent before reset" },
    )
    .toBe(true);
}
