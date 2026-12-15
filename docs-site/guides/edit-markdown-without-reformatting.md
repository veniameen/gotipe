---
title: Edit a Markdown file without reformatting it
description: Change one word in a release note with GoTipe and check the front matter, list markers and line endings against the original file.
packages: ["@gotipe/markdown"]
license: MIT
---

A release note in Git needs one word changed from `queued` to `ready`. Its author used a Setext heading, spaced list markers and Windows line endings. The reviewer should see one changed line. GoTipe's Markdown snapshot records the original source alongside the parsed blocks so a save can reuse the author's spelling and spacing.

[Run a 60-byte check in your browser](https://livecodes.io/?mode=result&config=https%3A%2F%2Fgotipe.com%2Fexamples%2Fai-markdown-byte-check.json). In this smaller note a second writer has already changed the owner to Casey. Look for `Owner: Casey.` and `Status: ready.` in the saved text. The check compares all 60 bytes, including the line endings. [Run the same check in Node.js and try two identical status lines](/docs/guides/apply-ai-edits-after-the-document-changes#change-one-of-two-identical-lines-in-markdown).

To try a real file, the Node.js example below writes the revision to a new path and compares the entire output against the expected bytes.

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

The script looks for a status paragraph with a single text span and requires exactly one match. A mention of the same words inside a heading or code block stays untouched. It keeps the block's ID, attributes and marks. The serializer can then match the other blocks to their original source ranges.

```js title="edit-status.mjs"
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  throw new Error("Usage: node edit-status.mjs input.md output.md");
}

const { doc, snapshot } = parseMarkdown(readFileSync(input, "utf8"));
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
writeFileSync(output, saved.text, { flag: "wx" });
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
