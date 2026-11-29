import { type Page } from "@playwright/test";
import { waitForEditorHook } from "./editor-readiness";

/** Wait for the development hook without changing the document, focus or selection. */
export async function waitForNotionEditorHook(page: Page): Promise<void> {
  await waitForEditorHook(
    page,
    "__GOTIPE_NOTION_EDITOR__",
    "Notion editor hook must expose setContent before reset",
  );
}
