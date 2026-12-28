# GoTipe starter for Next.js

A Next.js App Router app with a GoTipe block editor.

- The editor is `components/editor.tsx`, a client component. A server page can pass
  serializable `initialContent` (GoTipe JSON or HTML). Define `onChange` in a client wrapper;
  do not pass an ordinary callback from a Server Component. The README shows both files.
- At `/` a reload resets the example. For a tab draft, see `app/draft/page.tsx` and
  `app/draft/draft-editor.tsx`. Test with sample text at `/draft`. Type 1 after Draft A and
  reload the same tab. Expect Draft A1. The host writes JSON to sessionStorage on edits.
- `onChange` gets the editor: read the document with `editor.getJSON()`, `editor.getMarkdown()`
  or `editor.getHTML()`. The app stores it; GoTipe has no storage of its own.
- `BlockEditor` props, views and the page head: https://gotipe.com/docs/ui/block-editor.md
- Every docs page for agents: https://gotipe.com/llms.txt, or all of them in one file:
  https://gotipe.com/llms-full.txt
- The editor runs with `engine: "js"` and needs no WebAssembly. Collaboration needs the Rust
  engine: install `@gotipe/wasm` and use `engine: "wasm"`.
- The starter and all its GoTipe packages are MIT licensed. Keep `@gotipe/block-editor` and
  `@gotipe/theme` at 0.1.7 or later for the MIT releases.
