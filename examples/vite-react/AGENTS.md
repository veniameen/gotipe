# GoTipe starter for Vite and React

A Vite and React app with a GoTipe block editor.

- The default editor is `src/editor.tsx`. `src/main.tsx` renders `<Editor />` at `/`; pass `initialContent`
  (GoTipe JSON or HTML) and `onChange`.
- `onChange` gets the editor: read the document with `editor.getJSON()`, `editor.getMarkdown()`
  or `editor.getHTML()`. The app stores it; GoTipe has no storage of its own.
- Run `npm run markdown` or visit `/?markdown` for `src/markdown-file.tsx`. Ctrl/⌘+O opens a trusted
  UTF-8 .md file up to 1 MiB. Ctrl/⌘+S downloads a copy. Reopen it and check the intended edit.
  For Markdown source text use `PageEditor` with `markdown`. Flush pending edits before saving.
  The file example checks a single literal edit against the flushed document to keep the original markup.
  After undo, restore the original spelling only when the full document and YAML header match.
  Use the same comparison for saving, switching files and checking for unsaved edits.
  For the two-note headless example mount `App` in `src/main.tsx`. Adding `App.tsx` alone does not switch this starter.
  See https://gotipe.com/docs/frameworks/react.md and https://gotipe.com/docs/ui/page-editor.md
- `BlockEditor` props, views and the page head: https://gotipe.com/docs/ui/block-editor.md
- Every docs page for agents: https://gotipe.com/llms.txt, or all of them in one file:
  https://gotipe.com/llms-full.txt
- The editor runs with `engine: "js"` and needs no WebAssembly. Collaboration needs the Rust
  engine: install `@gotipe/wasm`, use `engine: "wasm"` and exclude `@gotipe/wasm` from
  `optimizeDeps` in `vite.config.ts`.
- The starter and all its GoTipe packages are MIT licensed. Keep `@gotipe/block-editor` and
  `@gotipe/theme` at 0.1.7 or later for the MIT releases.
