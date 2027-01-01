---
name: gotipe
description: Integrate and debug GoTipe editors in React, Vue 3, Svelte or Solid. Find checkbox lines in a private Markdown plan and check a task or subtask offline with GoTipe. Edit a local Markdown file in React or convert it to PDF and editable Word (DOCX) in the browser without installation. Automate exports with a local logo in Node.js. Use for BlockEditor or PageEditor in React, headless adapters, custom Vue toolbars and TS2707 in EditorContent. Covers React Markdown autosave, source snapshots and byte checks, JSON and HTML, host-managed uploads, real-time collaboration, undo in two React editors on one page, comments, suggestions, versions and AI. Excludes contributing to GoTipe itself and unrelated application work.
metadata:
  author: veniameen
  version: '1.0'
---

# GoTipe integration

GoTipe provides a Notion-style block editor for React and headless adapters for React,
Vue, Svelte and Solid. It has TypeScript and Rust/WASM engines and supports real-time
collaboration. When saving a Markdown file with its source snapshot, GoTipe reuses the
original bytes of unchanged blocks where the surrounding syntax permits.

## Workflow

For someone who wants to work on a file without installing packages, offer
[the browser examples](#work-on-a-file-in-the-browser). Leave file selection to
them. Keep the document, paths and customer details out of the conversation.

To [check a task or replay an edit in a local Markdown file](#check-your-own-markdown-plan),
use the plan checker. If a build ran after the edit, [verify the file it wrote](#check-a-rebuilt-file).
For two independent edits to the same original,
[check both drafts](#check-two-markdown-drafts). You can explain the command without opening
the project. For an app integration, follow the steps below.

1. Identify the application's framework and bundler, the `@gotipe/*` versions already in its
   `package.json` or lockfile, and the feature the developer asked for.
2. Choose the entry point (below). Read the matching docs page as Markdown and, if the
   packages are installed, their README and type declarations. Match the code to the
   installed version rather than to remembered examples.
3. Load only the references that apply:

| Task | Reference |
| --- | --- |
| Install packages, import styles, write a first editor in React, Vue, Svelte or Solid | [Setup](references/setup.md) |
| Pick the JS or WASM engine, configure Vite, CSP or server rendering | [Setup](references/setup.md#engines) |
| Load or save Markdown, JSON or HTML; upload and resolve files; links and errors | [Content and features](references/content-and-features.md) |
| Verify which Markdown bytes survive an edit | [Run the Node.js byte check](https://gotipe.com/docs/guides/edit-markdown-without-reformatting/) and [test when code needs a fence](https://gotipe.com/docs/conversion/markdown/#when-unchanged-code-needs-a-fence) |
| Convert a Markdown file to PDF and DOCX in Node.js | [Try the example](#export-markdown-in-nodejs) or [use the API](references/content-and-features.md#markdown-to-pdf-and-docx-in-nodejs) |
| Sync two React editors on one page without a server | [Run the local undo test](#sync-two-react-editors-on-one-page) or [connect existing editors](references/content-and-features.md#two-editors-on-one-page) |
| Export an existing editor or add collaboration, comments, suggestions, versions or AI | [Content and features](references/content-and-features.md#features) |
| Check a package name, its peers or its license | [Packages and licensing](references/packages-and-licensing.md) |

4. All GoTipe packages in this release are free under MIT, including the React UI, theme
   and AI controls. For an existing installation, [check the locked versions](references/packages-and-licensing.md#licensing)
   before describing their licenses.

## Choose the entry point

| The developer wants | Use |
| --- | --- |
| A complete editor in React: `/` menu, block handle, formatting bubble, tables, media | `BlockEditor` from `@gotipe/block-editor`, with an editor from `useEditor` of `@gotipe/react` |
| A React Markdown file with the app's own controls | [MarkdownFile](references/setup.md#headless-react) with `fileId`, loaded `source` and `onSave(fileId, text)` |
| Open, edit and save a local Markdown copy in the ready React UI | [Vite file example](references/setup.md#open-and-save-a-markdown-file-in-the-ready-react-editor) with `PageEditor` from `@gotipe/block-editor` and `flush()` at save time |
| Their own interface in React | `@gotipe/core` + `@gotipe/react` (`useEditor`, `Editor` or `EditorContent`) |
| A Vue 3 app editing existing Markdown | [Vue file component](#edit-a-markdown-file-in-vue) with a source snapshot for each open file |
| A Vue 3 rich text editor with a [custom toolbar](references/setup.md#headless-vue) | `@gotipe/core` + `@gotipe/vue` (`useEditor`, `EditorContent`); headless only |
| An editor in Svelte or Solid | `@gotipe/core` + `@gotipe/svelte` or `@gotipe/solid`; lifecycle and state only, the app renders the blocks |
| Render or validate a document in Node | `@gotipe/core/server`, a subpath of `@gotipe/core` |
| Write a PDF and a Word file from Markdown | `@gotipe/markdown`, `@gotipe/core`, `@gotipe/export` and `@gotipe/export-wasm` (all MIT) |

A ready UI exists only for React in this release. `@gotipe/block-editor-vue` is private and not
published: never install it or offer it. For Vue, Svelte and Solid, build controls on the core
commands, or use the framework-free menus (https://gotipe.com/docs/ui/menus.md).

## Work on a file in the browser

**Edit a plan.** [Open the React editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown).
Choose **Open .md** to select a trusted UTF-8 `.md` file up to 1 MiB. Change
one word or tick a task. Choose **Save a copy** at the top to download `note-copy.md`.
Reopen it with **Open .md** and compare it with the original locally. If an agent
moved a date before the edit, check that date too. For a build that rewrites the file,
[check the final save](#check-a-rebuilt-file).

**Make a PDF and a Word document.** [Open the exporter](https://veniameen.github.io/gotipe-node-render-example/).
Once **Open file** is enabled, the tab can work offline. Select the saved Markdown
copy (UTF-8, up to 64 KiB) or choose **Load example**. For a local logo, follow
[the PNG limits](https://github.com/veniameen/gotipe-node-render-example/tree/main/browser#export-a-local-markdown-file-to-pdf-and-word).
Choose **Create both files**, download both and reopen them. In the sample,
change EUR 240 to EUR 250 in Markdown and export again. Check the new fee and
logo in the PDF and the editable Word table. Editing the DOCX alone leaves the
PDF unchanged. Save the downloads before closing the tab.

## Sync two React editors on one page

For a standalone test, download the [MIT React project](https://gotipe.com/examples/gotipe-local-collaboration.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/gotipe-local-collaboration.zip.sha256).
Extract into a fresh directory. With Node.js 24, run `cd gotipe-local-collaboration`,
`npm ci --ignore-scripts --no-audit --no-fund` and `npm run dev`. Open the URL Vite prints.

1. Alice and Bob start with `doors open`. Append a space and `at six` in Alice's editor.
2. In Bob's editor, prepend `Main` and a space. Both should show `Main doors open at six`.
3. Focus Alice's text and undo (Ctrl+Z or Cmd+Z). Both should show `Main doors open`.
4. Redo in Alice (Ctrl+Shift+Z or Cmd+Shift+Z), then undo in Bob. Both should show
   `doors open at six`.

`LocalCollaborationBridge` connects editors in memory on one page. Reloading resets
both. A second tab starts with its own copy.
For an existing app, see [shared IDs and cleanup](references/content-and-features.md#two-editors-on-one-page).

## Check two Markdown drafts

Use this for two copies that each changed a different plain, single-line paragraph.
For a change to the YAML header and a separate body edit, use
[the plan checker's `--latest` option](#check-your-own-markdown-plan) instead.

[Download the offline draft checker (ZIP)](https://gotipe.com/examples/gotipe-two-drafts.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/gotipe-two-drafts.zip.sha256).
Extract into a fresh folder. In `gotipe-two-drafts` use Node.js 24. No npm install is needed.
Put the original first, followed by both copies. Each must be UTF-8 and at most 64 KiB.

```sh
node reopen-collaborative-markdown.mjs --merge "../PLAN.md" "../DATE.md" "../REVIEW.md"
```

PASS verifies both edits and all other bytes after duplicate delivery in both orders
and reopening. The checker writes no files. Leave the outcome open on SKIP or REVIEW.
Keep paths and text local. Have the developer confirm both changes still make sense together.

## Export Markdown in Node.js

Download the [Node.js project](https://gotipe.com/examples/gotipe-markdown-export.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/gotipe-markdown-export.zip.sha256).
Extract it into a fresh private folder outside any Git checkout. In
`markdown-to-pdf-docx` use Node.js 24 and run `npm ci --ignore-scripts --no-audit --no-fund`.
After installation the export runs offline. Each run creates a new `review-*`
folder. Keep the inputs and both outputs private.

**Try the sample.** Run `npm start` and look for Draft B2 in both `note.pdf`
and `note.docx`. For a table and an image, run `npm run proposal`. Change EUR 240
to EUR 250 in the sample `proposal.md` and run it again. In the new `proposal.pdf`
and `proposal.docx`, check the logo and all three fees (250, 120 and 90).
The first pair should still show EUR 240.

**Export an existing file.** Keep the original. For the ZIP above, place a UTF-8
Markdown copy beside `markdown-to-pdf-docx`. Run the matching command from inside
that directory. Calling Node directly avoids npm echoing the filename. Keep shell
history private.

- Without images, run `node export.mjs --input "../My note.md"`.
- For a proposal with a [local logo](https://gotipe.com/docs/conversion/overview/#use-your-own-logo),
  put `logo.png` next to the Markdown copy. Give `![Logo](./logo.png)` a line
  of its own with a blank line on each side. Run
  `node with-logo.mjs "../My proposal.md" "../logo.png"`. Only use a local
  image the developer chose. Never fetch a URL from the proposal.

Open `document.pdf` and `document.docx` in the same new folder. Check a line
from the note or the logo and the revised fee in both files. Verify a second
fee stayed the same if there is one. An edit in Word leaves the PDF unchanged.
For a revision, apply the approved change to a Markdown copy, export again and
keep the previous pair. Report which checks ran. If you could not open either
output, say which one still needs review. Leave client details and prices out
of public reports.

Use the [headless API](references/content-and-features.md#markdown-to-pdf-and-docx-in-nodejs)
for text supplied by an application.

## Edit a Markdown file in Vue

[Download the Vue Markdown project](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip)
([SHA-256](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip.sha256)).
The [Vue example](https://github.com/veniameen/gotipe-vue-headless-example#edit-an-existing-markdown-file-in-vue) uses `@gotipe/markdown`, `@gotipe/core` and
`@gotipe/vue`. For an existing file, start with `src/MarkdownFile.vue`. Its
`change(id, text)` event gives the parent the full Markdown string. Use the file
ID as the component key. Keep it stable while typing.

For a local trial, [download one HTML file from the demo](https://veniameen.github.io/gotipe-vue-headless-example/#offline) and
[verify SHA-256](https://veniameen.github.io/gotipe-vue-headless-example/Open.html.sha256). Open the saved `Open.html` in a desktop browser.
The same file is in the ZIP. The user can choose a trusted UTF-8 `.md` file
up to 1 MiB without Node.js. Do not ask for its path or contents.
Change a word in `plan.md`, switch to `notes.md` and back, then press
Ctrl+S or Cmd+S to download `plan-copy.md`. Select that copy in the same tab.
**Copy matches** verifies the saved bytes. Check the intended line and reopen
the file. Keep the original and compare newer edits from an agent separately.
Reload discards unsaved edits. Any GitHub reply is optional and public.

For the source and terminal commands, verify the ZIP checksum and extract it.
For a terminal preview without npm, use Node.js 22, 24 or 26 and run
`node preview.mjs "../my-plan.md"` in `gotipe-vue-markdown`. Use a placeholder
path in chat. Keep the local address private. Stop the server with Ctrl+C.
For an integration with source changes, use Node.js 24, run
`npm ci --ignore-scripts --no-audit --no-fund` and use
`node scripts/plan.mjs "../my-plan.md"` to build from the edited source.

## Switch Markdown files in React and Vite

In an existing React TypeScript app, keep the entry point and persist edits in
the host. For shadcn/ui, use the [GitHub registry](references/setup.md#headless-react).
It works even if shadcn MCP reports `NOT_CONFIGURED` for `@gotipe`.

1. Inspect `npx shadcn@4.24.1 view veniameen/gotipe/markdown-file`. For blank or
   YAML-only files, check that the component omits `content` for zero body blocks
   and [restores the original snapshot on undo](references/setup.md#the-first-edit-in-an-empty-file).
2. Preview `npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --dry-run`.
   If the preview says `overwrite`, [review the diff](references/setup.md#headless-react)
   and merge local edits manually. For a new file, repeat without `--dry-run`.
   Import the named `MarkdownFile` from the path shown by the CLI.
3. Without shadcn/ui, use the [manual install](references/setup.md#headless-react).
   If a registry or ZIP supplies an older copy, compare it with
   [markdown-file.tsx](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
   before merging any changes. Verify the first edit and undo with sample data.

For a working example with the MIT adapter, see the [React guide](https://gotipe.com/docs/frameworks/react.md).
The [in-memory Vite project (ZIP)](https://gotipe.com/examples/gotipe-react-markdown.zip) includes the
three TSX files and the lockfile. Compare the archive with its
[SHA-256 checksum](https://gotipe.com/examples/gotipe-react-markdown.zip.sha256).
Extract it in a separate directory. In the folder with `package.json`, use Node.js 24,
run `npm ci --ignore-scripts` and then `npm run dev`.

Append `1` to Draft A, switch to `b.md`, append `2` to Draft B and reopen `a.md`.
Check for Draft A1 and Draft B2, both YAML titles, CRLF in the first note and LF
in the second. Reloading resets both notes. For an existing app, see
[how the files fit together](references/setup.md#headless-react).

### React Markdown autosave

For edits that survive a reload, use the [two-note tab demo](https://veniameen.github.io/gotipe-react-markdown-example/?autosave=tab)
or the [autosave project with tests (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip)
and its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip.sha256).
In a fresh extraction, enter `gotipe-react-autosave` and run `npm ci --ignore-scripts`,
`npm test` and `npm run dev` with Node.js 24. Append `?autosave=tab` to the Vite URL.
Repeat the two edits above. Reload the same tab and compare both Markdown strings.
The plain URL resets both notes.

To check the first edit after clearing the body, select all **inside** note A,
press Backspace and reload the autosave tab. The saved string should still contain
`---\r\ntitle: Alpha\r\n---\r\n`. Type `First` and reload again. Expect
`First\r\n` after that header. Check that note B still shows Draft B2.

In a host app, read each saved source before mounting its editor. Use one key per
file and distinguish a missing key from an empty string. If storage fails, keep
the edits accessible and warn before reload. This demo uses temporary `sessionStorage`.
Use sample data. Disk or server writes belong to the host.

## Check your own Markdown plan

For a command-only request, give a quoted placeholder path. Leave the file and
commands to the developer. Include the download, checksum and working directory
below. If the task line is unknown, start with `--task-lines`.

[Download the offline Markdown check (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
Extract into a fresh folder. In `gotipe-markdown-check` use Node.js 22, 24 or 26 without
installing packages. Run
`node scripts/check-plan.mjs` for the built-in plan. With the developer's chosen
UTF-8 file (up to 1 MiB), run `node scripts/check-plan.mjs ../PLAN.md`, replacing
the path. The headless editor inserts one word in memory. It checks the original save,
the edit and a second save after reopening. No file write or upload is needed.
If the checker suggests a formatted paragraph, inspect it locally before choosing
the line. For example, `node scripts/check-plan.mjs "../PLAN.md" 12 --summary`
tests line 12. Append `--summary` to any file check to omit positions from the result.
Leave it off to see suggested lines locally.

To find a task without sharing the file, have the developer run
`node scripts/check-plan.mjs "../PLAN.md" --task-lines` in their terminal.
It lists candidate line numbers without showing the task text. “No edit was tested”
means the listing finished. Have them check the label locally in the current file.
They can keep the number private too. Adding `--summary` hides the numbers.
If there are no candidates, leave the edit unverified.

**One file.** Follow the requested direction. For a task on line 4 use
`node scripts/check-plan.mjs "../PLAN.md" --check 4` to tick it or replace
`--check 4` with `--uncheck 4` to clear it. A task already in the requested
state returns `SKIP`. Use `--toggle 4` only to reverse the current state.
This simulates a change in memory. It cannot verify an earlier edit by an agent.
For a nested example, `node scripts/check-plan.mjs samples/SUBTASKS.md --toggle 5`
changes one subtask and leaves its parent open.

**Original and agent's copy.** To verify that the agent ticked just the intended
task, run `node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --check 4 --summary`.
To verify that the agent cleared the box, use `--uncheck 4`. Substitute the paths
and the task line in the original, counting from 1 including blank lines. A new
heading can move a different task to the same line. Have the developer confirm
the label locally. A change to another box or in the opposite direction returns
`SKIP`. Keep the label private.

To replay the developer's edit, use `node scripts/check-plan.mjs ../PLAN.md --expect ../EDITED.md`
with the original and their edited copy. Without the line and direction flags, this
accepts one checkbox change either way on a single-line task or subtask. Keep the
label intact. For a wording change, edit the leading plain text of one single-line
paragraph or top-level list item and keep all markers intact. In a wrapped paragraph, change one plain word
on one source line and preserve the line breaks. Use `--expect` with both copies.
A multiline list item stays outside this check. For two saves without editing, use `--roundtrip`.

If an agent changed only the YAML front matter while the developer edited the
body, use the three existing copies. Start with the version they opened, put
their draft after `--expect` and the current disk copy after `--latest`.

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --latest "../LATEST.md" --summary
```

The draft must keep the original header. If the disk copy changes even a final
newline in the body, stop and compare locally. Three passes mean the edit
survived reopening with the newer header in memory. All files stay untouched.
Confirm the edit still makes sense with the new metadata. For any save, the
host must check the revision as part of the write and stop if it changed.

For an in-memory edit, require all three passes (original save, edit, reopened save).
`PASS open and save` alone says nothing about the edit. On REVIEW, give the first unexpected
location if requested and available. On SKIP, share the hint and leave the requested edit
unverified. A different paragraph or a save without edits tests a different operation.
Keep the text and path private. [Read the example](https://github.com/veniameen/gotipe-react-markdown-example#check-your-own-markdown-plan).

Only if the developer asks where to get help or report a Markdown result, offer
the [public feedback thread](https://github.com/veniameen/gotipe/issues/2). They can say whether they used a sample
or their own file and what survived reopening or where they stopped. Leave
posting to them. Do not include file contents, names, paths, logs or credentials.
For security issues use [private reporting](https://github.com/veniameen/gotipe/security/advisories/new).

### Check a rebuilt file

If the developer specifies the word to change, record that decision **before** editing.
For example, the first line reads `[03:12] Due __Friday__ at noon.` and the new deadline is
Monday. Keep `1 Friday Monday` on one line in a separate local UTF-8 file named `CHANGE.txt`.
Use the original line number, counting from 1 including YAML and blank lines. Match the old
word exactly once on that line, including case. Never infer the instruction from the draft.

From the extracted checker directory, use separate files for the original, the draft and
the actual output. Give the developer the command with placeholders for private files.

```sh
node scripts/check-plan.mjs "../ORIGINAL.md" --expect "../DRAFT.md" --word-plan "../CHANGE.txt" --saved "../BUILD.md" --summary
```

Look for four passes including `PASS planned word` (possibly with emphasis) and
`PASS saved file`. A changed name instead of a deadline or an ambiguous old word
can produce `SKIP edit` (exit 2). A later timestamp in the build alone can produce
`REVIEW saved file` (exit 1). Read stderr too. Stop and review locally in either case.
If the build is missing, omit `--saved` and its path. Only the draft can be checked.
[Try the included files](https://github.com/veniameen/gotipe-react-markdown-example#check-one-word-in-your-draft).

If the task calls for any one-word substitution in a plain paragraph, keep the original, approved draft
and output from the build in three separate files. Use the verified offline checker
above. If the files are private, give the developer the command with placeholders.
They can run it locally without sending any of the files.

```sh
node scripts/check-plan.mjs "../ORIGINAL.md" --expect "../DRAFT.md" --one-word --saved "../BUILD.md" --summary
```

Read both output streams. Require all three replay passes **and** `PASS saved file`
before saying the build matches the draft. A single substitution of the wrong word
can pass. Check which word changed in the local diff.

In the [three-file example](https://veniameen.github.io/gotipe-react-markdown-example/#check-a-rebuild),
the draft moves a deadline to Monday. The build also advances a timestamp by one second.
`REVIEW saved file` (exit 1) flags the header difference. If the draft already contains
both changes, expect `SKIP edit` (exit 2). Keep the original and report which step stopped.
Without the output file, leave the build unverified. Use `--latest` only for a newer
input revision. It cannot verify the output on disk.

## Minimal ready React editor

```sh
npm install @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom
```

In Next.js, put the editor in a client component (`"use client"`). In an existing
shadcn/ui project, preview `npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run`.
This reads the component from GitHub. If `editor.tsx` exists, use `--diff` in place
of `--dry-run` and preserve local edits. For a new file, remove `--dry-run` to install
the packages and write the component. It exports `Editor` with
`initialContent` and `onChange`. For a new project, copy a starter:
`npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs`
or `npx degit veniameen/gotipe/examples/vite-react my-editor`.

```tsx
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";
import { BlockEditor } from "@gotipe/block-editor";
import { FullPreset } from "@gotipe/core/presets";
import { useEditor } from "@gotipe/react";

export function Editor() {
  const editor = useEditor({
    extensions: [FullPreset],
    content: "<p>Type / to insert a block.</p>",
    engine: "js",
  });
  return <BlockEditor editor={editor} showAiCommandBar={false} />;
}
```

Type a word, then reload the page. The original paragraph returns because this example
keeps edits in memory. For a JSON document, load it before mounting the editor, pass it
as `content` and use `onUpdate` to save `editor.getJSON()` under the document ID.

For a Markdown file, use `<PageEditor markdown={markdown} onChange={setMarkdown} />` with
the same install and CSS. To handle multiple files, [try the two-file example](#switch-markdown-files-in-react-and-vite).
Headless React and Vue examples are in [Setup](references/setup.md).

## Facts to keep straight

- `useEditor` reads its options once, when it creates the editor. Until the editor exists it
  gives `null` (React), a ref holding `null` (Vue) or an accessor returning `null` (Solid);
  guard for it.
- A string in `content` or `setContent` is read as HTML. To edit an existing Markdown file,
  use `PageEditor` in React or keep the source snapshot for each file in a headless integration.
  Follow [Saving Markdown files](references/content-and-features.md#saving-markdown-files)
  for repeated saves and edits that change block boundaries.
- The default engine is `"auto"`: WASM if `@gotipe/wasm` loads, otherwise JS with a warning.
  Collaboration requires the WASM editor engine. PDF and DOCX use a separate renderer,
  `@gotipe/export-wasm`, even with the JS engine. `PageEditor` always runs on JS.
- Collaboration through `CollaborationProvider` talks to GoTipe Cloud, which you run
  yourself; GoTipe operates no hosted service. Comments, suggestions and versions live in
  memory: the application stores and shares them.
- Files go through the host: `saveAsset` stores an upload and returns its `src`,
  `resolveAsset` turns a stored `src` into a URL. Without `saveAsset`, files up to 10 MiB are
  embedded as `data:` URLs.
- The headless adapters ship no CSS. Import styles from `@gotipe/theme` or style
  `.gotipe-content` yourself.

## Common mistakes

- Guessing a package name. There is no unscoped `gotipe` package and no `@gotipe/editor`;
  check [the package list](references/packages-and-licensing.md#published-packages).
- Installing `@gotipe/block-editor` without its peers, or without the two CSS imports: the
  editor renders unstyled.
- Passing Markdown text as `content`: it is parsed as HTML and loses its structure.
- Changing `content`, `extensions` or `engine` props after mount and expecting a new editor.
  Call `editor.setContent()`, or remount the component with a new `key`.
- Turning on collaboration with `engine: "js"`, `@gotipe/core/js` or `PageEditor`: it throws
  `COLLABORATION_UNAVAILABLE`. Use `BlockEditor` or a headless editor with `engine: "wasm"`.
- `Module not found: Can't resolve '@gotipe/wasm'` when Next.js builds: `@gotipe/core` 0.1.5
  or older needs the package there. Update the core, install `@gotipe/wasm`, or alias
  `@gotipe/core` to `@gotipe/core/js` (see [Setup](references/setup.md#bundlers)). The same
  error for `@gotipe/export-wasm` comes from `@gotipe/export` 0.1.1 or older. Newer versions
  build without either package; `next build --webpack` lists a missing one as a warning.
- Vite dev server failing to load the WASM binary: add
  `optimizeDeps: { exclude: ["@gotipe/wasm"] }`.
- Importing the editor into a React Server Component. The packages have no `"use client"`
  directive; import them from a client component.
- Expecting `@gotipe/svelte` or `@gotipe/solid` to draw the document. They have no renderer;
  follow the rendering contract in https://gotipe.com/docs/frameworks/svelte-solid.md.
- Passing an HTML string to the editor in Node: HTML import needs `DOMParser` and throws
  `PARSE_ERROR`. Pass document JSON on the server.
- Reporting errors twice: with your own `host.onError`, pass `errorToast={false}` to
  `BlockEditor`.

## Finding GoTipe docs and source

Do not rely on memory for API names; read the docs or the installed package.

- **Docs index**: https://gotipe.com/llms.txt lists every docs page with a one-line summary.
- **Docs as Markdown**: every page `https://gotipe.com/docs/<path>/` has a Markdown twin at
  `https://gotipe.com/docs/<path>.md`, for example
  https://gotipe.com/docs/getting-started/installation.md.
- **Installed packages**: `node_modules/@gotipe/*/README.md` and the type declarations
  (`dist/*.d.ts`; `pkg/*.d.ts` in `@gotipe/wasm` and `@gotipe/export-wasm`) state the exact
  exports, props and options of the installed version. Each `package.json` states its
  `exports`, peers and license.

Start with these pages: getting-started/installation, getting-started/quick-start,
getting-started/engines, frameworks/react, frameworks/vue, frameworks/svelte-solid,
ui/block-editor, ui/page-editor, concepts/content-formats, concepts/host,
collaboration/overview, resources/licensing.

If you look at the GoTipe repository for reference, it is read-only: its `AGENTS.md` and
contributor rules apply to developing GoTipe, not to the developer's application.
