# GoTipe editor for Vite and React

A Notion-style block editor in a Vite and React project, built with
[GoTipe](https://gotipe.com): the `/` menu, a drag handle, a formatting bubble, tables, to-do
lists, callouts and code, in light and dark.

[Try the running editor](https://gotipe.com/examples/vite-react/). Type a few words in a
paragraph, then press Ctrl+Z (⌘Z on Mac). Did the paragraph return to its original text?
[Report the result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=React%20starter%20undo)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n3hh7umzmk2t).
Mention your browser and whether you used the demo or a local copy. Both replies are public.
Leave out your document text.

## Start

[Download the Vite project (ZIP)](https://gotipe.com/examples/starters/gotipe-vite-react.zip) and extract it.
Open the folder containing `package.json`, run `npm install`, then `npm run dev`.
To change the welcome document, edit `src/editor.tsx` and reload the page.

To fetch the source from GitHub instead, start in an empty parent directory.

```bash
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run dev
```

Open the address Vite prints and type `/` on an empty line.

If installation or integration gets stuck, [ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the step you reached and any error; you do not need to build the GoTipe workspace.

## What is where

| File | Contents |
|---|---|
| `src/editor.tsx` | The editor, with the welcome document |
| `src/main.tsx` | Renders `<Editor />` |
| `src/styles.css` | Gives the page the editor's background and text colours |

## Keep the document

`<Editor />` takes the document to open and calls `onChange` after every edit:

```tsx
<Editor
  initialContent={savedDocument}
  onChange={(editor) => save(editor.getJSON())}
/>
```

`editor.getJSON()` returns the GoTipe document, `editor.getMarkdown()` returns Markdown and
`editor.getHTML()` returns HTML. `initialContent` takes GoTipe JSON or an HTML string, and is read
once, when the editor is created. See [content formats](https://gotipe.com/docs/concepts/content-formats/).

## Open a Markdown file

Already have a Markdown plan? [Check a copy offline](https://github.com/veniameen/gotipe#check-your-file-offline)
before wiring up storage. Tick one task and check which line changed after saving.

For the ready UI, give [PageEditor](https://gotipe.com/docs/ui/page-editor/)
the file text in `markdown`. Use the value returned by `ref.current.flush()` when
saving. Your application reads and writes the file. Passing Markdown to this
starter’s `initialContent` would parse it as HTML.

For a custom UI, [edit two notes with the MIT React adapter](https://gotipe.com/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter).
If you copy that example here, put `App.tsx` and `MarkdownFile.tsx` in `src/`.
In `src/main.tsx`, import `App` from `"./App"` instead of importing `Editor`, and
replace the entire `<main>` element inside `StrictMode` with `<App />`.
The two file buttons should replace the welcome document. This example keeps edits in memory.

## Light and dark

The editor follows the operating system. If your app switches themes with a `light` or `dark`
class on `<html>`, as shadcn/ui does, the editor follows that class instead. Colours, fonts and
the four views are covered in [theming](https://gotipe.com/docs/ui/theming/).

## Packages

`@gotipe/block-editor` is the ready UI. It needs `@gotipe/core`, `@gotipe/react`, `@gotipe/theme`,
`@gotipe/i18n`, `@gotipe/markdown`, `@gotipe/suggestions` and `@gotipe/versions`. The editor runs
with `engine: "js"` and needs no WebAssembly. For [collaboration](https://gotipe.com/docs/collaboration/overview/),
which needs the Rust engine, install `@gotipe/wasm`, use `engine: "wasm"` and follow
[the WASM engine](https://gotipe.com/docs/getting-started/installation/#the-wasm-engine) for the
Vite dev server.

## Also with shadcn

The same component installs into an existing project with the shadcn CLI:

```bash
npx shadcn@latest add @gotipe/block-editor
```

## Learn more

- [Block editor](https://gotipe.com/docs/ui/block-editor/): props, views and the page head
- [Quick start](https://gotipe.com/docs/getting-started/quick-start/) and [installation](https://gotipe.com/docs/getting-started/installation/)
- [llms.txt](https://gotipe.com/llms.txt) for coding agents

## License

The code of this starter is MIT. It installs `@gotipe/block-editor` and `@gotipe/theme`, which
are under the GoTipe Commercial License: free for personal projects, non-profits and education,
OSI open-source projects, organisations with under USD 1M revenue in the last 12 months, and
while you evaluate or develop before production. The other GoTipe packages are MIT. See
[licensing](https://gotipe.com/docs/resources/licensing/).
