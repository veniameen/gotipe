import { readFile } from "node:fs/promises";
import { expect } from "@playwright/test";

const note =
  "\uFEFF---\r\ntitle: Проверка\r\n---\r\n\r\nShip Friday.\r\n\r\n" +
  "- [ ] Read the [guide](./guide.md) 📝\r\n\r\n![Map](https://images.invalid/map.png)\r\n";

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
}
