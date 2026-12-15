---
title: Next.js block editor
description: Run a rich text editor in the Next.js App Router, keep onChange in a Client Component and restore a JSON draft when the tab reloads.
packages: ["@gotipe/react", "@gotipe/block-editor", "@gotipe/theme"]
license: Commercial
---

Type a sentence in the [Next.js starter](https://github.com/veniameen/gotipe/tree/main/examples/nextjs)
at `/` and reload. The welcome document comes back. Try the same edit at `/draft`
and your sentence stays. Both pages use the same [React editor](/docs/ui/block-editor).
Only the second page saves a draft.

## Try autosave in the Next.js App Router

Download the [Next.js App Router project (ZIP)](https://gotipe.com/examples/starters/gotipe-nextjs.zip)
and its [SHA-256 checksum](https://gotipe.com/examples/starters/gotipe-nextjs.zip.sha256).
Extract the archive. From the directory containing the extracted `gotipe-nextjs` folder, run
these commands with Node.js 24.

```sh
cd gotipe-nextjs
npm install
npm run dev
```

Open `/draft` on the local server, usually `http://localhost:3000/draft`.
Use sample text only. Scripts on the same origin can read this tab's storage.

1. Click after **Draft A** and type `1`. Reload the same tab. Look for **Draft A1**.
2. Append `2`, then press Ctrl+Z (Cmd+Z on Mac). Reload again. The saved text should still say **Draft A1**.
3. Open `/` and edit the welcome text. Reload that page, then return to `/draft`. Only **Draft A1** should survive.

The starter code is MIT. The ready UI and theme use the
[GoTipe Commercial License](/docs/resources/licensing#commercial).
For a Markdown file with your own controls, try the [MIT React adapter](/docs/frameworks/react#react-markdown-editor-with-autosave).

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

## How sessionStorage restores the editor

The [starter component](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/components/editor.tsx)
reads `initialContent` once. The wrapper waits for the saved document before mounting
the editor. Otherwise the sample may be on screen when the real draft arrives.

- With no `gotipe:nextjs:sample:v1` key, the editor opens the sample.
- On each change, the client stores `JSON.stringify(editor.getJSON())` under that key.
- On reload, `JSON.parse` and `decodeDocument` recover the document. The wrapper checks it against the same `FullPreset` schema as the editor. Passing the stored string directly would [treat it as HTML](/docs/concepts/content-formats).
- If reading or validation fails, the editor stays closed and leaves the stored value alone. If writing fails, copy your current text before reloading.

This example saves one small document in the [browser tab](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).
Undo history starts fresh after a reload. For a database, check access in your app
and keep a separate document ID and revision for each save. The starter sends no edits
to a server.

[Report a different result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Next.js%20draft%20reload)
with the browser, Next.js version and the sample text you saw. Leave private documents out of the public issue.
