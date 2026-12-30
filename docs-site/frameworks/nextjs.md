---
title: Next.js block editor
description: Run a rich text editor in the Next.js App Router, keep onChange in a Client Component and restore a JSON draft when the tab reloads.
packages: ["@gotipe/react", "@gotipe/block-editor", "@gotipe/theme"]
license: MIT
---

The [Next.js starter](https://github.com/veniameen/gotipe/tree/main/examples/nextjs)
uses the same [React editor](/docs/ui/block-editor) on two pages. Edit the welcome
page and reload. Your edit disappears. On the draft page, the app saves a copy
in the browser tab as you type.

## Try autosave in the Next.js App Router

The live demo saves your draft in the browser under `gotipe:nextjs:sample:v1`.
Use sample text only. Scripts on the same origin can read it. Closing the tab can erase it.

1. [Open the draft](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/). Type `1` after **Draft A** and reload the same tab. Look for **Draft A1**.
2. Append `2`, then press Ctrl+Z (Cmd+Z on Mac). Reload again. The saved text should still say **Draft A1**.
3. [Open the welcome page](https://veniameen.github.io/gotipe-nextjs-editor-example/). Type a word and reload. The word should be gone.

## Run the starter locally

Download the [Next.js App Router project (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip)
and its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip.sha256).
Extract the archive. From the directory containing the extracted `gotipe-nextjs` folder, run
these commands with Node.js 24.

```sh
cd gotipe-nextjs
npm install
npm run dev
```

Repeat the steps above on the local server. The draft is at `/draft`
(usually `http://localhost:3000/draft`) and the welcome page is at `/`.
Your local app and the hosted demo have separate storage.
You can also [use the GitHub template](https://github.com/veniameen/gotipe-nextjs-editor-example)
to start a repository with these two pages.

The starter, editor and theme all use the [MIT License](/docs/resources/licensing).
For a Markdown file with your own controls, try the [headless React adapter](/docs/frameworks/react#react-markdown-editor-with-autosave).

## Why next build fails with onChange

If prerendering stops with `Event handlers cannot be passed to Client Component props`,
look at the file that creates the callback. In the **App Router**, a page is a Server
Component by default. Putting `"use client"` in the editor file still leaves an ordinary
`onChange` function created by the server page on the wrong side of the
[Next.js boundary](https://nextjs.org/docs/app/api-reference/directives/use-client).

The [server page](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/app/draft/page.tsx)
passes only the starting content. The [client wrapper](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/app/draft/draft-editor.tsx)
defines the callback and reads browser storage after mount. Both files are in the ZIP.

```tsx title="app/draft/page.tsx"
import { DraftEditor } from "./draft-editor";

export default function DraftPage() {
  return (
    <main>
      <DraftEditor initialContent="<p>Draft A</p>" />
    </main>
  );
}
```

Stop the dev server and run `npm run build` to check prerendering. Look for both
`/` and `/draft` in the route list. If the build reports a missing `@gotipe/wasm`
module instead, [check the installed core version](/docs/getting-started/installation#the-wasm-engine).

## How Next.js restores a draft after a reload

The [starter component](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/components/editor.tsx)
reads `initialContent` once. The wrapper checks `sessionStorage` before mounting
the editor. Otherwise the sample may be on screen when the real draft arrives.

- With no `gotipe:nextjs:sample:v1` key, the editor opens the sample.
- On each change, the client stores `JSON.stringify(editor.getJSON())` under that key.
- On reload, `JSON.parse` and `decodeDocument` recover the document. The wrapper checks it against the same `FullPreset` schema as the editor. Passing the stored string directly would [treat it as HTML](/docs/concepts/content-formats).
- If reading or validation fails, the editor stays closed and leaves the stored value alone. If writing fails, copy your current text before reloading.

This example saves one small document in the [browser tab](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).
Undo history starts fresh after a reload. For a database, check access in your app
and keep a separate document ID and revision for each save. The starter sends no edits
to a server.

### Get help with a missing draft

Did you reload the same tab or open a new one? Try the same tab first.
[Report a different result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Next.js%20draft%20reload)
with the page you opened, your browser and the sample text you saw after reload.
For a local run, include your Next.js version. Leave private documents out of the public issue.
