# gotipe-export-wasm

This crate builds the PDF and DOCX renderer loaded by `@gotipe/export`.
It runs separately from the editor engine. The example uses a JavaScript
headless editor and passes a single paragraph to both writers.

## Run in Node.js

In a fresh folder with Node.js 24, install the released JavaScript packages.

```sh
npm install --save-exact @gotipe/core@0.1.6 @gotipe/export@0.1.2 @gotipe/export-wasm@0.1.1
```

Save the following as `files.mjs` and run `node files.mjs`.

```js
import { writeFile } from "node:fs/promises";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";

const editor = await createHeadlessEditor({ extensions: [] });
try {
  editor.setContent({
    version: 1,
    blocks: [{
      id: "due", type: "paragraph", attrs: {}, children: [],
      content: [{ text: "Delivery by Friday.", marks: [] }],
    }],
  });
  await writeFile("delivery.pdf", await exportToPdf(editor));
  await writeFile("delivery.docx", await exportToDocx(editor));
} finally {
  editor.destroy();
}
```

Look for “Delivery by Friday.” in `delivery.pdf` and `delivery.docx`.
Running the script again replaces both files. Use document JSON in Node.js.
Importing an HTML string requires a DOM parser.

For a native Rust application, see the
[Cargo export example](https://gotipe.com/docs/resources/rust/#use-a-crate-from-rust).
Bundled fonts carry [their own licenses](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md#third-party-notices).

[Build the bindings from source](https://gotipe.com/docs/resources/rust/#build-from-source).
The Rust crate is MIT licensed.
