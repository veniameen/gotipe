import { expect, type Page, test } from '@playwright/test';
import type { GoTipeEditor } from '@gotipe/core';

// The fixed toolbar of the view modern (GoTipe Atlas, frame 34) in the playground's views example.
async function openModern(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/#views');
  await page.getByRole('button', { name: 'modern', exact: true }).click();
  await expect(page.getByRole('toolbar', { name: 'Formatting' })).toBeVisible();
}

type ViewsWindow = Window & { __GOTIPE_VIEWS_EDITOR__?: GoTipeEditor };

async function seedText(page: Page, selected = false) {
  await page.waitForFunction(() =>
    typeof (window as ViewsWindow).__GOTIPE_VIEWS_EDITOR__?.setContent === 'function',
  );
  await page.evaluate((selected) => {
    const editor = (window as ViewsWindow).__GOTIPE_VIEWS_EDITOR__!;
    editor.setContent({
      version: 1,
      blocks: [{ id: 'toolbar-text', type: 'paragraph', attrs: {}, content: [{ text: 'Notes — Привет 👋', marks: [] }], children: [] }],
    });
    editor.setSelection({
      anchor: { blockId: 'toolbar-text', offset: selected ? 0 : 5 },
      head: { blockId: 'toolbar-text', offset: 5 },
    });
    editor.focus();
  }, selected);
}

