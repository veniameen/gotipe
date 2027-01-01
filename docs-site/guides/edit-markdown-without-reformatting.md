---
title: Edit a Markdown file without reformatting it
description: Change one word in a release note with GoTipe and check the front matter, list markers and line endings against the original file.
packages: ["@gotipe/markdown"]
license: MIT
---

A release note in Git needs one word changed from `queued` to `ready`. Its author used a Setext heading, spaced list markers and Windows line endings. The reviewer should see one changed line. GoTipe's Markdown snapshot records the original source alongside the parsed blocks so a save can reuse the author's spelling and spacing.

## Try the editor on a local file

[Open a local draft in the browser](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown).
Choose **Open .md** and pick a trusted UTF-8 `.md` file up to 1 MiB.
Change one word in a sentence and select **Save a copy** at the top.
Reopen `note-copy.md` and compare it with the original. Did another line change?
[Answer one question](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform) about the saved copy without sharing the file.

[Run a 60-byte check in your browser](https://livecodes.io/?mode=result&config=https%3A%2F%2Fgotipe.com%2Fexamples%2Fai-markdown-byte-check.json). In this smaller note a second writer has already changed the owner to Casey. Look for `Owner: Casey.` and `Status: ready.` in the saved text. The check compares all 60 bytes, including the line endings. [Run the same check in Node.js and try two identical status lines](/docs/guides/apply-ai-edits-after-the-document-changes#change-one-of-two-identical-lines-in-markdown).

## Compare a one-word edit with the latest draft

How do I compare two Markdown files after a one-word edit? Start with the
**current** draft and a copy with just that edit. In the example above, both
files should already say `Owner: Casey.` If you change the owner and status
together, the checker sees two changed lines and skips the comparison.

1. Copy your latest Markdown file to `CURRENT.md`. Make a second copy called
   `EXPECTED.md`. Change one word in a plain paragraph in the second copy.
   Keep the line endings. Use UTF-8 files up to 1 MiB each.
2. [Download the offline checker (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
   and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
   Extract it and put the two files next to the `gotipe-markdown-check` folder.
3. Open a terminal inside that folder. With Node.js 22, 24 or 26 you can run
   both checks offline. Neither command writes to your files.

```sh
node scripts/check-plan.mjs "../CURRENT.md" --roundtrip
node scripts/check-plan.mjs "../CURRENT.md" --expect "../EXPECTED.md"
```

The first command checks two saves without edits. The second asks GoTipe to
replay your change in memory. Three **PASS** lines in that second run mean the
saved bytes matched your expected copy, even after reopening. Check the reported
line against the word you meant to change.

**SKIP** leaves the edit unverified. Check for a second change or converted line
endings. **REVIEW** points to an unexpected difference. Keep the original and
inspect that location locally.

[Ask for help on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Markdown%20file%20check)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n4qpw3dhqk2i).
What did you need to preserve, and did it survive reopening your file?
Both replies are public. Leave out paths, filenames and document text.

Have just one copy? [Test a task by line number](/docs/frameworks/react#check-your-own-markdown-plan).
If your notes use `[[links]]`, [try a one-word change next to a map](/docs/guides/edit-markdown-without-reformatting#check-wikilinks-after-fixing-a-typo).

## Make a file with details worth preserving

Start in an empty directory. The script creates a UTF-8 byte order mark, YAML front matter, a Setext heading, two list items and CRLF line endings. Writing the fixture in JavaScript makes those details reproducible in any text editor.

```sh
npm init -y
npm install --save-exact @gotipe/markdown@0.1.3
```

```js title="make-note.mjs"
import { writeFileSync } from "node:fs";

const lines = [
  "---",
  'team: "Docs"',
  "---",
  "",
  "Release notes",
  "=============",
  "",
  "*   Check the résumé",
  "*   Package the build",
  "",
  "Status: queued.",
  "",
];

writeFileSync("release.md", "\uFEFF" + lines.join("\r\n"), { flag: "wx" });
```

## Change the parsed paragraph and save with its snapshot

This example requires a single literal occurrence of the status in the file and checks that it is a paragraph with a single text span. A second occurrence, even in a code block, stops the edit. The replacement keeps the block's ID, attributes and marks. The serializer can then match the other blocks to their original source ranges.

```js title="edit-status.mjs"
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  throw new Error("Usage: node edit-status.mjs input.md output.md");
}

const bytes = readFileSync(input);
const source = bytes.toString("utf8");
assert.ok(Buffer.from(source).equals(bytes), "Expected UTF-8");
const parts = source.split("Status: queued.");
assert.equal(parts.length, 2, "Expected exactly one literal status");
const { doc, snapshot } = parseMarkdown(source);
const matches = doc.blocks.filter(
  (block) =>
    block.type === "paragraph" &&
    Array.isArray(block.content) &&
    block.content.length === 1 &&
    block.content[0].text === "Status: queued.",
);
assert.equal(matches.length, 1, "Expected one queued status paragraph");

const status = matches[0];
const revised = {
  ...doc,
  blocks: doc.blocks.map((block) =>
    block.id === status.id
      ? { ...block, content: [{ ...status.content[0], text: "Status: ready." }] }
      : block,
  ),
};
const saved = serializeMarkdown(revised, snapshot);
const expected = Buffer.from(parts.join("Status: ready."));
const candidate = Buffer.from(saved.text);
assert.ok(candidate.equals(expected), "Review the extra changes before saving");
writeFileSync(output, candidate, { flag: "wx" });
```

Run the two scripts. The exclusive write flag keeps an existing input or output file from being overwritten.

```sh
node make-note.mjs
node edit-status.mjs release.md release-updated.md
```

## Compare the bytes that Git will see

Build the expected result independently from the input by replacing its one status string. Comparing buffers checks the BOM, the accented letters, both bytes of each CRLF and the final newline along with the visible text.

```js title="check-edit.mjs"
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const before = readFileSync("release.md", "utf8");
const after = readFileSync("release-updated.md");
const expected = before.replace("Status: queued.", "Status: ready.");
assert.deepEqual(after, Buffer.from(expected, "utf8"));
console.log("Only the status changed.");
```

```sh
node check-edit.mjs
```

The check prints `Only the status changed.` Try changing the spacing of an untouched list marker in the output before running the check again. The byte comparison will catch it even though the list still renders the same way.

For a structural edit, reopen the saved file and check the block types too. [Moving indented code below a list](/docs/conversion/markdown#when-unchanged-code-needs-a-fence) can change its delimiters even when the command stays the same.

## Check wikilinks after fixing a typo

Fix the typo in `Gate opnes at nine.` A note about the pier includes a map, written as
`![[pier|map]]`. Will the four brackets survive? It depends on where the map is.

[Save check-markdown-save.mjs](https://gotipe.com/examples/check-markdown-save.mjs)
in the directory from the first example and run it with Node.js 24. To try the
demo on its own, start in an empty directory on macOS or Linux.

```sh
curl -fsSLO https://gotipe.com/examples/check-markdown-save.mjs
npm init -y
npm install --save-exact @gotipe/markdown@0.1.3
node check-markdown-save.mjs
```

```text
PASS Gate opens at nine.
REVIEW Gate opens at nine. !\[\[pier|map\]\]
```

Both notes survive a Markdown round trip without edits. The first puts the map in its
own paragraph. The snapshot also preserves inline and fenced code containing
`[[pier]]`, a table, strikethrough, a nested list and a callout. In the second,
the map sits in the **same paragraph** as the typo. GoTipe treats the wiki link as
text. When it rewrites that paragraph, it escapes the brackets. A wiki that uses
those brackets to embed a map may now show the text instead.

The built-in demo writes nothing and exits successfully after showing both cases.
To check a save from any editor, keep the original and save a separate copy.
If you changed the list spacing above, undo that change first. Run this command
on the release note files. This mode only needs Node.js.

```sh
node check-markdown-save.mjs release.md release-updated.md "Status: queued." "Status: ready."
```

In file mode, a single permitted edit gives `PASS` (exit 0). Any other byte difference gives
`REVIEW` (exit 1). An unreadable file, invalid UTF-8 input or a missing or ambiguous
match stops the check (exit 2). The match is literal, even inside code. Use sample
text on the command line because your shell can keep a history.

```js title="check-markdown-save.mjs"
import { isUtf8 } from "node:buffer";
import { readFileSync } from "node:fs";

function exactEdit(original, candidate, from, to) {
  if (!isUtf8(original) || !isUtf8(candidate) || !from || from === to) {
    throw new Error("Use UTF-8 and specify a real edit.");
  }
  const start = original.indexOf(from);
  if (start < 0 || original.indexOf(from, start + 1) !== -1) {
    throw new Error("The original must contain exactly one match.");
  }
  const expected = Buffer.concat([
    original.subarray(0, start),
    Buffer.from(to),
    original.subarray(start + Buffer.byteLength(from)),
  ]);
  return candidate.equals(expected);
}

async function demo() {
  const { parseMarkdown, serializeMarkdown } = await import("@gotipe/markdown");
  const link = "![[pier|map]]";
  const blocks = [
    "```text\n[[pier]]\n```",
    "Print `[[pier]]`.",
    "| Gate | Time |\n| --- | --- |\n| A | 09:00 |",
    "~~Cancelled~~",
    "- Pier\n  - East gate",
    "> [!NOTE]\n> Bring a pass.",
    link,
  ];
  const sentence = "Gate opnes at nine.";
  const separate = [sentence, ...blocks].join("\n\n");
  for (const note of [separate, sentence + " " + link]) {
    const source = note + "\n";
    const { doc, snapshot } = parseMarkdown(source);
    if (serializeMarkdown(doc, snapshot).text !== source) throw new Error("No-op changed the file.");
    const [first, ...rest] = doc.blocks;
    const [word, ...tail] = first.content;
    const edit = { ...word, text: word.text.replace("opnes", "opens") };
    const revised = [{ ...first, content: [edit, ...tail] }, ...rest];
    const saved = serializeMarkdown({ ...doc, blocks: revised }, snapshot).text;
    const ok = exactEdit(Buffer.from(source), Buffer.from(saved), "opnes", "opens");
    console.log(ok ? "PASS" : "REVIEW", saved.split("\n")[0]);
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  await demo();
} else {
  try {
    if (args.length !== 4) throw new Error("Expected two files and the old and new text.");
    const [before, after, from, to] = args;
    const ok = exactEdit(readFileSync(before), readFileSync(after), from, to);
    console.log(ok ? "PASS" : "REVIEW");
    if (!ok) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
```

In a save handler, compare the proposed bytes with the original revision **before**
writing. On a mismatch, keep the draft, show the diff and offer to edit the source.
Check for concurrent file changes separately. A byte match says nothing about
whether your wiki can resolve the target.

[Report the sample result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Markdown%20wikilink%20save).
Include your Node.js version and the two output lines from the built-in demo.
The report is public. Leave out your own notes and file paths.

## Check what your own editor saves

[Download two Markdown files and an offline checker (ZIP)](https://gotipe.com/examples/gotipe-two-byte-check.zip).
The first file uses CRLF line endings and the second uses LF. Both contain a YAML title
and bold text marked with double underscores.

Extract the ZIP and open the `GoTipe-two-byte-check` directory. On macOS or Linux you
can also fetch and extract the same sample from an empty directory with curl and unzip.

```sh
curl -fsSLO https://gotipe.com/examples/gotipe-two-byte-check.zip
unzip gotipe-two-byte-check.zip
cd GoTipe-two-byte-check
```

Open `sample/a.md` in your editor. Append `1` to `Draft A` and save.
Open `sample/b.md`, append `2` to `Draft B` and save. Reopen the first file and
look for `Draft A1`. Run the checker with Node.js 20 or later. No package install is required.

```sh
# After saving Draft A1 in sample/a.md and Draft B2 in sample/b.md
node check.mjs
```

A pass means only the two digits changed. The checker runs offline and prints no
document text. If your formatter converts the first file to LF, the first difference
is at byte 4, just after the opening `---`.

## Why did my edits disappear?

If edits are visible in the editor but not saved, check how the text travels to disk.
The right fix depends on where the change disappears.
After typing `1`, compare the editor text, the string passed to your save handler
and the file you reopen.

- If the handler still receives `Draft A`, check when your app reads the document.
  With [PageEditor](/docs/ui/page-editor), call `ref.current?.flush()` before saving.
- If the handler receives `Draft A1` but the file is unchanged, verify the destination
  path and wait for the write to finish before reopening it.
- If the edit appears in the second file, capture the file ID with each change.
  The [React example](/docs/frameworks/react#switch-markdown-files-without-losing-front-matter)
  sends that ID with the saved text. Its sample app keeps the text in memory, so a reload resets both notes.

If the edit survives a file switch but disappears after a reload, try the
[same two notes with tab autosave](https://veniameen.github.io/gotipe-react-markdown-example/?autosave=tab).
Add the two digits, reload the same tab, then open **b.md**. You should still see
`Draft A1` and `Draft B2` in the strings below the editor. The
[React example](/docs/frameworks/react#react-markdown-editor-with-autosave)
keeps a temporary copy in the tab. Check the original file separately if you expect a disk write.

## Keep the snapshot for the next save

In a longer editing session, store `saved.snapshot` alongside the revised document for the next serialization. Front matter lives in the snapshot. A changed block can be rewritten in the serializer's preferred syntax, so put byte-preservation assertions around the parts your application promises to leave untouched. The same codec can save the document from a live editor with `serializeMarkdown(editor.getJSON(), snapshot)`. [Markdown snapshots and editor integration](/docs/conversion/markdown)

In React, [open two files with different line endings](/docs/frameworks/react#switch-markdown-files-without-losing-front-matter).
Edit each note, reopen the first and check both YAML headers in the saved strings.

For a case where two lines change, [edit a single Markdown table cell](/docs/conversion/markdown#edit-a-markdown-table-cell-and-check-the-diff). Compare the price and the separator in the saved file.
