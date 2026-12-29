import { readFile } from "node:fs/promises";
import { expect } from "@playwright/test";

const note =
  "\uFEFF---\r\ntitle: Проверка\r\n---\r\n\r\nShip Friday.\r\n\r\n" +
  "- [ ] Read the [guide](./guide.md) 📝\r\n\r\n![Map](https://images.invalid/map.png)\r\n";

const datedNote =
  "\uFEFF---\r\nid: 0042\r\n---\r\n\r\n[03:12] Due __Friday__ at noon.\r\n\r\n" +
  "See [Friday](./Friday.md).\r\n";

async function open(page, data, name = "plan.md") {
  const chooser = page.waitForEvent("filechooser", { timeout: 5000 });
  await page.keyboard.press("ControlOrMeta+o");
  await (await chooser).setFiles({ name, mimeType: "text/markdown", buffer: Buffer.from(data) });
}

async function save(page) {
  const downloading = page.waitForEvent("download", { timeout: 5000 });
  await page.keyboard.press("ControlOrMeta+s");
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("note-copy.md");
  return readFile(await download.path());
}

async function replaceDay(page, content) {
  // The target repeats in a link, its URL and a second block. Change only the selected run.
  await open(page, datedNote);
  const target = content.locator("strong").getByText("Friday", { exact: true });
  await target.waitFor({ timeout: 5000 });
  await content.focus();
  await target.evaluate((node) => {
    const selection = getSelection();
    selection.selectAllChildren(node);
  });
  const replacement = "月曜日";
  await page.keyboard.insertText(replacement);
  await content.getByText(replacement, { exact: true }).waitFor({ timeout: 5000 });
  const changed = await save(page);
  expect(changed).toEqual(Buffer.from(datedNote.replace("Friday", replacement)));
  return { target, replacement, changed };
}

export async function checkMarkdownCopy(page) {
  const content = page.getByRole("textbox", { name: "Page", exact: true });
  // Keep file chooser interception active across successive downloads and opens.
  // StrictMode remounts the host, but each shortcut should still run just once.
  const shortcuts = [];
  page.on("filechooser", () => shortcuts.push("open"));
  page.on("download", () => shortcuts.push("save"));
  const external = [];
  await page.route("https://images.invalid/**", async (route) => {
    external.push(route.request().url());
    await route.abort();
  });
  await content.getByText("Ship Friday.", { exact: true }).waitFor();
  await open(page, note);
  await content.getByText("Read the", { exact: false }).waitFor();
  expect(await save(page)).toEqual(Buffer.from(note));

  const line = content.getByText("Ship Friday.", { exact: true });
  await line.click();
  await page.keyboard.press("End");
  for (const _letter of "Friday.") await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.type("Monday.");
  const copy = await save(page);
  expect(copy).toEqual(Buffer.from(note.replace("Friday.", "Monday.")));

  // Cancelling a switch must retain the current draft. An invalid file must do the same.
  const messages = [];
  page.on("dialog", async (dialog) => {
    messages.push(dialog.message());
    await dialog.dismiss();
  });
  await open(page, "Different note\n");
  await expect.poll(() => messages.length).toBe(1);
  expect(messages[0]).toContain("Replace your edits?");
  await open(page, Buffer.from([0xff, 0x80]));
  await expect.poll(() => messages.length).toBe(2);
  expect(messages[1]).toContain("UTF-8");
  expect(await save(page)).toEqual(copy);

  // The new file gets its own undo history, even when it matches the last edit.
  const previous = await content.elementHandle();
  await open(page, copy, "note-copy.md");
  await expect.poll(() => previous.evaluate((node) => node.isConnected)).toBe(false);
  await content.getByText("Ship Monday.", { exact: true }).click();
  await page.keyboard.press("ControlOrMeta+z");
  expect(await save(page)).toEqual(copy);
  expect(messages).toHaveLength(2);
  expect(external).toEqual([]);
  expect(shortcuts).toEqual(["open", "save", "save", "open", "open", "save", "open", "save"]);

  const { changed, replacement } = await replaceDay(page, content);

  const edited = await content.elementHandle();
  await open(page, changed, "note-copy.md");
  await expect.poll(() => edited.evaluate((node) => node.isConnected)).toBe(false);
  await content.getByText(replacement, { exact: true }).click();
  await page.keyboard.press("ControlOrMeta+z");
  expect(await save(page)).toEqual(changed);
  expect(messages).toHaveLength(2);

  // A local text substitution must never discard another edit or change a link destination.
  await content.getByText(replacement, { exact: true }).click();
  await content
    .locator("strong")
    .getByText(replacement, { exact: true })
    .evaluate((node) => {
      getSelection().selectAllChildren(node);
    });
  await page.keyboard.insertText("среда😀e\u0301");
  const second = await save(page);
  expect(second).toEqual(Buffer.from(datedNote.replace("Friday", "среда😀e\u0301")));
  await content.getByText("See", { exact: false }).last().click();
  await page.keyboard.press("Home");
  await page.keyboard.type("Now ");
  const both = (await save(page)).toString("utf8");
  expect(both).toContain("среда😀e\u0301");
  expect(both).toContain("Now See [Friday](./Friday.md).");
  expect(messages).toHaveLength(2);
}

export async function checkRevertedMarkdown(page) {
  const content = page.getByRole("textbox", { name: "Page", exact: true });
  await content.getByText("Ship Friday.", { exact: true }).waitFor();
  const messages = [];
  page.on("dialog", async (dialog) => {
    messages.push(dialog.message());
    await dialog.dismiss();
  });
  let opens = 0;
  page.on("filechooser", () => opens++);
  const { changed, target, replacement } = await replaceDay(page, content);

  // Saving flushes the edit and advances PageEditor's serialization snapshot.
  // Undo must recover the opening spelling, even after the edited paragraph was normalized.
  const warns = () =>
    page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
  expect(await warns()).toBe(true);
  await page.keyboard.press("ControlOrMeta+z");
  await target.waitFor({ timeout: 5000 });
  expect(await save(page)).toEqual(Buffer.from(datedNote));
  expect(await warns()).toBe(false);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await content.getByText(replacement, { exact: true }).waitFor({ timeout: 5000 });
  expect(await save(page)).toEqual(changed);
  expect(await warns()).toBe(true);

  // Undo the second edit only. The first replacement must remain in the file.
  await content.getByText("See", { exact: false }).last().click();
  await page.keyboard.press("Home");
  await page.keyboard.insertText("Now ");
  expect((await save(page)).toString("utf8")).toContain("Now See [Friday](./Friday.md).");
  await page.keyboard.press("ControlOrMeta+z");
  expect(await save(page)).toEqual(changed);
  expect(await warns()).toBe(true);
  await page.keyboard.press("ControlOrMeta+z");
  await target.waitFor({ timeout: 5000 });
  expect(await warns()).toBe(false);

  // The task has the same text in both states. Compare the checkbox and its spelling too.
  const task = "*   [X] __Publish__  \r\n";
  await open(page, task);
  const checkbox = content.getByRole("checkbox");
  await expect(checkbox).toBeChecked();
  await checkbox.click();
  await expect(checkbox).not.toBeChecked();
  expect(await save(page)).toEqual(Buffer.from(task.replace("[X]", "[ ]")));
  await content.focus();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(checkbox).toBeChecked();
  expect(await save(page)).toEqual(Buffer.from(task));
  expect(await warns()).toBe(false);
  expect(opens).toBe(2);
  expect(messages).toEqual([]);
}
