# GoTipe editor for Next.js

A Notion-style block editor in a Next.js App Router project, built with
[GoTipe](https://gotipe.com): the `/` menu, a drag handle, a formatting bubble, tables, to-do
lists, callouts and code, in light and dark.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fveniameen%2Fgotipe%2Ftree%2Fmain%2Fexamples%2Fnextjs&project-name=gotipe-editor&repository-name=gotipe-editor)

[Try the draft in your browser](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/).
Type `1` after **Draft A** and reload the same tab. **Draft A1** should still be there.
On the [welcome page](https://veniameen.github.io/gotipe-nextjs-editor-example/), the edit disappears.
Use sample text only. A draft lives in the tab and can be read by scripts on the same origin.

## Start

[Download the Next.js project (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip) and its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip.sha256).
Extract the ZIP.
Open the folder containing `package.json`, run `npm install`, then `npm run dev`.
To change the welcome document, edit `components/editor.tsx` and reload the page.

To fetch the source from GitHub instead, start in an empty parent directory.

```bash
npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs
cd my-editor
npm run dev
```

Open http://localhost:3000 and type `/` on an empty line. Close the menu with Escape.
Type a few words and press Ctrl+Z (⌘Z on Mac). Did the original paragraph return?
[Share the result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Next.js%20starter%20undo).
The report is public. Leave out your document text.

If installation or integration gets stuck, [ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the step you reached and any error; you do not need to build the GoTipe workspace.

## What is where

| File | Contents |
|---|---|
| `components/editor.tsx` | The editor: a client component with the welcome document |
| `app/page.tsx` | The page that renders `<Editor />` |
| `app/globals.css` | Gives the page the editor's background and text colours |

The editor is created in the browser after the page mounts. During server rendering, and until
the editor exists, `BlockEditor` shows a loading skeleton.

`.stackblitzrc` starts the dev server with webpack on StackBlitz, which cannot run Turbopack;
`npm run dev` elsewhere keeps Turbopack.

## Keep the document

### Keep a draft across reloads

Open `/draft` in the running app. Type `1` after **Draft A** and reload the same tab.
You should see **Draft A1**. On the home page, edits still disappear on reload.

The [server page](app/draft/page.tsx) supplies the sample text. The
[client component](app/draft/draft-editor.tsx) reads a draft before mounting the editor
and saves the whole document as JSON on every edit. Only a missing key starts the sample.
If storage fails during editing, copy your text before you reload.

Use sample text only. Scripts on the same origin can read this tab's storage.
This example has one key for one note and no server storage. For the callback error
during `next build`, see [Next.js App Router and onChange](https://gotipe.com/docs/frameworks/nextjs/).

### Read changes in your own component

`<Editor />` takes the document to open and calls `onChange` after every edit.
The starter's `app/page.tsx` is a Server Component: pass serializable document data from it,
and define the callback inside a Client Component. An ordinary `onChange` function cannot
cross the [server/client boundary](https://nextjs.org/docs/app/api-reference/directives/use-client).

Create `components/document-editor.tsx`:

```tsx
"use client";

import type { Document } from "@gotipe/core";
import { Editor } from "./editor";

export function DocumentEditor({
  initialContent,
}: {
  initialContent: Document | string;
}) {
  return (
    <Editor
      initialContent={initialContent}
      onChange={(editor) => console.log(editor.getJSON())}
    />
  );
}
```

Then render it from `app/page.tsx`, which can remain a Server Component:

```tsx
import { DocumentEditor } from "@/components/document-editor";

export default function Home() {
  return (
    <main>
      <DocumentEditor initialContent="<p>Saved document</p>" />
    </main>
  );
}
```

This example logs changed JSON in the browser console; it does not save it. Replace that
callback body with your application's saving logic, and pass the document you loaded as
`initialContent`. Keep storage, request ordering and save-error handling in the host app.

`editor.getJSON()` returns the GoTipe document, `editor.getMarkdown()` returns Markdown and
`editor.getHTML()` returns HTML. `initialContent` takes GoTipe JSON or an HTML string, and is read
once, when the editor is created. See [content formats](https://gotipe.com/docs/concepts/content-formats/).

## Light and dark

The editor follows the operating system. If your app switches themes with a `light` or `dark`
class on `<html>`, as next-themes and shadcn/ui do, the editor follows that class instead.
Colours, fonts and the four views are covered in [theming](https://gotipe.com/docs/ui/theming/).

## Packages

`@gotipe/block-editor` is the ready UI. It needs `@gotipe/core`, `@gotipe/react`, `@gotipe/theme`,
`@gotipe/i18n`, `@gotipe/markdown`, `@gotipe/suggestions` and `@gotipe/versions`. The editor runs
with `engine: "js"` and needs no WebAssembly. For [collaboration](https://gotipe.com/docs/collaboration/overview/),
which needs the Rust engine, install `@gotipe/wasm` and use `engine: "wasm"`; see
[the WASM engine](https://gotipe.com/docs/getting-started/installation/#the-wasm-engine).

## Also with shadcn

In an existing app with shadcn/ui configured, preview the [editor component](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/components/editor.tsx) from GitHub.

```sh
npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run
```

Check the path to `editor.tsx` in the preview. If the file is new, rerun without
`--dry-run` to install it and its dependencies. If it exists, replace `--dry-run`
with `--diff` to compare the two versions before changing your file.

## Learn more

- [Block editor](https://gotipe.com/docs/ui/block-editor/): props, views and the page head
- [Quick start](https://gotipe.com/docs/getting-started/quick-start/) and [installation](https://gotipe.com/docs/getting-started/installation/)
- [llms.txt](https://gotipe.com/llms.txt) for coding agents

## License

This starter and all the GoTipe packages it uses are [free under MIT](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md).
The starter requires `@gotipe/block-editor` and `@gotipe/theme` from 0.1.7, their first MIT release.
