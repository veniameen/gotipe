import { type Locator, type Page, expect, test } from "@playwright/test";

const markdown = "# Document\n\nAlpha bravo charlie.\n";
const toolbar = (page: Page) => page.getByRole("toolbar", { name: "Text formatting", exact: true });
const more = (page: Page) => toolbar(page).getByRole("button", { name: "More formatting options" });
const paragraph = (page: Page) =>
  page
    .locator('[data-gotipe-page] [data-block-type="paragraph"]')
    .filter({ hasText: "Alpha bravo charlie." });

async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 780 });
  await page.goto("/?view=page#basic");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          typeof window.__GOTIPE_PAGE_EXAMPLE__?.setMarkdown === "function" &&
          typeof window.__GOTIPE_EDITOR__?.getJSON === "function",
      ),
    )
    .toBe(true);
  await page.evaluate((text) => {
    const host = window.__GOTIPE_PAGE_EXAMPLE__;
    if (!host) throw new Error("PageEditor example hook is unavailable");
    host.setMarkdown(text);
  }, markdown);
  await expect(paragraph(page)).toHaveText("Alpha bravo charlie.");
}

/** Use native pointer and keyboard selection, rather than manufacturing a DOM range. */
async function selectStart(page: Page, block: Locator, text: string, offset = 0) {
  await block.click({ position: { x: 4, y: 10 } });
  await page.keyboard.press(process.platform === "darwin" ? "Meta+ArrowLeft" : "Home");
  for (let index = 0; index < offset; index++) await page.keyboard.press("ArrowRight");
  for (const _ of text) await page.keyboard.press("Shift+ArrowRight");
  await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe(text);
  // The browser dispatches selectionchange after updating its native range.
  await expect
    .poll(() => page.evaluate(() => window.__GOTIPE_EDITOR__!.getViewState().selection))
    .toMatchObject({ type: "text", anchor: { offset }, head: { offset: offset + text.length } });
  await expect(toolbar(page)).toBeVisible();
}

async function geometry(page: Page) {
  return toolbar(page).evaluate((menu) => {
    const box = menu.getBoundingClientRect();
    const controls = Array.from(menu.querySelectorAll<HTMLButtonElement>("button"))
      .filter((button) => !button.closest("[data-gotipe-formatting-popup]"))
      .filter(
        (button) =>
          button.getClientRects().length && getComputedStyle(button).visibility !== "hidden",
      )
      .map((button) => ({
        name: button.getAttribute("aria-label"),
        box: button.getBoundingClientRect().toJSON(),
      }));
    const centers = controls.map(({ box: control }) => control.y + control.height / 2);
    return {
      width: box.width,
      height: box.height,
      oneRow: Math.max(...centers) - Math.min(...centers) <= 1,
      controlsFit: controls.every(
        ({ box: control }) =>
          control.x >= box.x - 0.5 &&
          control.x + control.width <= box.right + 0.5 &&
          control.y >= box.y - 0.5 &&
          control.y + control.height <= box.bottom + 0.5,
      ),
      insideViewport:
        box.x >= 7 && box.right <= innerWidth - 7 && box.y >= 7 && box.bottom <= innerHeight - 7,
      names: controls.map(({ name }) => name),
    };
  });
}

async function expectRow(page: Page, width: number) {
  await expect
    .poll(async () => {
      const row = await geometry(page);
      return {
        width: Math.round(row.width),
        oneRow: row.oneRow,
        controlsFit: row.controlsFit,
        insideViewport: row.insideViewport,
      };
    })
    .toEqual({ width, oneRow: true, controlsFit: true, insideViewport: true });
  return geometry(page);
}

async function hostWidth(page: Page, width: number) {
  // An ordinary consuming application's CSS, including a narrow host in a wide viewport.
  await page.addStyleTag({ content: `.gotipe-bubble-menu { width: ${width}px; }` });
}

