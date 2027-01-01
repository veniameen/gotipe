# GoTipe editor for Vite and React

A Notion-style block editor in a Vite and React project, built with
[GoTipe](https://gotipe.com): the `/` menu, a drag handle, a formatting bubble, tables, to-do
lists, callouts and code, in light and dark.

[Edit a Markdown file in your browser](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown)
without installing the starter. [Check the saved copy](#open-a-markdown-file) before replacing your original.

[Try the welcome document](https://gotipe.com/examples/vite-react/). Type a few words in a
paragraph, then press Ctrl+Z (⌘Z on Mac). Did the paragraph return to its original text?
[Report the result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=React%20starter%20undo)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n3hh7umzmk2t).
Mention your browser and whether you used the demo or a local copy. Both replies are public.
Leave out your document text.

## Start

[Download the project (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip) and its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip.sha256).
Extract the ZIP and run `npm install` in `gotipe-vite-react`. Use `npm run markdown` to
[open your own file](#open-a-markdown-file) or `npm run dev` for the welcome document.

To get the source directly from GitHub, start in an empty parent directory.

```bash
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run dev
```

Open the address Vite prints and type `/` on an empty line.
To change the welcome document, edit `src/editor.tsx` and reload the page.

If installation or integration gets stuck, [ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the step you reached and any error; you do not need to build the GoTipe workspace.

## What is where

| File | Contents |
|---|---|
| `src/editor.tsx` | The editor, with the welcome document |
| `src/main.tsx` | Renders the welcome editor by default and the file example at `/?markdown` |
| [`src/markdown-file.tsx`](src/markdown-file.tsx) | Opens a local file in `PageEditor` and downloads a separate Markdown copy |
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

In the [hosted editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown),
choose **Open .md** and select a trusted UTF-8 `.md` file up to 1 MiB. Change one word,
choose **Save a copy**, then use **Open .md** to reopen the download. Did the word
change in the right place? If opening or saving failed, use the optional question link
beside the buttons to describe what happened. Leave out the file and its contents.

The local starter uses keyboard shortcuts for file actions.
Run `npm run markdown` in the installed starter. Already running `npm run dev`?
Append `?markdown` to the local URL. You should see **Release plan** and **Ship Friday.**

1. In a desktop browser, press **Ctrl+O** (**⌘O** on Mac) and choose a trusted UTF-8
   `.md` file up to 1 MiB. Keep your original outside the Vite project.
2. Change one word in a paragraph. Press **Ctrl+S** (**⌘S** on Mac). The browser
   downloads `note-copy.md`. Choose a different name if that file already exists.
3. Open the downloaded copy with the same shortcut you used in step 1. Check the word.
   To see what else changed, compare the two files in your IDE.

For a quick check, save this line in a Markdown file.

```md
[03:12] Due __Friday__ at noon.
```

Select just **Friday** and type **Monday**. Reopen the copy in your IDE. Look for
`[03:12] Due __Monday__ at noon.` with the brackets and double underscores intact.
In the same tab, undo the edit before opening another file. Save a second copy.
Compare it with the original. The timestamp and the double underscores around
`Friday` should match byte for byte.

**Did only the intended word change?** [Reply in the GitHub thread](https://github.com/veniameen/gotipe/issues/2)
with “Vite”, whether you used a sample or your own file, and what survived reopening.
Replies are public. Leave out paths, filenames and document text.

The starter reads the selected file in the tab and disables remote asset previews.
Image references stay in the Markdown. Following a link can still open another site.
There is no autosave. The browser can cancel a download, so opening a different
document may still prompt you to discard edits. Cancel if you need to save first.

[The file handler](src/markdown-file.tsx) gives [PageEditor](https://gotipe.com/docs/ui/page-editor/)
the source as `markdown`. It reads `ref.current.flush()` at save time so a keystroke
still waiting for the next frame reaches the copy. For a single literal text edit the
starter tries the original Markdown spelling. It keeps that version only if parsing
it gives the same document as the flushed draft. Other changes, including edits to
multiple paragraphs, can reformat those paragraphs. Review the diff before replacing
your file. Each open starts a new undo history.
Passing Markdown to the welcome editor’s `initialContent` would parse it as HTML.

[Check a copy offline](https://github.com/veniameen/gotipe#check-your-file-offline)
to compare a single task or word without installing the starter.

For a custom UI, [edit two notes with the MIT React adapter](https://gotipe.com/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter).
If you copy that example here, put `App.tsx` and `MarkdownFile.tsx` in `src/`.
In `src/main.tsx`, replace the `Editor` and `MarkdownFile` imports with
`import App from "./App";` and remove the `openMarkdown` constant.
Replace the entire `<main>` element inside `StrictMode` with `<App />`.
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
