# @gotipe/export-wasm

Optional PDF and DOCX renderer for `@gotipe/export`. To export an existing GoTipe
document, install the editor core, export API and renderer:

```sh
pnpm add @gotipe/core @gotipe/export @gotipe/export-wasm
```

For a working example, follow the [PDF export guide](https://gotipe.com/docs/conversion/pdf/)
or the [DOCX export guide](https://gotipe.com/docs/conversion/docx/). Each includes a Node
script and a browser download example.

## Export a Markdown file to PDF and DOCX in Node.js

Suppose you have meeting notes in `notes.md`. One person wants a PDF to print and
another needs an editable Word file. The same parsed document can supply both.
For a first run, put the line `# Review on Friday` in a UTF-8 file named `notes.md`
in an empty directory. With Node.js 24, run these commands there:

```sh
npm init -y
npm install @gotipe/core @gotipe/markdown @gotipe/export @gotipe/export-wasm
```

Save this as `render.mjs` next to the file. The headless editor accepts the document
returned by the Markdown parser. The WebAssembly renderer loads from the installed
package when you export.

```js
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHeadlessEditor } from "@gotipe/core/server";
import { parseMarkdown } from "@gotipe/markdown";
import { exportToDocx, exportToPdf } from "@gotipe/export";

const bytes = await readFile(process.argv[2] ?? "notes.md");
const source = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
const { doc } = parseMarkdown(source);
const editor = await createHeadlessEditor({ extensions: [] });
try {
  editor.setContent(doc);
  const pdf = await exportToPdf(editor);
  const docx = await exportToDocx(editor);
  const directory = await mkdtemp("review-");
  await writeFile(join(directory, "notes.pdf"), pdf, { flag: "wx" });
  await writeFile(join(directory, "notes.docx"), docx, { flag: "wx" });
  console.log(directory);
} finally {
  editor.destroy();
}
```

Run `node render.mjs`. Open `notes.pdf` and `notes.docx` in the printed directory.
Both should say **Review on Friday**. Change Friday to Monday and run it again.
The new directory should contain Monday in both files. The first pair should still
say Friday. A disk error during the second write can leave just the PDF.

To use another note, run `node render.mjs "../My note.md"`. This example is for
text without images. For a table and a local logo, see the
[proposal with a fixed image resolver](https://gotipe.com/docs/conversion/overview/#run-the-local-example).
Word can wrap the same paragraph differently from the PDF.

## How the renderer loads

The separate WebAssembly binary includes GoTipe's PDF layout/rendering code and
bundled Unicode fonts. Its measured size is recorded during release acceptance.
The first PDF or DOCX call loads the renderer. Importing the editor or the export
package leaves it uninitialized. Applications that only need HTML, Markdown or
plain text can omit the renderer.

Browser bundlers must serve the `.wasm` file referenced by the generated module
with `application/wasm`. The Node entry initializes from the local package file.
No remote compilation service, system fonts or user document upload is used.

Unsupported block types reject with an `Error` named `GoTipeExportError` and a
stable `code` instead of producing an incomplete document. Embedded PNG/JPEG/GIF/WebP
images are decoded with bounded dimensions and memory. URL images require an explicit
`resolveImage` host callback in PDF/DOCX options; the renderer itself never fetches
them. Absolute web and mail addresses become links; relative file paths stay text.
The format guides cover links within a document.

## License

GoTipe's renderer is free for personal and commercial use under the
[MIT license](https://github.com/veniameen/gotipe/blob/main/packages/export-wasm/LICENSE).
The bundled fonts and dependencies keep their own licenses. The package includes
`licenses/` and [THIRD_PARTY_NOTICES.md](https://github.com/veniameen/gotipe/blob/main/packages/export-wasm/THIRD_PARTY_NOTICES.md).