test.describe("One-row selection toolbar (Atlas frame 33)", () => {
  for (const width of [320, 375]) {
    for (const theme of ["Light", "Dark"]) {
      test(`${width}px ${theme.toLowerCase()}: body and heading keep the same row`, async ({
        page,
      }) => {
        await open(page, width);
        await page
          .getByRole("banner")
          .getByRole("radio", { name: `${theme} theme` })
          .click();
        await selectStart(page, paragraph(page), "Alpha");
        const body = await expectRow(page, 292);
        expect(body.names).toEqual([
          "Change block type",
          "Bold",
          "Italic",
          "Underline",
          "Link",
          "More formatting options",
        ]);
        await expect(
          toolbar(page).getByRole("button", { name: "Change block type" }),
        ).toContainText("Paragraph");
        await expect(
          toolbar(page).getByRole("button", { name: "Change block type" }),
        ).toHaveAccessibleDescription("Paragraph");

        await selectStart(page, page.locator(".gotipe-page-title"), "Document");
        const heading = await expectRow(page, 292);
        expect(heading.height).toBe(body.height);
        expect(heading.names).toEqual(body.names);
        await expect(
          toolbar(page).getByRole("button", { name: "Change block type" }),
        ).toContainText("Heading 1");
        await expect(
          toolbar(page).getByRole("button", { name: "Change block type" }),
        ).toHaveAccessibleDescription("Heading 1");
        await expect(
          toolbar(page).getByRole("button", { name: "Insert block", exact: true }),
        ).toHaveCount(0);
      });
    }
  }

  test("viewport and host resizing keep one row and make displaced tools reachable", async ({
    page,
  }) => {
    await open(page);
    await selectStart(page, paragraph(page), "Alpha");
    const initial = await expectRow(page, 292);
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 780 });
      const current = await expectRow(page, 292);
      expect(current.height).toBe(initial.height);
      await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe("Alpha");
    }

    await hostWidth(page, 240);
    const compact = await expectRow(page, 240);
    expect(compact.height).toBe(initial.height);
    expect(compact.names).toEqual([
      "Change block type",
      "Bold",
      "Underline",
      "More formatting options",
    ]);
    await more(page).click();
    const popup = page.locator(".gotipe-block-more-menu");
    await expect(popup).toBeVisible();
    await expect(popup.locator('[data-mark="italic"]')).toBeVisible();
    await expect(popup.getByRole("menuitem", { name: "Link", exact: true })).toBeVisible();
    expect((await geometry(page)).height).toBe(initial.height);
    await page.keyboard.press("Escape");
    await expect(more(page)).toBeFocused();

    await hostWidth(page, 292);
    await expect.poll(async () => (await geometry(page)).names).toEqual(initial.names);
    expect((await expectRow(page, 292)).height).toBe(initial.height);
  });

  test("host overflow formats the captured selection and each action undoes once", async ({
    page,
  }) => {
    await open(page);
    await hostWidth(page, 240);
    await selectStart(page, paragraph(page), "Alpha");
    await expectRow(page, 240);
    const original = await page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks);
    await more(page).click();
    await page.locator('.gotipe-block-more-menu [data-mark="italic"]').click();
    await expect(paragraph(page).locator("em")).toHaveText("Alpha");
    await expect(page.getByRole("textbox", { name: "Page", exact: true })).toBeFocused();
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe("Alpha");
    await page.keyboard.press("ControlOrMeta+z");
    await expect
      .poll(() => page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks))
      .toEqual(original);

    await more(page).click();
    await page
      .locator(".gotipe-block-more-menu")
      .getByRole("menuitem", { name: "Link", exact: true })
      .click();
    const address = page.getByRole("textbox", { name: "Link address", exact: true });
    await expect(address).toBeFocused();
    await address.fill("https://example.com/guide");
    await address.press("Enter");
    await expect(paragraph(page).locator("a")).toHaveText("Alpha");
    await expect(paragraph(page).locator("a")).toHaveAttribute("href", "https://example.com/guide");
    await expect(paragraph(page)).toHaveText("Alpha bravo charlie.");
    await expect(page.getByRole("textbox", { name: "Page", exact: true })).toBeFocused();
    await page.keyboard.press("ControlOrMeta+z");
    await expect
      .poll(() => page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks))
      .toEqual(original);
  });

  test("keyboard skips hidden controls and opens Link while More is closed", async ({ page }) => {
    await open(page, 320);
    await hostWidth(page, 240);
    await selectStart(page, paragraph(page), "Alpha");
    await expectRow(page, 240);
    await toolbar(page).getByRole("button", { name: "Change block type" }).focus();
    for (const name of ["Bold", "Underline", "More formatting options"]) {
      await page.keyboard.press("Tab");
      await expect(toolbar(page).getByRole("button", { name, exact: true })).toBeFocused();
    }
    await expect(more(page)).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ArrowDown");
    const popup = page.locator(".gotipe-block-more-menu");
    await expect(popup).toBeVisible();
    const rows = popup.locator("button:not(:disabled)");
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press("End");
    await expect(rows.last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(rows.first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(popup).toHaveCount(0);
    await expect(more(page)).toBeFocused();

    await selectStart(page, paragraph(page), "Alpha");
    await expect(more(page)).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ControlOrMeta+k");
    const address = page.getByRole("textbox", { name: "Link address", exact: true });
    await expect(address).toBeFocused();
    await address.fill("https://example.com/keyboard");
    await address.press("Enter");
    await expect(paragraph(page).locator("a")).toHaveText("Alpha");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(paragraph(page).locator("a")).toHaveCount(0);
    await expect(paragraph(page)).toHaveText("Alpha bravo charlie.");
  });

  test("the Link shortcut refreshes Copy as Markdown for each new selection", async ({ page }) => {
    await open(page, 320);
    await hostWidth(page, 240);
    // Keep the real menu command and serialization; replace only the browser clipboard boundary.
    await page.evaluate(() => {
      const state = window as Window & { copiedSelections?: string[] };
      state.copiedSelections = [];
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            state.copiedSelections!.push(text);
          },
        },
      });
    });
    const copied: string[] = [];
    for (const [text, offset] of [
      ["Alpha", 0],
      ["bravo", 6],
    ] as const) {
      await selectStart(page, paragraph(page), text, offset);
      await expectRow(page, 240);
      await expect(more(page)).toHaveAttribute("aria-expanded", "false");
      await page.keyboard.press("ControlOrMeta+k");
      const address = page.getByRole("textbox", { name: "Link address", exact: true });
      await expect(address).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(address).toHaveCount(0);
      // Do not reopen More: that would refresh the captured Markdown and mask this regression.
      await expect(more(page)).toHaveAttribute("aria-expanded", "true");
      const copy = page.locator(".gotipe-block-more-menu").getByRole("menuitem", {
        name: "Copy as Markdown",
        exact: true,
      });
      await expect(copy).toBeEnabled();
      await copy.click();
      copied.push(text);
      await expect
        .poll(() =>
          page.evaluate(
            () => (window as Window & { copiedSelections?: string[] }).copiedSelections,
          ),
        )
        .toEqual(copied);
      await expect(more(page)).toHaveAttribute("aria-expanded", "false");
    }
    await expect(paragraph(page)).toHaveText("Alpha bravo charlie.");
  });

  test("relative host tool sizes fit and resizing retains focus and the selected range", async ({
    page,
  }) => {
    await open(page, 320);
    await hostWidth(page, 240);
    for (const tool of ["2rem", "calc(28px + 4px)"]) {
      const applied = await page.evaluate((value) => {
        const owner = window.__GOTIPE_EDITOR__?.element;
        if (!owner) throw new Error("The editor host element is unavailable");
        owner.style.setProperty("--gt-tool", value);
        return getComputedStyle(owner).getPropertyValue("--gt-tool").trim();
      }, tool);
      expect(applied).toBe(tool);
      await selectStart(page, paragraph(page), "Alpha");
      await expectRow(page, 240);
      const expectedSize =
        tool === "2rem"
          ? await page.evaluate(
              () => 2 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
            )
          : 32;
      await expect(more(page)).toHaveCSS("height", `${expectedSize}px`);
      const selection = await page.evaluate(
        () => window.__GOTIPE_EDITOR__!.getViewState().selection,
      );
      await more(page).focus();
      for (const width of [292, 240]) {
        await hostWidth(page, width);
        await expectRow(page, width);
        await expect(more(page)).toBeFocused();
        await expect
          .poll(() => page.evaluate(() => window.__GOTIPE_EDITOR__!.getViewState().selection))
          .toEqual(selection);
        await expect
          .poll(() => page.evaluate(() => window.getSelection()?.toString()))
          .toBe("Alpha");
      }
      await toolbar(page).getByRole("button", { name: "Underline", exact: true }).click();
      await expect(paragraph(page).locator("u")).toHaveText("Alpha");
      await page.keyboard.press("ControlOrMeta+z");
      await expect(paragraph(page).locator("u")).toHaveCount(0);
      await expect(paragraph(page)).toHaveText("Alpha bravo charlie.");
    }
  });

  test("an open Link draft survives moving between wide and compact layouts", async ({ page }) => {
    await open(page, 375);
    const original = await page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks);
    for (const [from, to] of [
      [292, 240],
      [240, 292],
    ] as const) {
      await hostWidth(page, from);
      await selectStart(page, paragraph(page), "Alpha");
      await expectRow(page, from);
      if (from === 292) {
        await toolbar(page).getByRole("button", { name: "Link", exact: true }).click();
      } else {
        await more(page).click();
        await page
          .locator(".gotipe-block-more-menu")
          .getByRole("menuitem", {
            name: "Link",
            exact: true,
          })
          .click();
      }
      const address = page.getByRole("textbox", { name: "Link address", exact: true });
      const draft = `https://example.com/draft-${from}-${to}`;
      await address.fill(draft);
      await hostWidth(page, to);
      await expectRow(page, to);
      await expect(address).toHaveValue(draft);
      await expect(address).toBeFocused();
      expect(await page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks)).toEqual(
        original,
      );
      await address.press("Enter");
      await expect(paragraph(page).locator("a")).toHaveText("Alpha");
      await expect(paragraph(page).locator("a")).toHaveAttribute("href", draft);
      await page.keyboard.press("ControlOrMeta+z");
      await expect
        .poll(() => page.evaluate(() => window.__GOTIPE_EDITOR__!.getJSON().blocks))
        .toEqual(original);
    }
  });
});
