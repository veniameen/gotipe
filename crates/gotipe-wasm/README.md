# gotipe-wasm

This crate builds the WebAssembly editor engine used by `@gotipe/core`.
An application using GoTipe collaboration needs this engine. To check that a
deployment can load it, request `"wasm"` explicitly. The automatic mode can
fall back to JavaScript.

## Run in Node.js

In a fresh folder with Node.js 24, install the released JavaScript packages.

```sh
npm install --save-exact @gotipe/core@0.1.6 @gotipe/wasm@0.1.2
```

Save the following as `engine.mjs` and run `node engine.mjs`.

```js
import assert from "node:assert/strict";
import { createEditor } from "@gotipe/core";
import { DefaultPreset } from "@gotipe/core/presets";

const editor = await createEditor({ extensions: [DefaultPreset], engine: "wasm" });
try {
  assert.equal(editor.engine, "wasm");
  console.log(editor.engine);
} finally {
  editor.destroy();
}
```

The command prints `wasm` on success. A failure to load the binary rejects
editor creation. In a browser, verify the emitted WASM asset and follow the
[engine setup guide](https://gotipe.com/docs/getting-started/engines/).

For two peers working offline in native Rust, see the
[CRDT example](https://github.com/veniameen/gotipe-collaboration-restore-example/tree/main/rust).
The PDF and DOCX bindings live in a separate crate, `gotipe-export-wasm`.

[Build the bindings from source](https://gotipe.com/docs/resources/rust/#build-from-source).
The Rust crate is MIT licensed.
