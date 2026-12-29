---
title: Import and export
description: Which formats GoTipe reads and writes in the browser, in Node and on a server, and the @gotipe/export API for HTML, Markdown and plain text.
packages: ["@gotipe/export", "@gotipe/core", "@gotipe/markdown"]
license: MIT
---

GoTipe's own document JSON is the only lossless format: it keeps every block, attribute,
mark and ID. Everything else is a conversion. Use HTML, Markdown and plain text for
publishing, search and copy; PDF and DOCX for files people download; Markdown and HTML to
bring content in. No converter fetches URLs on its own.

## Formats

| Format | Import | Export in the browser | Export in Node | Export on a server |
|---|---|---|---|---|
| GoTipe JSON | `createEditor({ content })`, `editor.setContent(doc)` | `editor.getJSON()` | `editor.getJSON()` | `gotipe-convert json`, Cloud `json` |
| HTML | `editor.setContent(html)`, browser only | `exportToHtml`, `serializeHtml` | `exportToHtml`, `renderToHtml` | `gotipe-convert html`, Cloud `html` |
| Markdown (GFM) | `parseMarkdown` from `@gotipe/markdown`, `gotipe-convert parse-markdown` | `exportToMarkdown` | `exportToMarkdown`, `renderToMarkdown` | `gotipe-convert markdown`, Cloud `markdown` |
| Plain text | — | `exportToPlainText` | `exportToPlainText`, `renderToText` | `gotipe-convert plaintext`, Cloud `plaintext` |
| PDF | — | [`exportToPdf`](/docs/conversion/pdf) | `exportToPdf` | `gotipe-convert pdf`, Cloud `pdf` |
| DOCX | — | [`exportToDocx`](/docs/conversion/docx) | `exportToDocx` | `gotipe-convert docx`, Cloud `docx` |
| ProseMirror, Tiptap, Slate, Lexical JSON | [`@gotipe/migration`](/docs/conversion/migration) | — | — | — |

