---
title: PDF export
description: Render a document to a tagged PDF with GoTipe's own layout and bundled fonts, in the browser or in Node.
packages: ["@gotipe/core", "@gotipe/export", "@gotipe/export-wasm"]
license: MIT
---

`exportToPdf` lays out the document with GoTipe's own block layout, wrapping and pagination,
and writes a PDF 1.7 file with a structure tree and bookmarks. In the browser and in Node,
`@gotipe/export-wasm` supplies the Rust renderer compiled to WebAssembly, including the fonts.
The native [server converter](/docs/conversion/server) uses the same layout and fonts.
The renderer never reads system fonts, fetches URLs or runs code from the document.

[Change a price in the browser](/docs/conversion/overview#try-the-proposal-in-your-browser) and download the PDF to check the table and logo.
Starting from a Markdown file? [Download the Node.js example (ZIP)](https://gotipe.com/examples/gotipe-markdown-export.zip)
and [check the PDF and Word copy after one edit](/docs/conversion/overview#convert-markdown-to-pdf-and-docx-in-nodejs).

To export the same document from a Rust application, follow the
[Cargo example for Markdown, PDF and DOCX](/docs/resources/rust#use-a-crate-from-rust).

## Install

```sh
npm install @gotipe/core @gotipe/export @gotipe/export-wasm
```

Your bundler must emit the package's `.wasm` file, and your server should send it as
`application/wasm` (otherwise loading falls back to a slower path with a console warning).
Under a Content Security Policy, `script-src` needs `'wasm-unsafe-eval'`.

## Export a document

The browser example downloads the open editor's document. To try the Node example in an
empty project, copy the [sample document](/docs/concepts/document-model#a-document) to
`document.json` and save the Node code below as `export.mjs` in the same directory.
Run `node export.mjs` from that directory. Open `document.pdf` to see the one-page
“Launch plan” with its task list and code block.

```ts tab="Browser"
import type { GoTipeEditor } from "@gotipe/core";
import { exportToPdf } from "@gotipe/export";

export async function downloadPdf(editor: GoTipeEditor) {
  const bytes = await exportToPdf(editor, {
    pageSize: "letter",
    margin: { top: 54, right: 54, bottom: 54, left: 54 },
    fontSize: 11,
    headerTemplate: "Quarterly report",
    footerTemplate: "Internal",
    lang: "en-US",
    title: "Quarterly report",
    author: "Finance team",
    resolveImage: async (source) => {
      const response = await fetch(source, { credentials: "include" });
      if (!response.ok) throw new Error(`${source}: HTTP ${response.status}`);
      return response.blob();
    },
  });
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "report.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
```

```ts tab="Node"
import { readFile, writeFile } from "node:fs/promises";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToPdf } from "@gotipe/export";

const editor = await createHeadlessEditor({ extensions: [] });
try {
  editor.setContent(JSON.parse(await readFile("document.json", "utf8")));
  await writeFile("document.pdf", await exportToPdf(editor, { pageSize: "a4" }));
} finally {
  editor.destroy();
}
```

Export works on a private copy of the document: the editor's state is never changed.

## Options

| Option | Type | Default | Description |
|---|---|---|---|
| `pageSize` | `"a4" \| "letter" \| "legal"` | `"a4"` | A4 is 595.28 × 841.89 pt, Letter 612 × 792 pt, Legal 612 × 1008 pt. |
| `margin` | `{ top, right, bottom, left }` | `72` on each side | Page margins in points (72 pt = 1 in), each from 0 to 200. |
| `fontSize` | `number` | `12` | Body text size in points, from 1 to 100. Headings scale from it. |
| `headerTemplate` | `string` | — | Plain text printed in the top margin of every page. |
| `footerTemplate` | `string` | — | Plain text printed in the bottom margin of every page. |
| `lang` | `string` | — | BCP 47 language of the text, such as `"ru"` or `"pt-BR"`. Screen readers use it to pick a voice. Without it the file declares no language. |
| `title` | `string` | — | Document title. Viewers show it as the window title. |
| `author` | `string` | — | Author in the document properties. |
| `resolveImage` | `(source: string) => Promise<Uint8Array \| Blob>` | — | Returns the bytes of an image URL. Required when the document has images that are not `data:` URLs. |

The header and footer are text, not templates: there are no variables and no page numbers.
A header or footer taller than its margin pushes the content area in. Options that leave no
room for content fail with an error, and so do a malformed `lang` and a control character in
`title` or `author`.

## Images

A `data:` image is embedded as it is. Any other source is passed to `resolveImage` once per
export, however often it occurs; your callback owns credentials and access checks. Without a
callback, such an image fails the export. An image block without a source, the placeholder
the editor inserts before an upload, exports as nothing, or as its caption when it has one.

- Formats: PNG, JPEG, GIF (the first frame) and WebP, the formats the editor uploads. SVG
  fails.
- Limits: 10 MiB of image data per image, the same as the editor's limit for files kept in
  the document, 64 MiB per export (also checked by `gotipe-convert`), 4096 pixels per side.
- An image keeps its aspect ratio. Its `width` attribute is read as CSS pixels and capped by the
  content width and the page height. The caption is printed below it, `alt` becomes the
  figure's alternative text.
- Images are stored losslessly, so a PDF with photos can be larger than the source JPEG files.

## Fonts

| Text | Font |
|---|---|
| Body text and headings | Libertinus Serif |
| Code blocks and inline code | DejaVu Sans Mono |
| Emoji | Noto Emoji (monochrome) |
| Fallback for other characters | New Computer Modern, text and math |

Each character cluster takes the first font that covers it. Text is shaped (ligatures,
combining marks, right-to-left runs, emoji sequences) and the fonts are subset, so the text
stays selectable and searchable. Latin, Cyrillic, Greek, Hebrew, Arabic, Armenian and
Georgian are covered. Chinese, Japanese, Korean and Thai are not: a character that no
bundled font covers fails the export instead of being dropped. Font licenses ship in the
package's `licenses/` folder and `THIRD_PARTY_NOTICES.md`.

## What the PDF contains

- Paragraphs and headings 1–6 (bold, ×1.7 down to ×0.9 of the body size). Headings form
  nested bookmarks.
- Bold, italic, underline, strikethrough, inline code, superscript, subscript, text color,
  highlight and links (link annotations).
- Bulleted, numbered (from the list's `start`) and task lists, nested.
- Code blocks in monospace on a light background, keywords, strings, numbers and comments
  in color. Long lines and long words wrap.
- Tables with shaded header cells, column and row spans. A row that fits stays on one page;
  a taller row continues on the next.
- Columns side by side; quotes, callouts and toggles in a box (toggles always open).
- Images with captions. Files and embeds as their name, or their address when they have
  none, linked when the address is absolute (see [Links](#links)).
- Math and raw Markdown blocks as their source text; dividers as a rule.

The structure tree tags headings, paragraphs, lists with labels, tables with spans, figures
with alternative text, captions, code, quotes and links in reading order. XMP metadata
records the producer and the page count, and the title, author and language when given.

## Long code blocks and page breaks

If a Markdown editor cuts off code blocks in a PDF, check the right edge and
the page break separately.

**Starting with Markdown?** [Export your own file](https://github.com/veniameen/gotipe-node-render-example#export-your-own-markdown-file)
and open `document.pdf` in the new `review-*` folder. Put two pages side by
side. Find the last visible line on the first page in your source. Does the
next page pick up where it left off? A long line can wrap across the break.

**Already have a PDF?** [Download the full project](https://github.com/veniameen/gotipe-node-render-example/archive/refs/heads/main.zip)
for the [clipped text check](https://github.com/veniameen/gotipe-node-render-example#check-your-pdf-for-clipped-text).
The smaller exporter ZIP omits `check-pages.mjs`. Run it from the full
project root with Node.js 24 and Poppler (`pdftotext -cropbox -tsv`).
Replace the quoted path locally. No npm install is needed.

```sh
node check-pages.mjs "../My report.pdf"
```

Open any page marked `REVIEW` in your viewer. `UNKNOWN` means the checker
couldn't measure the text on that page. Even an `OK` result can miss a line
that never made it into the PDF.
[Ask about your export](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=GoTipe%20PDF%20page%20check)
with a made-up example. The report is public. Omit documents, paths and client details.

**Compare with the sample.** Open [long-code.md](https://github.com/veniameen/gotipe-node-render-example/blob/main/long-code.md)
beside the [two-page PDF](https://github.com/veniameen/gotipe-node-render-example/blob/main/media/long-code.pdf).
Use [check-code.mjs](https://github.com/veniameen/gotipe-node-render-example/blob/main/check-code.mjs)
to compare the extracted text with this specific sample. Look at the page too.
Text extraction can still find a clipped character.

- **Right edge.** GoTipe wraps the 203 characters between the quotes onto four
  lines. The last line of the string ends with `062063064FINISH";`.
- **Page break.** The same code block continues on page two. In this example,
  `row-27` ends the first page and `row-28` starts the next. Look for “After the code block”
  below the last line of JavaScript.

[Recreate the PDF in Node.js](https://github.com/veniameen/gotipe-node-render-example#long-code-blocks-in-markdown-to-pdf-export)
with Letter paper, one-inch margins and a 12-point body font. A different page
size or font size can move the break. With Poppler installed, run the check
from the full project's root. It ignores whitespace added by line wrapping.

```sh
node check-code.mjs media/long-code.pdf
```

## Links

A downloaded PDF has no page to resolve a relative link against, so only absolute `http:`,
`https:` and `mailto:` addresses become web links; characters outside ASCII are
percent-encoded. A link to `#` and a block ID jumps inside the PDF when that block is in the
document: it is a named destination with the block's ID, so `report.pdf#nameddest=<id>` opens
there too. Every other link keeps its text without a link: a relative or `/` path, `//host`, a
fragment that names no block or an empty placeholder, an inline `data:` upload, and any other
scheme, `javascript:` included. A link never makes the export fail. A file or embed shows its
name; without one, its address, and for an inline upload its media type (`application/pdf`)
instead of the encoded bytes. Empty file and embed placeholders export as nothing.

## Loading and size

PDF and DOCX share `@gotipe/export-wasm`: 14.7 MB, 8.6 MB gzipped, most of it fonts. It is
downloaded and initialized on the first `exportToPdf` or `exportToDocx` call and reused
afterwards. Importing the editor or `@gotipe/export` never loads it, and HTML, Markdown and
text export never need it. If loading fails, the call rejects with
`Could not load optional PDF/DOCX exporters` and the next call tries again. The error's `cause`
is the import error when the package is not installed, or the failure to fetch or start its
`.wasm` file.

## Errors

Invalid option names throw a `TypeError` before anything loads. Every other failure rejects
with an `ExportError`: its `name` is `GoTipeExportError` and its `code` says why.

| `code` | Cause |
|---|---|
| `INVALID_OPTIONS` | An option value: page size, font size, margins, `lang`, `title`, `author` |
| `IMAGE_ERROR` | An image: a URL without `resolveImage`, an unsupported format, a size limit |
| `UNSUPPORTED_BLOCK_TYPE`, `UNSUPPORTED_MARK` | A block or mark the renderer does not know |
| `FONT_NOT_FOUND` | A character no bundled font covers |
| `ENCODING_ERROR` | Content the format cannot hold, a complexity limit |
| `PARSE_ERROR` | A document that is not GoTipe JSON |
| `EXPORTER_UNAVAILABLE` | `@gotipe/export-wasm` could not be loaded; the next call tries again |

```ts
import { ExportError, exportToPdf } from "@gotipe/export";

try {
  await exportToPdf(editor);
} catch (error) {
  if (!(error instanceof ExportError) || error.code !== "FONT_NOT_FOUND") throw error;
  console.warn(`Some characters have no PDF font: ${error.message}`);
}
```

An error thrown by your `resolveImage` propagates unchanged. The message names the cause, for
example `Unsupported block type: widget` or `Font not found: No embedded font covers "中"`.

## Limitations

> [!NOTE]
> The PDF is a document layout, not a copy of the editor's CSS. It is not certified as PDF/UA
> or PDF/A.

- Table columns share the width equally; column widths and cell alignment are not applied,
  and header rows are not repeated on new pages.
- Unknown block types and marks fail. Links other than absolute `http(s)`, `mailto:` and
  `#<block ID>` stay text without a link (see [Links](#links)).
- Colors must be `#rgb`, `#rrggbb` or a basic CSS name such as `navy`.
- Images larger than 4096 pixels per side fail; scale them down before export.
- A document may have at most 64 nesting levels, 100,000 blocks, 10,000 pages and 1,024
  table columns.

## Related

- [DOCX export](/docs/conversion/docx)
- [Server-side conversion](/docs/conversion/server)
- [Import and export](/docs/conversion/overview)
- [Performance](/docs/resources/performance)
