---
title: Introduction
description: Choose GoTipe npm packages for a Markdown or rich text editor, check licenses and try a working example for your framework.
---

GoTipe is a block editor for web apps. Build your own interface with the
headless packages or use [PageEditor](/docs/ui/page-editor) for React. Both options
are free under the [MIT License](/docs/resources/licensing).

Using shadcn/ui? [Preview both React components](/docs/getting-started/installation#preview-a-shadcn-component)
before adding one. Choose `block-editor` for a ready toolbar or `markdown-file`
to keep your own controls. Both are free for commercial use under MIT.

**Check “Write the migration guide”** in the sample below. In the Markdown
output, only `[ ]` should change to `[x]`. Look at the stars around `Tuesday`
and the table. Uncheck the task to restore the original.

```demo
page-editor
```

## Check a task in your own Markdown file

[Open the React editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown) in your browser. No installation or account required.

1. Choose **Open .md** and pick a trusted UTF-8 Markdown file up to 1 MiB.
2. Tick a task or change a word in a heading. Choose **Save a copy** at the top.
   Your original stays on disk.
3. Choose **Open .md** again and select the newest download (`note-copy.md`).
   Find your edit. If two tasks have the same name, check which heading it falls under.

In a long file, **Ctrl+S** saves a copy and **Ctrl+O** opens the file picker
without scrolling back up. On Mac, use **⌘S** and **⌘O**.

[Did the edit survive reopening?](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform) Choose one answer in Google Forms.
No sign-in, email address or file required.

**Check the exact bytes offline.**

[Download the MIT offline plan check (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
Extract it and open a terminal in `gotipe-markdown-check`. Use Node.js 22, 24 or 26.

To find a task line without printing the text, try the included meeting notes.

```sh
node scripts/check-plan.mjs samples/MEETING.md --task-lines
```

Look for `Task lines: 5, 6`. The command only lists candidates. Open the sample
to check the labels. **Write the migration guide** is on line 6.

For your own file, replace the path with one to a local copy. Find the task by
its label and use its current line number in place of `6`. Count from 1,
including blank lines. GoTipe checks the edit in memory.

```sh
node scripts/check-plan.mjs "../PLAN.md" --toggle 6 --summary
```

Look for three `PASS` lines covering the first save, the toggle and a save
after reopening. A different task on the same line can pass too. If the
file changed, [check a fresh copy](/docs/frameworks/react#check-your-own-markdown-plan)
with only the intended box toggled. For `SKIP` or `REVIEW`, omit `--summary`
for local details. The original stays untouched. For a file without tasks,
[try a wording change](/docs/frameworks/react#check-your-own-markdown-plan).

For your own file, [ask on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n4qpw3dhqk2i).
What did you need to preserve? What survived reopening?
Both replies are public. Omit private text, file names and paths.

### Example result with the meeting notes

To try the same check on the supplied file, run

```sh
node scripts/check-plan.mjs samples/MEETING.md --toggle 6
```

The checker marks **Write the migration guide** as done in memory. It compares
every byte with the expected edit and checks again after reopening. The file
on disk stays untouched.

```text
PASS open and save
PASS checkbox toggle on line 6
PASS reopen and save again
```

[Report a sample result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml).
Name the sample and the step that worked or failed. The issue is public.
Keep your own files private.

## What is in the box

- **Document engine.** A document is a tree of blocks with stable IDs. Every change is a
  validated, atomic transaction with undo history. The engine has two implementations of
  one contract: TypeScript, and Rust compiled to WebAssembly.
- **Markdown codec.** GitHub-flavoured Markdown in and out, written for GoTipe. Keep the source snapshot
  to reuse the bytes of unchanged blocks where the surrounding syntax allows.
- **Framework adapters** for React, Vue, Svelte and Solid.
- **Editor UI** for React: `BlockEditor` (slash menu, block handles, formatting bar,
  tables, media) and `PageEditor`, the same editor bound to a Markdown file.
- **Review**: comments, tracked suggestions, model edits and version snapshots.
- **Collaboration** on GoTipe's own CRDT, with a WebSocket provider.
- **AI** commands over a provider interface that you implement.
- **Export** to HTML, Markdown, plain text, PDF and DOCX, and **GoTipe Cloud**, a
  self-hosted server written in Go.

## Packages

Choose a package to open its guide. Check the [installation instructions](/docs/getting-started/installation#pick-your-packages)
for the other packages your app needs.

| Package | Layer | License | What you can try |
|---|---|---|---|
| [`@gotipe/core`](/docs/getting-started/quick-start) | Engine | MIT | Create a headless editor, run commands and render a document. |
| [`@gotipe/wasm`](/docs/getting-started/engines#loading-the-binary) | Engine | MIT | Load the Rust engine for real-time collaboration. |
| [`@gotipe/markdown`](/docs/conversion/markdown#edit-a-markdown-table-cell-and-check-the-diff) | Formats | MIT | Change a table cell and compare the saved Markdown with the source. |
| [`@gotipe/react`](/docs/frameworks/react#run-a-react-markdown-editor-in-vite) | Adapter | MIT | Switch between two files in a Vite app and keep their front matter. |
| [`@gotipe/vue`](/docs/frameworks/vue#example) | Adapter | MIT | Render blocks with `EditorContent` and add a formatting toolbar. |
| [`@gotipe/svelte`](/docs/frameworks/svelte-solid#share-one-svelte-store-between-two-views) | Adapter | MIT | Keep editing when one of two views closes. Supply your own renderer. |
| [`@gotipe/solid`](/docs/frameworks/svelte-solid#run-a-solidjs-editor-in-vite-and-test-undo) | Adapter | MIT | Try a custom renderer in Vite and undo a change in bold text. |
| [`@gotipe/i18n`](/docs/ui/i18n#choose-a-language) | UI support | MIT | Choose English or Russian and override interface strings. |
| [`@gotipe/block-editor`](/docs/ui/block-editor) | UI | MIT | Add a slash menu, drag handles and review panels to React. Use [PageEditor](/docs/ui/page-editor) for a Markdown file. |
| [`@gotipe/theme`](/docs/ui/theming#light-and-dark) | UI | MIT | Choose a view and switch between light and dark themes. |
| [`@gotipe/ai-ui`](/docs/ai/ui#gotipeai-ui) | UI | MIT | Add an AI command palette or toolbar to a React layout. |
| [`@gotipe/comments`](/docs/review/comments#example) | Review | MIT | Attach a comment thread to a text range. |
| [`@gotipe/suggestions`](/docs/review/suggestions#example) | Review | MIT | Track edits and accept or reject a suggestion. |
| [`@gotipe/versions`](/docs/review/versions#example) | Review | MIT | Compare snapshots with `VersionsManager` and undo a restore. |
| [`@gotipe/collaboration`](/docs/collaboration/overview#reopen-a-collaborative-markdown-file) | Collaboration | MIT | Reopen a file from shared edits and check its Markdown bytes. |
| [`@gotipe/ai`](/docs/ai/overview#proofread-a-paragraph-in-nodejs) | AI | MIT | Connect your own provider and proofread a paragraph in Node.js. |
| [`@gotipe/export`](/docs/conversion/overview#export-a-table-and-a-local-image) | Formats | MIT | Export a Markdown proposal with a table and a logo to PDF and DOCX. |
| [`@gotipe/export-wasm`](/docs/conversion/pdf) | Formats | MIT | Use the WebAssembly renderer with `@gotipe/export` to produce a PDF with embedded fonts. |
| [`@gotipe/migration`](/docs/conversion/migration#convert-a-document) | Formats | MIT | Import editor JSON and inspect the conversion report. |
| [`@gotipe/sdk`](/docs/cloud/sdk#create-a-client) | Cloud | MIT | Connect to a GoTipe Cloud server from JavaScript. |

To check the latest release, license and peer dependencies without installing a package,
replace `@gotipe/versions` in this command with the package you want.

```sh
npm view @gotipe/versions version license peerDependencies
```

The core and the Markdown codec have no third-party runtime dependencies.

> [!NOTE]
> For Vue, install `@gotipe/vue`. The separate Vue block editor is still unpublished.
> For an older installation, [check the versions in your lockfile](/docs/resources/licensing#check-an-existing-installation).

## How the pieces fit

```text
your app
 ├─ UI ........ BlockEditor, PageEditor           @gotipe/block-editor + @gotipe/theme
 ├─ adapter ... useEditor, EditorContent          @gotipe/react, @gotipe/vue
 ├─ features .. comments, suggestions, versions, collaboration, ai
 └─ core ...... createEditor → engine (JS or Rust/WASM) → @gotipe/markdown
```

1. `createEditor` builds a schema from your extensions and loads the document. The core
   renders no blocks: `editor.mount(element)` attaches input, selection and clipboard
   handling to an element.
2. A renderer draws `editor.getViewState()` into that element: `EditorContent` from
   `@gotipe/react` or `@gotipe/vue`, or your own code.
3. Every change is a [transaction](/docs/concepts/transactions).
   [Commands](/docs/concepts/commands) build transactions for you, and
   [events](/docs/concepts/events) tell the interface what changed.
4. Features plug in as [extensions](/docs/concepts/extensions) or managers on the same
   editor. Storage, links and errors go through the [host](/docs/concepts/host) you pass.

## Where to start

| You want to | Read |
|---|---|
| Add a full editor to a React app | [Try the slash menu in React](https://gotipe.com/examples/vite-react/) or follow the [quick start](/docs/getting-started/quick-start) |
| Edit Markdown files | [Switch two files with the MIT React adapter](/docs/frameworks/react#run-a-react-markdown-editor-in-vite) or use the ready [PageEditor](/docs/ui/page-editor) |
| Migrate saved editor data | [Lexical editor state](/docs/conversion/from-lexical), [Slate or Plate arrays](/docs/conversion/from-slate) or [Tiptap JSON](/docs/conversion/from-tiptap) |
| Build your own interface | [Document model](/docs/concepts/document-model), then [commands](/docs/concepts/commands) |
| Add your own block type | [Extensions](/docs/concepts/extensions) |
| Pick the JS or WASM engine | [Engines](/docs/getting-started/engines) |
| Edit together in real time | [Collaboration](/docs/collaboration/overview) |
| Save a shared Markdown file after offline edits | [Reopen a collaborative Markdown file](/docs/collaboration/overview#reopen-a-collaborative-markdown-file) |
| Render documents on a server | [Server rendering](/docs/conversion/server) |

## Help, feedback and problem reports

GitHub issues and Bluesky replies are public. Omit private text, file names,
paths and credentials.

- [Ask an integration question or share a result from your own file](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
- [Send feedback on a sample](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml).
- [Report a bug](https://github.com/veniameen/gotipe/issues/new?template=bug_report.yml).
- To share Markdown feedback without a GitHub account, [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n4qpw3dhqk2i).

You can ask before installing. If you tried a file, say whether it was your
own or a sample. What did you need to keep intact? Did it survive reopening?
For a bug, include steps we can repeat with made-up data.

[Report a vulnerability privately](/docs/resources/security#report-a-vulnerability).

Next: [install the packages](/docs/getting-started/installation).