The server column is the native converter and GoTipe Cloud export jobs, described in
[Server-side conversion](/docs/conversion/server). To convert a file in a shell,
[install the Rust CLI and export a Markdown table](/docs/conversion/server#convert-markdown-to-pdf-and-docx-with-the-rust-cli).

> [!NOTE]
> GoTipe does not import DOCX, PDF or Notion exports, and it does not export to other
> editors' JSON. A string passed to `setContent` is always parsed as HTML, not Markdown.

## Export a local Markdown file in the browser

[Open the exporter](https://veniameen.github.io/gotipe-node-render-example/). Wait for **Open file** to become
available. You can now disconnect and choose a trusted UTF-8 Markdown file up to 64 KiB.
For a [local PNG logo](https://github.com/veniameen/gotipe-node-render-example/tree/main/browser#export-a-local-markdown-file-to-pdf-and-word),
put `![Logo](./logo.png)` in its own paragraph and select `logo.png` with **Add PNG logo**.

Choose **Create both files**, download the PDF and DOCX, then reopen them. For a
proposal, check the revised fee and logo in both files. Edits in the tab clear
the download links and leave the original Markdown file untouched.

## Convert Markdown to PDF and DOCX in Node.js

Convert your own Markdown file to PDF and an editable Word document (DOCX).
The Node.js project reads the file once. After installation, you can export it
offline with the WebAssembly renderer in `@gotipe/export-wasm`.

[Change a sample price and download both files](#try-the-proposal-in-your-browser)
or [use your own logo](#use-your-own-logo) with the local project.

To try it with the included note, [download the Node.js project](https://gotipe.com/examples/gotipe-markdown-export.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/gotipe-markdown-export.zip.sha256).
Extract it into a new directory. With Node.js 24, run `npm ci --ignore-scripts --no-audit --no-fund`
and `npm start` in `markdown-to-pdf-docx`. On macOS or Linux with `curl`, `shasum`
and `unzip`, these commands download, verify and run the project. They stop if the directory
already exists or the checksum differs.

```sh
mkdir gotipe-review &&
  cd gotipe-review &&
  curl -fsSLO https://gotipe.com/examples/gotipe-markdown-export.zip &&
  curl -fsSLO https://gotipe.com/examples/gotipe-markdown-export.zip.sha256 &&
  shasum -a 256 -c gotipe-markdown-export.zip.sha256 &&
  unzip -q gotipe-markdown-export.zip &&
  cd markdown-to-pdf-docx &&
  npm ci --ignore-scripts --no-audit --no-fund &&
  npm start &&
  printf '%s\n' 'In note.md change Draft B2 to Draft B3 and run npm start again.' \
    'Check for Draft B3 in note.pdf and note.docx in the new review-* directory.'
```

Change **Draft B2** to **Draft B3** in `note.md` and run `npm start` again.
Each run creates a separate `review-*` directory. Compare the second list item
in `note.pdf` and `note.docx`. The new files should say **Draft B3** and the
first two should still say **Draft B2**.

**Export a note from your computer.** Start with a UTF-8 Markdown file without
images. Keep the note outside the project.
Run the command from `markdown-to-pdf-docx`. Choose the path that matches your download.

- **Small ZIP** from this guide. Put the note beside the extracted folder.
  Run `npm start -- --input "../My note.md"`. npm echoes the filename.
  To skip that echo, use `node export.mjs --input "../My note.md"`.
- **Full GitHub project**. Put the note beside the repository folder.
  Run `node export.mjs --input "../../My note.md"`.

Open `document.pdf` and `document.docx` in the new `review-*` directory.
Pick a sentence you changed and find it in both files. Keep the outputs and
your terminal history private.

The script calls `parseMarkdown` once, loads the resulting document into a headless
editor and passes it to [`exportToPdf`](/docs/conversion/pdf) and
[`exportToDocx`](/docs/conversion/docx). Word can reflow the text. Keep the Markdown
source for the next edit. The text note needs no image loader or custom extensions.

If you already have a Node.js project, [copy the single-file example](https://github.com/veniameen/gotipe/tree/main/packages/export-wasm#export-a-markdown-file-to-pdf-and-docx-in-nodejs).
It lists the four packages to install and shows how to keep the previous PDF and Word file
when you change the note.

## Export a table and a local image

Compare the same one-page proposal in [Markdown](https://gotipe.com/examples/markdown-proposal/proposal.md),
[PDF](https://gotipe.com/examples/markdown-proposal/proposal.pdf) and
[Word](https://gotipe.com/examples/markdown-proposal/proposal.docx).
Look for the logo and the EUR 240 site visit. The PDF has grid lines.
The Word file has editable table cells without borders.

### Try the proposal in your browser

Convert a sample Markdown proposal to Word (DOCX) and PDF online without installing Node.js.
[Open the example in LiveCodes](https://livecodes.io/?mode=result&config=https%3A%2F%2Fgotipe.com%2Fexamples%2Fmarkdown-proposal.json).
Change the site visit fee from EUR 240 to EUR 250 and choose **Export PDF and DOCX**.
Download both files. Check the logo and the three prices in the table.

The demo only accepts a whole number from 1 to 9999. The first export loads
the renderer and fonts (about 14 MB before compression). The files are generated
in the browser. Download them before changing the fee again.

### Export PDF and DOCX from a React editor

[Watch the 14-second video](https://gotipe.com/examples/editor-export.mp4).
In this React example, the app supplies the two export buttons above the editor.
Double-click **240** in the Site visit row and type **250**. Choose **PDF**, then
**Word (.docx)**. Both files show EUR 250, EUR 120 and EUR 90.

To add these buttons to your own app, pass the same open editor to
[`exportToPdf`](/docs/conversion/pdf#export-a-document) and
[`exportToDocx`](/docs/conversion/docx#export-a-document). Each call returns bytes.
The browser examples at those links show how to download them as files.

The [BlockEditor](/docs/ui/block-editor) component, theme and export packages all use
the [MIT License](/docs/resources/licensing).
To try the same change in [LiveCodes](#try-the-proposal-in-your-browser), enter
**250** in the fee field and choose **Export PDF and DOCX** once.

### Run the local example

Start with the [Node.js project](#convert-markdown-to-pdf-and-docx-in-nodejs).
If you already exported the note, stay in `markdown-to-pdf-docx`. Change EUR 240
to EUR 250 in `proposal.md` and run the following command in that folder.

```sh
npm run proposal
```

Open `proposal.pdf` and `proposal.docx` in the new `review-*` directory.
Both should say EUR 250 for the site visit. The other fees should still be
EUR 120 and EUR 90.

The image sits on its own line in the Markdown. Both exporters call
`resolveImage` for `./gotipe-logo-64.webp`. The callback reads a fixed file
beside the script. It rejects any other path instead of opening a file or
fetching a URL supplied by the document. Inline data images are handled by
the exporters directly.

[Report the sample proposal result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Markdown%20proposal%20export).
Did the site visit change in both files? Say whether you used the browser or Node.js.
Reports are public. Use the sample data and omit private documents, paths and credentials.

### Use your own logo

Follow the [Node.js setup](#convert-markdown-to-pdf-and-docx-in-nodejs).
Keep the Markdown file and a local image named `logo.png` together outside the project.
Give the image its own line with a blank line on each side. The name after
`./` must match the filename exactly.

```md
![Company logo](./logo.png)

| Item | Fee |
| --- | ---: |
| Site visit | EUR 250 |
```

Run one command from `markdown-to-pdf-docx`. The second argument selects the only
external image file the script reads. Replace `My proposal.md` with your filename.

**Small ZIP** from this guide, with the files beside `markdown-to-pdf-docx`

```sh
node with-logo.mjs "../My proposal.md" "../logo.png"
```

**Full GitHub project**, with the files beside the repository folder

```sh
node with-logo.mjs "../../My proposal.md" "../../logo.png"
```

Open `document.pdf` and `document.docx` in the new `review-*` folder. Check the
logo and the fee. Change EUR 250 to EUR 260 in the Markdown and run the same
command again. Look for EUR 260 in the new PDF and the editable Word cell.
The first pair should still show EUR 250.

[Ask for help or share a result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20proposal%20export).
Did both files work for your task? Say which download you used and whether
you tried your own document or the sample. The issue is public. Leave out
documents, logos, filenames, paths, client details and actual amounts.

### Save the original proposal for comparison

Download the original Markdown, logo, PDF and DOCX into a new folder.
Run these commands on macOS or Linux. The image needs to stay beside the Markdown.

```sh
(
  mkdir original-proposal &&
  cd original-proposal &&
  curl -fsSLO https://gotipe.com/examples/markdown-proposal/proposal.md &&
  curl -fsSLO https://gotipe.com/examples/markdown-proposal/gotipe-logo-64.webp &&
  curl -fsSLO https://gotipe.com/examples/markdown-proposal/proposal.pdf &&
  curl -fsSLO https://gotipe.com/examples/markdown-proposal/proposal.docx
)
```

## Install

```sh
npm install @gotipe/core @gotipe/export
```

HTML, Markdown and plain text need nothing else. PDF and DOCX also need the optional
`@gotipe/export-wasm` package, which loads on the first PDF or DOCX call. Without it the app
still builds, in Next.js too; with `@gotipe/export` 0.1.1 or older, Next.js stops at
`Module not found: Can't resolve '@gotipe/export-wasm'` until you update it or install the
package.

## Export HTML, Markdown and text

The export functions take an editor. In Node, use a headless editor from
`@gotipe/core/server`; it needs no DOM and no WASM.

```ts tab="Browser"
import { createEditor } from "@gotipe/core";
import { DefaultPreset } from "@gotipe/core/presets";
import { exportToHtml, exportToMarkdown, exportToPlainText } from "@gotipe/export";

const editor = await createEditor({
  extensions: DefaultPreset,
  content: {
    version: 1,
    blocks: [
      { id: "title", type: "heading", attrs: { level: 1 }, content: [{ text: "Release notes", marks: [] }], children: [] },
      {
        id: "intro",
        type: "paragraph",
        attrs: {},
        content: [
          { text: "Export is ", marks: [] },
          { text: "lossless", marks: [{ type: "bold", attrs: {} }] },
          { text: " for JSON only.", marks: [] },
        ],
        children: [],
      },
    ],
  },
});

const html = exportToHtml(editor, { classPrefix: "doc-", inlineStyles: true });
const markdown = exportToMarkdown(editor); // "# Release notes\n\nExport is **lossless** for JSON only.\n"
const text = exportToPlainText(editor); // "Release notes\nExport is lossless for JSON only."
```

```ts tab="Node"
import { readFile, writeFile } from "node:fs/promises";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToHtml, exportToMarkdown, exportToPlainText } from "@gotipe/export";

const document = JSON.parse(await readFile("document.json", "utf8"));
const editor = await createHeadlessEditor({ extensions: [] });
try {
  editor.setContent(document);
  await writeFile("document.html", exportToHtml(editor, { inlineStyles: true }));
  await writeFile("document.md", exportToMarkdown(editor));
  await writeFile("document.txt", exportToPlainText(editor));
} finally {
  editor.destroy();
}
```

A headless editor with `extensions: []` has no schema, so it accepts any block types.

## exportToHtml

`exportToHtml(editor, options?)` returns one HTML element per block, separated
by newlines. The fragment omits the surrounding `html` and `body` elements.

| Option | Type | Default | Description |
|---|---|---|---|
| `classPrefix` | `string` | — | Adds one class per block from the prefix and the block type: `"doc-"` gives `doc-paragraph`, `doc-bulletList`. Must match `^[a-zA-Z_][a-zA-Z0-9_-]*$`. |
| `inlineStyles` | `boolean` | `false` | Adds neutral inline styles (spacing, table borders, code background) so the fragment reads well on its own page. The earlier name `includeStyles` is still accepted. |

Any other option name throws a `TypeError` before work starts. Text is escaped; link targets
pass `toSafeHref` (`http:`, `https:`, `mailto:` or a relative URL); image sources accept
`http(s)`, relative URLs and base64 `data:` URLs of PNG, JPEG, GIF and WebP; colors pass
`toSafeColor`. The result does not include your application's CSS.

| Block | HTML |
|---|---|
| `paragraph`, `heading` | `<p>`, `<h1>`–`<h6>` |
| `bulletList`, `orderedList`, `listItem` | `<ul>`, `<ol start>`, `<li>` |
| `todoList`, `todoItem` | `<ul class="todo-list">` with a disabled checkbox per `<li>` |
| `codeBlock` | `<pre><code class="language-…">`; no class for plain text (`""`, `plain`, `plaintext`) |
| `blockquote`, `divider` | `<blockquote>`, `<hr>` |
| `callout` | `<div class="callout">` |
| `image` | `<figure><img>`, with `<figcaption>` when there is a caption |
| `table`, `tableRow`, `tableHeader`, `tableCell` | `<table>`, `<tr>`, `<th>`, `<td>` with `colspan`, `rowspan` and `text-align` |
| `toggle` | `<details><summary>`, `open` kept |
| `columns`, `column` | `<div class="columns">`, `<div class="column">` |
| `file`, `embed` | `<p><a href>` with the file name, or the address without one |
| other types, `math`, `markdownRaw` | `<p>` with the block's text, then its children |

A block's children are always written, also under a paragraph, heading, image or file.

Marks become `<strong>`, `<em>`, `<u>`, `<s>`, `<code>`, `<sup>`, `<sub>`, `<a href title>`,
`<span style="color:…">` for text color and `<mark style="background:…">` for highlight.

Two functions in `@gotipe/core` use the same serializer without an editor:

- `serializeHtml(blocks, { classPrefix, inlineStyles })` — synchronous, DOM-free.
- `renderToHtml(document, { classPrefix, inlineStyles, blockRenderers })` from
  `@gotipe/core/server` — async; `blockRenderers` maps a block type to a function that returns
  HTML. That HTML is inserted as is, so it is your code's responsibility to escape it.

All three accept `inlineStyles` and its earlier name `includeStyles`. Without options,
`exportToHtml(editor)` returns `editor.getHTML()`, which uses the same serializer on the JS and
WASM engines; the server's `gotipe-convert html` writes the same HTML too.

## exportToMarkdown

`exportToMarkdown(editor)` returns `editor.getMarkdown()`: canonical GitHub-flavoured Markdown
for the current document. It has no options; passing any throws a `TypeError`. Empty blocks
are left out, and front matter is not written: it is not part of the document.

To save an existing file without rewriting it, keep its parse snapshot and call
`serializeMarkdown(editor.getJSON(), snapshot)` from `@gotipe/markdown` — see
[Markdown](/docs/conversion/markdown). `exportToMarkdown` takes an editor, not a file, so it
does not keep source bytes or front matter. `PageEditor` does this for you.

## exportToPlainText

`exportToPlainText(editor)` returns the text of every block in document order. Blocks and
nested blocks are separated by `\n`, cells of a table row by a tab. Marks, links and images
are dropped.

## Import

- **JSON** — `createEditor({ content: doc })` or `editor.setContent(doc)`. A document that does
  not match the editor's schema throws `VALIDATION_ERROR`; check first with
  `editor.validate(doc)`.
- **HTML** — `editor.setContent(html)`. The string is parsed with `DOMParser` into an inert
  document and converted to blocks; it is never inserted into the page. Headings, paragraphs,
  lists, task lists, quotes, code blocks, images and figures, tables with spans, `<details>`,
  rules and inline formatting are kept. `<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`,
  `<template>`, `<noscript>` and form inputs are dropped; other containers are flattened.
  Without `DOMParser` (Node), markup throws `PARSE_ERROR`.
- **Markdown** — `parseMarkdown(text).doc` from `@gotipe/markdown`, then `setContent`. See
  [Markdown](/docs/conversion/markdown) for the node types the parser produces.
- **Other editors** — [Migration](/docs/conversion/migration).

## Related

- [Content formats](/docs/concepts/content-formats)
- [PDF export](/docs/conversion/pdf) and [DOCX export](/docs/conversion/docx)
- [Server-side conversion](/docs/conversion/server)
- [Security](/docs/resources/security)
