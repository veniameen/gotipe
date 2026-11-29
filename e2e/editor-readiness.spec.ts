import type { GoTipeEditor } from "@gotipe/core";
import { type Page, expect, test } from "@playwright/test";
import { waitForEditorHook } from "./helpers/editor-readiness";

const MESSAGE = "Atoms editor hook must expose setContent before reset";

async function seedAfterReadiness(page: Page): Promise<void> {
  await waitForEditorHook(page, "__GOTIPE_ATOMS_EDITOR__", MESSAGE);
  await page.evaluate(() => {
    const editor = (window as Window & { __GOTIPE_ATOMS_EDITOR__?: GoTipeEditor })
      .__GOTIPE_ATOMS_EDITOR__;
    if (!editor || typeof editor.setContent !== "function")
      throw new Error("Atoms editor hook is unavailable for reset");
    editor.setContent({
      version: 1,
      blocks: [
        {
          id: "readiness-root",
          type: "paragraph",
          attrs: {},
          children: [],
          content: [{ text: "Ready after publication", marks: [] }],
        },
      ],
    });
  });
}

async function holdMountedHook(page: Page, releaseAfterProbe: boolean) {
  await page.goto("/#atoms");
  await expect(page.locator("[data-gotipe-content]")).toBeVisible();
  await waitForEditorHook(page, "__GOTIPE_ATOMS_EDITOR__", MESSAGE);
  return page.evaluateHandle((releaseAfterProbe) => {
    const key = "__GOTIPE_ATOMS_EDITOR__";
    const host = window as Window & { __GOTIPE_ATOMS_EDITOR__?: GoTipeEditor };
    const editor = host[key];
    const descriptor = Object.getOwnPropertyDescriptor(window, key);
    if (
      !editor ||
      !descriptor ||
      editor.isDestroyed ||
      !editor.element?.isConnected ||
      editor.element !== document.querySelector("[data-gotipe-content]")
    ) {
      throw new Error("Expected the actual mounted atoms editor");
    }
    const before = editor.getJSON();
    const originalSetContent = editor.setContent;
    let seedCalls = 0;
    let heldProbes = 0;
    editor.setContent = function (content, options) {
      seedCalls++;
      return originalSetContent.call(this, content, options);
    };
    Object.defineProperty(window, key, {
      configurable: true,
      get() {
        heldProbes++;
        if (releaseAfterProbe) queueMicrotask(() => Object.defineProperty(window, key, descriptor));
        return undefined;
      },
    });
    return {
      snapshot: () => ({ before, document: editor.getJSON(), seedCalls, heldProbes }),
      restore() {
        editor.setContent = originalSetContent;
        Object.defineProperty(window, key, descriptor);
      },
    };
  }, releaseAfterProbe);
}

test.describe("Atoms fixture readiness", () => {
  test("waits for the mounted editor hook and seeds once after publication", async ({ page }) => {
    const gate = await holdMountedHook(page, true);
    try {
      await seedAfterReadiness(page);
      const snapshot = await gate.evaluate((control) => control.snapshot());
      expect(snapshot.heldProbes).toBe(1);
      expect(snapshot.seedCalls).toBe(1);
      expect(snapshot.document.blocks.map((block) => block.id)).toEqual(["readiness-root"]);
      await expect(page.locator('[data-block-id="readiness-root"]')).toHaveText(
        "Ready after publication",
      );
    } finally {
      await gate.evaluate((control) => control.restore());
      await gate.dispose();
    }
  });

  test("fails without seeding when the mounted editor hook stays absent", async ({ page }) => {
    const gate = await holdMountedHook(page, false);
    try {
      await expect(seedAfterReadiness(page)).rejects.toThrow(MESSAGE);
      const snapshot = await gate.evaluate((control) => control.snapshot());
      expect(snapshot.heldProbes).toBeGreaterThan(0);
      expect(snapshot.seedCalls).toBe(0);
      expect(snapshot.document).toEqual(snapshot.before);
      await expect(page.locator('[data-block-id="readiness-root"]')).toHaveCount(0);
    } finally {
      await gate.evaluate((control) => control.restore());
      await gate.dispose();
    }
  });
});
