import { chromium, expect } from "@playwright/test";
import { checkMarkdownCopy, checkRevertedMarkdown } from "./markdown-copy.mjs";
import { header, note, reminder, tasks } from "./markdown-file.mjs";

const TYPED = " Typed by the starter check.";
/**
 * Opens a starter as a person does: the welcome document shows, typed text lands in it, the
 * `/` menu opens on an empty line, and a `dark` class on <html> (the class shadcn/ui's theme
 * switch sets) gives the editor the dark palette.
 */
export async function checkStarterPage(url, { channel } = {}) {
  await visit(url, channel, async (page) => {
    const content = page.getByRole("textbox", { name: "Document content" });
    await content.waitFor({ timeout: 60_000 });
    await content.getByRole("heading", { name: "Welcome to GoTipe" }).waitFor();

    const intro = content.locator('[data-block-id="welcome-intro"]');
    await intro.click();
    await page.keyboard.press("End");
    await page.keyboard.type(TYPED);
    await intro.filter({ hasText: TYPED.trim() }).waitFor({ timeout: 5_000 });

    await page.keyboard.press("Enter");
    await page.keyboard.type("/");
    await page
      .getByRole("listbox")
      .getByRole("option", { name: /^Heading 1/ })
      .waitFor();
    await page.keyboard.press("Escape");

    await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.locator('[data-theme="dark"] > .gotipe-block-editor').waitFor({ timeout: 5_000 });
  });
}

export async function checkViteStarterPage(url, { channel } = {}) {
  await checkStarterPage(url, { channel });
  await visit(new URL("?markdown", url).href, channel, checkMarkdownCopy);
  await visit(new URL("?markdown", url).href, channel, checkRevertedMarkdown);
}

export async function checkNextStarterPage(url, { channel } = {}) {
  await checkStarterPage(url, { channel });
  await visit(new URL("draft", url).href, channel, async (page) => {
    const key = "gotipe:nextjs:sample:v1";
    const saved = () => page.evaluate((name) => sessionStorage.getItem(name), key);
    const content = page.getByRole("textbox", { name: "Document content" });
    const paragraph = (text) => content.getByText(text, { exact: true });

    await paragraph("Draft A").click();
    await page.keyboard.press("End");
    await page.keyboard.type("1");
    await paragraph("Draft A1").waitFor();
    await page.reload();
    await paragraph("Draft A1").click();
    await page.keyboard.press("End");
    await page.keyboard.type("2");
    await paragraph("Draft A12").waitFor();
    await page.keyboard.press("ControlOrMeta+z");
    await paragraph("Draft A1").waitFor();
    await page.reload();
    await paragraph("Draft A1").waitFor();

    const invalid = "{unfinished";
    await page.evaluate(([name, value]) => sessionStorage.setItem(name, value), [key, invalid]);
    await page.reload();
    await page.getByRole("alert").filter({ hasText: "Could not open" }).waitFor();
    expect(await saved()).toBe(invalid);
    await expect(content).toHaveCount(0);
  });
}

export async function checkMarkdownFilePage(url, { channel } = {}) {
  await visit(url, channel, async (page) => {
    const content = page.getByRole("textbox", { name: "Markdown file", exact: true });
    await content.waitFor({ timeout: 60_000 });
    const saved = page.locator("pre[data-saved]");
    const files = {
      "a.md": note,
      "blank.md": "",
      "header.md": header,
      "reminder.md": reminder,
      "tasks.md": tasks,
    };
    const checkSaved = () => expect(saved).toHaveJSProperty("textContent", JSON.stringify(files));
    const open = async (name) => {
      await page.getByRole("button", { name, exact: true }).click();
      await content.waitFor();
    };
    await checkSaved();
    await open("Blank");
    await open("Header");
    await open("Note");
    await expect(saved).toHaveAttribute("data-writes", "0");

    // Undo must recover the original underscores, CRLF and blank line after YAML.
    await content.getByText("Draft A", { exact: true }).click();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    const frontMatter = "---\r\ntitle: Alpha\r\n---\r\n";
    files["a.md"] = frontMatter;
    await checkSaved();
    await page.keyboard.press("ControlOrMeta+z");
    files["a.md"] = note;
    await checkSaved();
    await page.keyboard.press("ControlOrMeta+Shift+z");
    files["a.md"] = frontMatter;
    await checkSaved();
    await page.keyboard.press("ControlOrMeta+z");
    files["a.md"] = note;
    await checkSaved();
    await open("Blank");
    await open("Note");
    await content.getByText("Draft A", { exact: true }).click();
    await page.keyboard.press("End");
    await page.keyboard.type("1");
    files["a.md"] = note.replace("Draft A", "Draft A1");
    await checkSaved();

    for (const [name, id, original, eol] of [
      ["Blank", "blank.md", "", "\n"],
      ["Header", "header.md", header, "\r\n"],
    ]) {
      await open(name);
      await content.click();
      await page.keyboard.insertText("Текст 🚀");
      files[id] = `${original}Текст 🚀${eol}`;
      await checkSaved();
      await page.keyboard.press("ControlOrMeta+z");
      files[id] = original;
      await checkSaved();
      await page.keyboard.type("First");
      files[id] = `${original}First${eol}`;
      await checkSaved();
      await open("Note");
      await content.getByText("Draft A1", { exact: true }).waitFor();
      await open(name);
      await content.getByText("First", { exact: true }).waitFor();
      await checkSaved();
    }

    // Replacing a word must keep the emphasis and trailing space in that same paragraph.
    await open("Reminder");
    await content.getByText("Send", { exact: true }).click();
    await page.keyboard.press("Home");
    for (const _ of "Send ") await page.keyboard.press("ArrowRight");
    for (const _ of "Friday") await page.keyboard.press("Shift+ArrowRight");
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("Friday");
    await page.keyboard.insertText("Sunday");
    files["reminder.md"] = reminder.replace("Friday", "Sunday");
    await checkSaved();
    await page.keyboard.press("ControlOrMeta+z");
    files["reminder.md"] = reminder;
    await checkSaved();
    await page.keyboard.press("ControlOrMeta+Shift+z");
    files["reminder.md"] = reminder.replace("Friday", "Sunday");
    await checkSaved();

    // Only the second marker changes. Both tasks have the same visible label.
    await open("Tasks");
    const boxes = content.getByRole("checkbox");
    await expect(content.getByText("Publish", { exact: true })).toHaveCount(2);
    await expect(boxes).toHaveCount(2);
    await expect(boxes.first()).toBeChecked();
    await expect(boxes.nth(1)).not.toBeChecked();
    await boxes.nth(1).click();
    files["tasks.md"] = tasks.replace("[ ]", "[x]");
    await checkSaved();
    await open("Reminder");
    await expect(content).toContainText("Send Sunday.");
    await checkSaved();
    await open("Tasks");
    await expect(boxes.first()).toBeChecked();
    await expect(boxes.nth(1)).toBeChecked();
    await checkSaved();
  });
}

/** Fail either kind of page on browser errors, failed requests or HTTP errors. */
async function visit(url, channel, check) {
  const browser = await chromium.launch(channel ? { channel } : {});
  const problems = [];
  try {
    const page = await browser.newPage();
    page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") {
        problems.push(`console error at ${message.location().url}: ${message.text()}`);
      }
    });
    page.on("requestfailed", (request) => {
      problems.push(`failed request: ${request.url()}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        problems.push(`${response.status()} for ${response.url()}`);
      }
    });
    await page.goto(url);
    await check(page);
  } finally {
    await browser.close();
  }
  if (problems.length > 0) throw new Error(`${url}\n${problems.join("\n")}`);
}