test.describe('Fixed toolbar (Atlas frame 34)', () => {
  test('a wide editor shows the whole bar and no “More”', async ({ page }) => {
    await openModern(page, 1440);
    const track = page.locator('.gotipe-fixed-toolbar-track');
    for (const unit of ['undo', 'redo', 'blockType', 'font', 'marks', 'align', 'insert', 'invisibles'])
      await expect(track.locator(`[data-gotipe-unit="${unit}"]`)).toBeVisible();
    await expect(page.locator('.gotipe-fixed-toolbar-more')).toHaveCount(0);
  });

  test('a phone sends what does not fit to “More”; the keys open and close it', async ({ page }) => {
    await openModern(page, 375);
    const track = page.locator('.gotipe-fixed-toolbar-track');
    // Undo, block type, bold, italic and Insert remain visible; the font leaves first
    for (const unit of ['undo', 'blockType', 'marks', 'insert'])
      await expect(track.locator(`[data-gotipe-unit="${unit}"]`)).toBeVisible();
    await expect(track.locator('[data-gotipe-unit="font"]')).toHaveCount(0);
    // the bar fits its width: nothing is cut or scrolled away
    expect(await track.evaluate((line) => line.scrollWidth - line.clientWidth)).toBeLessThanOrEqual(1);

    const more = page.locator('.gotipe-fixed-toolbar-more');
    await more.focus();
    await page.keyboard.press('ArrowDown');
    const panel = page.locator('.gotipe-fixed-toolbar-panel');
    await expect(panel).toHaveAttribute('data-open', '');
    await expect(panel.locator('[data-gotipe-unit="font"]')).toBeVisible();
    await expect(panel.locator('[data-gotipe-unit="insert"]')).toHaveCount(0);
    await expect(panel).toHaveAttribute('role', 'menu');
    await expect(panel.getByRole('menuitemcheckbox', { name: 'Strikethrough', exact: true })).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    await expect(panel.locator('button').first()).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(panel).not.toHaveAttribute('data-open', '');
    await expect(more).toBeFocused();
  });

  test('one Tab stop, the arrows move; an unavailable tool says why', async ({ page }) => {
    await openModern(page, 1024);
    const undo = page.locator('[data-history="undo"]');
    const redo = page.locator('[data-history="redo"]');
    await redo.hover();
    const tip = redo.locator('.gotipe-tip');
    await expect(tip).toBeVisible();
    await expect(tip).toHaveText('Nothing to redo');
    await expect(redo).toHaveAttribute('aria-disabled', 'true');

    await undo.focus();
    await page.keyboard.press('ArrowRight');
    await expect(redo).toBeFocused();
    await page.keyboard.press('End');
    const track = page.locator('.gotipe-fixed-toolbar-track');
    const last = await track.evaluate((line) => {
      const controls = [...line.querySelectorAll<HTMLElement>('button, input')].filter(
        (control) => !control.closest('[data-gotipe-formatting-popup]'),
      );
      return {
        focused: controls.at(-1) === document.activeElement,
        stops: controls.filter((control) => control.tabIndex === 0).length,
      };
    });
    expect(last).toEqual({ focused: true, stops: 1 });
    await page.keyboard.press('Home');
    await expect(undo).toBeFocused();
  });

  test('a tool acts on the selection and leaves it in the text', async ({ page }) => {
    await openModern(page, 1024);
    await page.evaluate(() => {
      const editor = (window as unknown as Record<string, any>).__GOTIPE_VIEWS_EDITOR__;
      const blockId = editor.getViewState().blocks[0].id;
      editor.setSelection({ anchor: { blockId, offset: 0 }, head: { blockId, offset: 6 } });
      editor.focus();
    });
    const bold = page.locator('.gotipe-fixed-toolbar [data-mark="bold"]');
    await bold.click();
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    const inText = await page.evaluate(() => {
      const selection = window.getSelection();
      const content = document.querySelector('[data-gotipe-content]');
      return !!(selection && !selection.isCollapsed && content?.contains(selection.anchorNode));
    });
    expect(inText).toBe(true);
  });

  test('one row stays the same height through resize and a longer block label', async ({ page }) => {
    await openModern(page, 1440);
    await seedText(page);
    const track = page.locator('.gotipe-fixed-toolbar-track');
    const geometry = () => track.evaluate((line) => {
      const bar = line.getBoundingClientRect();
      const controls = [...line.querySelectorAll<HTMLElement>('button, input')]
        .filter((node) => !node.closest('[data-gotipe-formatting-popup]'));
      return {
        height: bar.height,
        width: bar.width,
        rows: new Set(controls.map((node) => Math.round(node.getBoundingClientRect().top))).size,
        overflow: line.scrollWidth - line.clientWidth,
        outside: controls.filter((node) => {
          const box = node.getBoundingClientRect();
          return box.left < bar.left - 1 || box.right > bar.right + 1;
        }).length,
        labels: controls.map((node) => node.getAttribute('aria-label')),
      };
    });
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(async () => (await geometry()).outside).toBe(0);
      // Opening the actual type picker waits for the resized row to be actionable before
      // taking the baseline; the comparison then isolates changing its label.
      await track.getByRole('button', { name: 'Change block type', exact: true }).click();
      const before = await geometry();
      expect(before.rows).toBe(1);
      expect(before.overflow).toBeLessThanOrEqual(1);
      expect(before.labels).toContain('Insert block');
      await page.getByRole('option', { name: 'Heading 1', exact: true }).click();
      const after = await geometry();
      expect(after).toEqual(before);
      await track.getByRole('button', { name: 'Change block type', exact: true }).click();
      await page.getByRole('option', { name: 'Paragraph', exact: true }).click();
    }
  });

  for (const width of [320, 375]) {
    test(`compact Insert keeps its tooltip, captured caret and Undo at ${width}px`, async ({ page }) => {
      await openModern(page, width);
      await seedText(page);
      const track = page.locator('.gotipe-fixed-toolbar-track');
      const insert = track.getByRole('button', { name: 'Insert block', exact: true });
      await insert.hover();
      await expect(insert.locator('.gotipe-tip')).toHaveText('Insert block');
      await expect(insert.locator('.gotipe-tip')).toBeVisible();
      await expect(insert.locator('.gotipe-format-tool-label')).toHaveCount(0);
      await insert.focus();
      await page.keyboard.press('ArrowDown');
      const menu = page.locator('.gotipe-insert-menu');
      await expect(menu.locator('button').first()).toBeFocused();
      await expect(menu.locator('[data-insert="image"]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(menu).toHaveCount(0);
      await expect(insert).toBeFocused();
      await insert.click();
      await menu.locator('[data-insert="quote"]').click();
      const inserted = await page.evaluate(() => {
        const editor = (window as ViewsWindow).__GOTIPE_VIEWS_EDITOR__!;
        return { blocks: editor.getJSON().blocks, selection: editor.getViewState().selection };
      });
      expect(inserted.blocks.map((block) => block.type)).toEqual(['paragraph', 'blockquote']);
      expect(inserted.blocks[0]!.content).toEqual([{ text: 'Notes — Привет 👋', marks: [] }]);
      expect(inserted.selection.anchor.blockId).toBe(inserted.blocks[1]!.id);
      await track.locator('[data-history="undo"]').click();
      const restored = await page.evaluate(() => (window as ViewsWindow).__GOTIPE_VIEWS_EDITOR__!.getJSON().blocks);
      expect(restored).toEqual([inserted.blocks[0]]);
      await page.getByRole('button', { name: 'read only', exact: true }).click();
      await expect(insert).toHaveAttribute('aria-disabled', 'true');
      await insert.focus();
      await page.keyboard.press('Enter');
      await expect(menu).toHaveCount(0);
    });
  }

  test('More keeps nested formatting keyboard focus and the saved selection', async ({ page }) => {
    await openModern(page, 320);
    await seedText(page, true);
    const more = page.locator('.gotipe-fixed-toolbar-more');
    await more.click();
    const panel = page.locator('.gotipe-fixed-toolbar-panel');
    const link = panel.getByRole('menuitem', { name: 'Link', exact: true });
    await link.focus();
    await page.keyboard.press('ArrowRight');
    const linkDialog = page.locator('.gotipe-link-editor');
    await expect(linkDialog.locator('input')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(linkDialog).toHaveCount(0);
    await expect(panel).toHaveAttribute('data-open', '');
    // Link editing deliberately returns focus to the saved text selection.
    await expect(page.getByRole('textbox', { name: 'Document content' })).toBeFocused();
    expect(await page.evaluate(() => {
      const selection = window.getSelection();
      return !!selection && !selection.isCollapsed && selection.toString() === 'Notes';
    })).toBe(true);

    const font = panel.getByRole('menuitem', { name: 'Font and size', exact: true });
    await font.focus();
    await page.keyboard.press('ArrowRight');
    const fontDialog = panel.getByRole('dialog', { name: 'Font and size', exact: true });
    await expect(fontDialog).toBeVisible();
    const family = fontDialog.getByRole('button', { name: /^Font:/ });
    await expect(family).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(fontDialog.getByRole('button', { name: 'Smaller text', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(fontDialog.getByRole('spinbutton', { name: 'Font size', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(family).toBeFocused();
    await page.keyboard.press('ArrowDown');
    const families = fontDialog.getByRole('listbox', { name: 'Font', exact: true });
    await expect(families).toBeVisible();
    await expect(families.getByRole('option').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(families).toHaveCount(0);
    await expect(fontDialog).toBeVisible();
    await expect(family).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(fontDialog).toBeHidden();
    await expect(font).toBeFocused();
    await expect(panel).toHaveAttribute('data-open', '');

    const underline = panel.getByRole('menuitemcheckbox', { name: 'Underline', exact: true });
    await underline.click();
    await expect(panel).not.toHaveAttribute('data-open', '');
    const spans = await page.evaluate(() => (window as ViewsWindow).__GOTIPE_VIEWS_EDITOR__!.getJSON().blocks[0]!.content);
    expect(spans).toEqual([
      { text: 'Notes', marks: [{ type: 'underline', attrs: {} }] },
      { text: ' — Привет 👋', marks: [] },
    ]);
  });
});
