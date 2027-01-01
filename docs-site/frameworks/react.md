---
title: React
description: Try a React Markdown editor in Vite, switch between two files and check their YAML front matter and line endings with the MIT GoTipe adapter.
packages: ["@gotipe/react"]
license: MIT
---

[Try your own file in the browser](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown).
Choose **Open .md** and select a trusted UTF-8 `.md` file up to 1 MiB.
Change one word and choose **Save a copy** at the top. Reopen `note-copy.md` with **Open .md**.
[Did anything else change?](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform) You can answer without signing in.

`@gotipe/react` creates and destroys the editor with your component, subscribes to its
state and renders the document as React elements, including the table controls. Images
and files are shown read-only; their editing UI is the separate `@gotipe/react/media`
entry. It ships no CSS. The ready [BlockEditor](/docs/ui/block-editor) and
[PageEditor](/docs/ui/page-editor) are built on it.

Already have a Markdown plan? [Check one edit on a local copy](#check-your-own-markdown-plan)
with Node.js 22, 24 or 26 before installing React. The check leaves the original file untouched.

To try the ready UI, [open the React starter](https://gotipe.com/examples/vite-react/)
or [run the Vite or Next.js project locally](/docs/getting-started/installation#starter-projects).
The editor and theme use the [MIT License](/docs/resources/licensing).

To open your own file with the starter, run `npm run markdown` in the installed
[GitHub Vite starter](https://github.com/veniameen/gotipe/tree/main/examples/vite-react#open-a-markdown-file).
Use Ctrl+O to open a file and Ctrl+S to save a copy (⌘O and ⌘S on Mac).
The [save handler](https://github.com/veniameen/gotipe/blob/main/examples/vite-react/src/markdown-file.tsx) reads `PageEditor` with `flush()` to include the last edit.

For the App Router, [restore a JSON draft in Next.js](/docs/frameworks/nextjs).
The first example below uses the headless adapter and a button you supply.
To edit a Markdown file, [add one component to your app](#add-markdownfile-to-an-existing-app)
or [try a two-file round trip](#switch-markdown-files-without-losing-front-matter) with the headless packages.

## Open a saved Markdown file from the terminal

To try the editor without a starter project,
[download the local editor](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-local-note.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-local-note.zip.sha256).
Extract it and use Node.js 24.2 or newer in the 24.x line. From the directory
containing `gotipe-local-note`, replace the path with your saved Markdown file.

```sh
node gotipe-local-note/open-note.mjs -- "docs/plan.md"
```

Open the address in your browser on the same machine within a minute. Keep it private.
The command serves one snapshot on `127.0.0.1` and exits after the page loads.
The tab stays editable. **Save a copy** downloads a separate file.
Compare it with the original before replacing anything. Run the command again to reload.
The [optional VS Code task](https://github.com/veniameen/gotipe-react-markdown-example/tree/main/local-note)
uses the saved file on disk. Save pending edits in the IDE first.

## Install

```sh
npm install @gotipe/core @gotipe/react react react-dom
```

React 18 or newer. `@gotipe/i18n` comes with the adapter.

## Example

Select a word and click **Bold**. Reload the page and the word returns to plain text.
This example starts with HTML and keeps edits in memory. For an existing Markdown file,
[use `MarkdownFile`](#add-markdownfile-to-an-existing-app) and save the text
from `onSave(fileId, text)` in your app.

```tsx title="NotesEditor.tsx"
import { DefaultPreset } from "@gotipe/core/presets";
import { Editor, useEditor, useEditorState } from "@gotipe/react";

export function NotesEditor() {
  const editor = useEditor({
    extensions: [DefaultPreset],
    content: "<h1>Notes</h1><p>Select a word and press Bold.</p>",
    engine: "js",
  });
  const bold = useEditorState(editor, (state) => state.toolbar.activeMarks.includes("bold"));

  return (
    <div>
      <button
        type="button"
        aria-pressed={bold ?? false}
        disabled={!editor}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => editor?.chain().focus().toggleBold().run()}
      >
        Bold
      </button>
      <Editor editor={editor} ariaLabel="Notes" />
    </div>
  );
}
```

```demo
headless
```

`onMouseDown` with `preventDefault` keeps the selection in the document while you click.
Images and files in this editor are read-only until you provide `@gotipe/react/media`; see
[Image and file editing](#image-and-file-editing).

## Hooks

| Hook | Returns | Description |
|---|---|---|
| `useEditor(options)` | `GoTipeEditor \| null` | Creates the editor after mount, destroys it on unmount. `null` until it exists. |
| `useEditorStatus(options)` | `{ editor, error }` | The same editor, and why it could not be created; see [Creation errors](#creation-errors). |
| `useEditorState(editor, selector, isEqual?)` | `T \| undefined` | Re-renders when `selector(viewState)` changes. `isEqual` compares results (default `Object.is`). |
| `useEditorContext()` | `GoTipeEditor` | The editor of the surrounding `Editor`; throws outside it. |
| `useGoTipeI18n()` | `I18n` | UI strings; English without a provider. |
| `useFloatingPosition(options)` | position or `null` | Places a panel by an anchor inside the visible viewport and follows scroll and resize. |

`useEditor` and `useEditorStatus` take the options of `createEditor` (see
[quick start](/docs/getting-started/quick-start)) and `onError`. They read the editor options
once, when they create the editor: later changes to `content` or callbacks are ignored, so
call `editor.setContent()` or subscribe with `editor.on()`. `onError` is read when a failure
arrives, so the latest one is used. In Strict Mode, an editor that finishes after the first
unmount is destroyed.

Selectors run on every view change, so return small values; with an object, pass `isEqual`.

## Switch Markdown files without losing front matter

How can you tell whether switching files in a React editor changed the Markdown?
For the two edits below, a lossless round trip means the saved files differ from
the originals by just two digits. Check the YAML titles and line endings first.

### Add MarkdownFile to an existing app

To edit a file in a React 18+ TypeScript app, keep your entry point and your
installed React and React DOM versions. Choose one way to add the MIT component.

**With shadcn/ui**, run this command in your initialized app. It reads the
[component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
directly from the GoTipe repository.

```sh
npx shadcn@latest add veniameen/gotipe/markdown-file
```

Append `--dry-run` to preview the changes first. Check for local edits at the
destination. You can [set up registry search for an agent](/docs/getting-started/installation#find-the-editor-with-shadcn-mcp)
separately.

The CLI writes `markdown-file.tsx` under your configured components alias. It adds
`@gotipe/core`, `@gotipe/markdown` and `@gotipe/react`. The item name is local to
the registry. The component comes with no toolbar, theme or storage.
If `aliases.components` is `@/widgets` and `@` resolves to `src`, look for
`src/widgets/markdown-file.tsx`. Use the named export `MarkdownFile`.

**With npm alone**, save [markdown-file.tsx](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
in your components directory and install the same packages.

```sh
npm install @gotipe/core @gotipe/markdown @gotipe/react
```

Put this client component next to that file. Render `<Note />` inside your existing page.
In Next.js the callback stays on the client.

```tsx title="Note.tsx"
"use client";

import { useState } from "react";
import { MarkdownFile } from "./markdown-file";

export function Note() {
  const [text, setText] = useState("---\ntitle: Release\n---\n\n__Keep this__\n\nDraft A\n");
  return (
    <>
      <MarkdownFile fileId="release.md" source={text} onSave={(_, next) => setText(next)} />
      <pre>{JSON.stringify(text)}</pre>
    </>
  );
}
```

Type `1` after **Draft A**. Check the string below the editor for **Draft A1**,
`title: Release` and the double underscores. Your app receives the whole file
after each edit. This example keeps it in memory. Refreshing the page resets it.

If your app reads files asynchronously, wait until the source for the selected
ID has loaded. An empty string is a valid file. Keep the ID stable while typing.
Switching IDs starts a new editor with fresh undo history. Passing a new string
with the same ID leaves the current editor open. For an accepted external change,
first resolve any unsaved edits, then remount with a new React key or use the
[headless reload example](/docs/conversion/markdown#external-changes).

### Run a React Markdown editor in Vite

[Open the two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/)
or [try the two files in LiveCodes](https://livecodes.io/?mode=result&config=https%3A%2F%2Fgotipe.com%2Fexamples%2Freact-markdown-files.json).
Append `1` to **Draft A**, switch to **b.md**, append `2` to **Draft B**, then
reopen **a.md**. Look for **Draft A1** in the editor. Compare both saved strings
in the JSON below it.

| File | Final paragraph | YAML title | Bold source | Line ending |
|---|---|---|---|---|
| `a.md` | `Draft A1` | `title: Alpha` | `__Keep this__` | `\r\n` |
| `b.md` | `Draft B2` | `title: Beta` | `__Keep that__` | `\n` |

Only the two digits should change. Reloading resets both notes.
[Share the result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=React%20Markdown%20guide).
Include your browser and the first difference you saw, or say that both edits
survived. Reports are public. Use the sample notes and omit private details.

[Download the React and Vite project (ZIP)](https://gotipe.com/examples/gotipe-react-markdown.zip).
Compare the archive with its [SHA-256 checksum](https://gotipe.com/examples/gotipe-react-markdown.zip.sha256).
Extract it to a new directory. Run these commands with Node.js 24 and npm in the folder containing `package.json`.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the address Vite prints. The project uses the MIT GoTipe packages. You should
see two file buttons, a paragraph and the Markdown for both notes. Edits stay in
memory until you reload. The [ready block editor](/docs/ui/block-editor) is a
different project with a slash menu and drag handles.

If **b.md** still shows **Draft A1**, check the React key. The editor reads its
initial content once. Changing a prop alone can leave the first file on screen.
If the titles disappear, check how you save. `editor.getMarkdown()` writes
canonical Markdown without the YAML front matter. Pass the original
[Markdown snapshot](/docs/conversion/markdown#with-an-editor) to `serializeMarkdown`
and keep the snapshot it returns for the next edit. Keep the opening snapshot as well.
After selecting all of **a.md**, deleting the contents and undoing, look for
`__Keep this__` and the blank line after the YAML header. The example restores
the opening bytes when every saved block matches the opening sequence of IDs
and fingerprints.

Try a paragraph containing `__Send__ Friday.` and change **Friday** to **Sunday**.
Check the string from `onSave` for `__Send__ Sunday.` and the original line ending.
For one word or checkbox the component tries a replacement at its exact source
position. It verifies the whole document by parsing the result. If that check
fails, it uses the serializer's output, which can reformat the changed block.

The Vite project uses React, TypeScript and the JavaScript engine. Its Markdown editor
is the [same component](#add-markdownfile-to-an-existing-app) with a capitalized filename. The ZIP already includes all dependencies in its manifest.

```tsx title="MarkdownFile.tsx"
import { defineExtension } from "@gotipe/core";
import { FullPreset } from "@gotipe/core/presets";
import type { Block, Doc, MarkdownSnapshot, SnapshotBlock, SnapshotNode } from "@gotipe/markdown";
import {
  fingerprint,
  markdownRawNodeSpec,
  parseMarkdown,
  serializeMarkdown,
} from "@gotipe/markdown";
import { Editor, useEditorStatus } from "@gotipe/react";
import { useLayoutEffect, useRef, useState } from "react";

const rawBlock = defineExtension({ name: "markdownRaw", nodes: [markdownRawNodeSpec] });
const rawMark = defineExtension({
  name: "mdRaw",
  marks: [{ name: "mdRaw", attrs: {}, rank: 90 }],
});

type Draft = { doc: Doc; snapshot: MarkdownSnapshot };
type Edit = { from: number; to: number; value: string };

function sameIds(block: Block, tree: SnapshotNode): boolean {
  return (
    block.id === tree.id &&
    block.type === tree.type &&
    block.children.length === tree.children.length &&
    tree.children.every((child, i) => {
      const current = block.children[i];
      return current !== undefined && sameIds(current, child);
    })
  );
}

// A fingerprint includes marks and attributes but omits IDs, including those of nested tasks.
function matches(doc: Doc, snapshot: MarkdownSnapshot): boolean {
  return (
    doc.blocks.length === snapshot.blocks.length &&
    snapshot.blocks.every((source, i) => {
      const block = doc.blocks[i];
      return (
        block !== undefined &&
        sameIds(block, source.tree) &&
        fingerprint(block) === source.fingerprint
      );
    })
  );
}

// Use the parser's exact UTF-16 ranges. The same word can appear in the link target or another task.
function wordEdit(before: Block, after: Block, source: SnapshotBlock): Edit | undefined {
  if (!Array.isArray(before.content) || !Array.isArray(after.content)) return;
  const old = before.content.map((span) => span.text).join("");
  const text = after.content.map((span) => span.text).join("");
  if (old === text) return;
  let from = 0;
  let end = old.length;
  let nextEnd = text.length;
  while (from < end && old[from] === text[from]) from++;
  while (end > from && nextEnd > from && old[end - 1] === text[nextEnd - 1]) {
    end--;
    nextEnd--;
  }
  const value = text.slice(from, nextEnd);
  if (/[\r\n]/.test(value)) return;
  for (const range of source.segments) {
    if (!range.exact || range.blockId !== before.id || from < range.textFrom || end > range.textTo)
      continue;
    const start = source.start + range.mdFrom + from - range.textFrom;
    return { from: start, to: start + end - from, value };
  }
}

function findEdit(
  before: Block,
  after: Block,
  tree: SnapshotNode,
  source: SnapshotBlock,
  text: string,
  capitals: Set<string>,
): Edit | undefined {
  if (before.id !== after.id || before.id !== tree.id || before.type !== after.type) return;
  if (tree.type === "todoItem" && before.attrs.checked !== after.attrs.checked) {
    const marker = /[-+*][ \t]+\[([ xX])\](?=[ \t\r\n]|$)/y;
    marker.lastIndex = source.start + tree.start;
    const match = marker.exec(text);
    if (!match || marker.lastIndex > source.start + tree.end) return;
    if (match[1] === "X") capitals.add(tree.id);
    const from = marker.lastIndex - 2;
    const tick = capitals.has(tree.id) ? "X" : "x";
    return { from, to: from + 1, value: after.attrs.checked ? tick : " " };
  }
  const word = wordEdit(before, after, source);
  if (word) return word;
  for (const [i, child] of tree.children.entries()) {
    const old = before.children[i];
    const current = after.children[i];
    if (!old || !current) return;
    const edit = findEdit(old, current, child, source, text, capitals);
    if (edit) return edit;
  }
}

function saveDraft(doc: Doc, previous: Draft, opening: MarkdownSnapshot, capitals: Set<string>) {
  if (matches(doc, opening)) return opening;
  const { snapshot } = previous;
  const saved = serializeMarkdown(doc, snapshot).snapshot;
  // Undo the synthetic first paragraph of an empty or YAML-only file.
  if (!opening.blocks.length && !saved.blocks.length) return opening;
  if (doc.blocks.length !== snapshot.blocks.length) return saved;
  for (const [i, source] of snapshot.blocks.entries()) {
    const before = previous.doc.blocks[i];
    const after = doc.blocks[i];
    if (!before || !after) break;
    if (source.fingerprint === fingerprint(after)) continue;
    const edit = findEdit(before, after, source.tree, source, snapshot.text, capitals);
    if (!edit) break;
    const text = snapshot.text.slice(0, edit.from) + edit.value + snapshot.text.slice(edit.to);
    if (text === saved.text) break;
    // Reject partial edits, accidental Markdown syntax and changes to other blocks.
    const candidate = parseMarkdown(text, { previous: snapshot }).snapshot;
    return matches(doc, candidate) ? candidate : saved;
  }
  return saved;
}

type FileProps = {
  fileId: string;
  source: string;
  onSave: (fileId: string, text: string) => void;
};

export function MarkdownFile(props: FileProps) {
  return <OpenFile key={props.fileId} {...props} />;
}

function OpenFile({ fileId, source, onSave }: FileProps) {
  const [parsed] = useState(() => parseMarkdown(source));
  const previous = useRef<Draft>(parsed);
  const capitals = useRef(new Set<string>());
  const { editor, error } = useEditorStatus({
    engine: "js",
    extensions: [FullPreset, rawBlock, rawMark],
    // With no body blocks, let the editor create its first editable paragraph.
    ...(parsed.doc.blocks.length ? { content: parsed.doc } : {}),
  });

  useLayoutEffect(() => {
    if (!editor) return;
    return editor.on("update", () => {
      const doc = editor.getJSON();
      const snapshot = saveDraft(doc, previous.current, parsed.snapshot, capitals.current);
      previous.current = { doc, snapshot };
      onSave(fileId, snapshot.text);
    });
  }, [editor, fileId, onSave, parsed]);

  if (error) return <p role="alert">{error.message}</p>;
  return <Editor editor={editor} ariaLabel="Markdown file" />;
}
```

### Check a round trip in React

The ZIP includes all three source files. To reproduce this standalone demo in a fresh Vite
project, [install the three packages](#add-markdownfile-to-an-existing-app) and put
`MarkdownFile.tsx` and `App.tsx` in `src/`. The first note uses Windows line endings
and the second uses LF.

```tsx title="App.tsx"
import { useState } from "react";
import { MarkdownFile } from "./MarkdownFile";

const notes: Record<string, string> = {
  "a.md": "---\r\ntitle: Alpha\r\n---\r\n\r\n__Keep this__\r\n\r\nDraft A\r\n",
  "b.md": "---\ntitle: Beta\n---\n\n__Keep that__\n\nDraft B\n",
};

export default function App() {
  const [files, setFiles] = useState(notes);
  const [active, setActive] = useState("a.md");
  return (
    <main>
      {Object.keys(files).map((id) => (
        <button key={id} type="button" onClick={() => setActive(id)}>{id}</button>
      ))}
      <MarkdownFile
        fileId={active}
        source={files[active] ?? ""}
        onSave={(id, text) => setFiles((previous) => ({ ...previous, [id]: text }))}
      />
      <pre>{JSON.stringify(files, null, 2)}</pre>
    </main>
  );
}
```

Mount `App` from `src/main.tsx`. If you started from the [GoTipe Vite starter](/docs/getting-started/installation#starter-projects)
and still see the welcome document, check this file. That starter renders `Editor`
directly, so adding `App.tsx` alone leaves the original editor on screen.

```tsx title="main.tsx"
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

After the two edits, check the JSON for `title: Alpha` with `\r\n`, `title: Beta` with `\n`, and the original double
underscores in each file. Reloading the page resets this example.

To test your app’s save handler, [download the same two notes and the offline checker (ZIP)](https://gotipe.com/examples/gotipe-two-byte-check.zip).
Extract the archive, open the files in `sample/` in your app and repeat the two edits.
Save both files back to that folder. From the directory containing `check.mjs`, run
`node check.mjs` with Node.js 20 or later. A pass means the files on disk differ from
the originals only by the two digits. The React project and the browser demo each keep their own copies in memory.

Use a stable file ID as the key. Keying by text would recreate the editor on every
keystroke. Switching files here starts a fresh undo history and resets the selection.
Updates to the same ID are treated as echoes of a save. Handle [outside changes](/docs/conversion/markdown#external-changes)
separately. Edited blocks can change spelling, and a [new neighbor can force a code fence](/docs/conversion/markdown#when-unchanged-code-needs-a-fence).

### React Markdown editor with autosave

[Try tab autosave with two notes](https://veniameen.github.io/gotipe-react-markdown-example/?autosave=tab).
The demo uses `sessionStorage` to restore Markdown drafts after a reload.
In a fresh tab, type `1` after **Draft A**. Switch to **b.md**, type `2` after **Draft B**
and reload the page. You should see **Draft A1**. Open **b.md** again to check for
**Draft B2**. In the JSON, look for `\r\n` in the first note and `\n` in the second.

The [React app](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/src/App.tsx)
saves the Markdown string from `onSave(fileId, text)` under a separate key for each note.
The [storage adapter](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/src/tabDrafts.ts)
reads both strings before the editor mounts. An empty string is a saved edit.
Only a missing key should bring back the sample.

Use sample text only. If storage is blocked or full, copy your edits before reloading.
These drafts live in the browser tab. To keep them on disk, your application needs
to [write the saved text to the file](/docs/guides/edit-markdown-without-reformatting#why-did-my-edits-disappear).

#### Run React autosave locally

[Download the autosave project with tests (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip)
and compare its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip.sha256).
You can also [clone the template](https://github.com/veniameen/gotipe-react-markdown-example#try-a-markdown-editor-with-autosave).
The smaller Vite ZIP above and LiveCodes keep edits in memory until reload.

Extract the ZIP. In `gotipe-react-autosave`, use Node.js 24 and run

```sh
npm ci --ignore-scripts
npm test
npm run dev
```

Open the URL Vite prints with `?autosave=tab` appended. Check for **Tab autosave is on**.
Edit the two notes as above and reload. For comparison, repeat at the plain URL.
There the sample text comes back.

Try clearing **a.md** with Select All and Backspace inside the editor. With autosave on,
reload the same tab. Why does the blank note still have 24 bytes? The JSON below
the editor shows `---\r\ntitle: Alpha\r\n---\r\n`. The selection covered the body.
The source snapshot kept the YAML header and its three CRLF line endings.

### Try a four-line plan in the browser

[Open the Markdown editor](https://gotipe.com/#try-markdown) in another tab.
In **Markdown**, select all the sample text and paste these four lines.
On a narrow screen, switch panes with **Markdown** and **Document**.

```md
Ship Friday.

- [ ] Read the [guide](./guide.md)
- [ ] Check **0042**
```

The counter starts at **0 rewritten** when you paste over the entire source.
In **Document**, change `Friday` to `Monday`. Look for **1 rewritten**, then
check **Markdown**. Both checkboxes, the link to `./guide.md` and the stars
around `0042` should still be there. Undo the edit in **Document** to get back
to zero. Pasting over just one word counts as an edit.

Which line would you change in your own plan, and what must stay exactly as
it is? [Ask on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Markdown%20file%20check)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n4qpw3dhqk2i).
We can help you set up a local check and read the result after reopening.
If you tried it, mention whether you used the sample or your own file.

Both replies are public. Leave out file names, paths and private text.
Use made-up text and paths in the browser. For private files or exact line
endings, [run the check offline](#check-your-own-markdown-plan).

### Check your own Markdown plan

To try one edit without installing anything, [open the file editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown).
Choose **Open .md**, pick a trusted UTF-8 Markdown file up to 1 MiB and tick one task.
If the file has no tasks, change a word in a heading. Choose **Save a copy**,
then reopen `note-copy.md` and compare it with the original.
[Did any other lines change?](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform) You can answer without sharing the file.

How can I check if my Markdown file changed on save? Use `--roundtrip` to test
saving your plan twice without edits. GoTipe compares both results with the
original bytes in memory. You can check a private file without uploading it.

[Download the offline plan check (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
Extract it into a fresh folder. With Node.js 22, 24 or 26 you can run the
check offline without installing packages. The commands also work in the
[React autosave project](#react-markdown-editor-with-autosave).

To save a checklist without editing it, put a copy named `PLAN.md` beside the
`gotipe-markdown-check` folder (UTF-8, up to 1 MiB). In a terminal inside that folder, run

```sh
node scripts/check-plan.mjs ../PLAN.md --roundtrip
```

Look for `PASS open and save` and `PASS reopen and save again`. Both lines
refer to the copy you supplied. The check cannot recover an earlier version.
If you have a second copy with one word changed,
[compare it with the current draft](/docs/guides/edit-markdown-without-reformatting#compare-a-one-word-edit-with-the-latest-draft).

If a save changes an unrelated line, [ask for React integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Describe the change without posting the file. The issue is public.

**Check the bytes locally.** For an agent plan such as `PLAN.md` or `SKILL.md`,
`check-plan.mjs` uses the same extensions as the React example.

**Check a paragraph in your own file.** Replace the path with a local
UTF-8 Markdown file up to 1 MiB. Keep the quotes around paths with spaces.

```sh
node scripts/check-plan.mjs "../PLAN.md"
```

GoTipe inserts “Reviewed” and a space at the start of one plain paragraph
in memory. Three **PASS** lines cover the first save, the insertion and
a save after reopening. If you see **SKIP** with a suggested line, inspect
the paragraph before choosing it. To try line 12 and hide positions, run

```sh
node scripts/check-plan.mjs "../PLAN.md" 12 --summary
```

**Toggle a checkbox with one file.** The ZIP includes the four-line example
in `samples/CHECKLIST.md`. The second task is **Check 0042**.

```sh
node scripts/check-plan.mjs samples/CHECKLIST.md --toggle 4
```

**Can I tick a subtask by itself?** The release plan in `samples/SUBTASKS.md`
has two tasks under **Check the preview**. On line 5, tick **Follow the download link**.

```sh
node scripts/check-plan.mjs samples/SUBTASKS.md --toggle 5
```

Look for three `PASS` lines. The parent stays open and the first subtask stays
checked. If the editor changes the indentation, the check reports `REVIEW`.

**Did the wrong checkbox change?** Add a heading on a new first line in a copy
of the sample. The task moved to line 5. Line 4 now checks **Read the guide**.
Both can pass. Find the label in the current file before choosing the line.

**Find a task line in your own file.** Replace the path with one to a local copy.
To list possible lines without printing the text, run

```sh
node scripts/check-plan.mjs "../PLAN.md" --task-lines
```

For the original sample, expect `Task lines: 3, 4`. After adding the heading,
expect `Task lines: 4, 5`. This step only lists line numbers. Check the label in
your editor before you toggle a task. Count from 1, including blank lines.

**Did an agent tick the right task?** Keep the original and the edited copy.
For a task on line 4 of the original, run this from the extracted folder.

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --check 4 --summary
```

Replace both paths and the line number locally. A change to another box or a
change in the opposite direction returns `SKIP`. Use `--uncheck 4` to verify
that the agent cleared the box. Leave off `--summary` for line hints.

**Only have one file?** Try `node scripts/check-plan.mjs "../PLAN.md" --check 4`.
This simulates ticking the task. An already checked box returns `SKIP`.
Use `--uncheck 4` to clear it. To reverse its state either way, use `--toggle`.
Replace `4` below with the current number of a task or subtask that fits on one line.

```sh
node scripts/check-plan.mjs "../PLAN.md" --toggle 4
```

GoTipe changes the checked state in memory. The checker expects just the
character between the brackets to change. It compares all the bytes,
including line endings, before the edit, after the edit and after reopening.
The original file stays untouched. Here is the result for the unmodified sample.

```text
PASS open and save
PASS checkbox toggle on line 4
PASS reopen and save again
```

**REVIEW** means the result needs inspection. For example, a second task
marked `[X]` may come back with a lowercase `x` even though you edited a
different line. **SKIP** leaves the edit unverified. Check the line number
and use a checklist with one task per line and checkboxes at every level. To omit positions from any file check, add `--summary` at the end.
Nothing is sent. Run again without it for local line suggestions. If the checker
prints usage for a command above, extract the latest ZIP into a fresh folder.

**Try a paragraph in the built-in sample.** Run the checker without a file.

```sh
node scripts/check-plan.mjs
```

The built-in plan has nested YAML, a table and a list. Expect three lines.

```text
PASS open and save
PASS one insertion on line 10
PASS reopen and save again
```

The [script](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/scripts/check-plan.mjs)
checks the same insertion as it does on a local file. It never writes or uploads the file.

- **PASS** on all three steps means this edit left the rest of the file intact.
- **REVIEW** gives the first unexpected difference. Byte and line numbers start at 1.
  For example, an edit beside a [wiki embed](/docs/guides/edit-markdown-without-reformatting#check-wikilinks-after-fixing-a-typo) can escape the brackets.
- **SKIP** means the script found no eligible paragraph at the requested location.
  To choose line 12, run `node scripts/check-plan.mjs ../PLAN.md 12`.
  Pick one plain line outside a list, heading or code block.

**Compare with your own edit.** If you already have both files, use them here.
Otherwise make a fresh copy of the latest plan. Find the task by its label.
In the copy, check a task by changing `[ ]` to `[x]`, or reverse that change to
uncheck it. Pick one single-line task or subtask. Keep the label,
encoding and line endings the same. From the extracted folder, run

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md"
```

GoTipe opens the original and changes that task's checked state in memory.
The script compares every byte with your edited copy, reopens the result
and checks again. Neither file is modified. For the [four-line plan](#try-a-four-line-plan-in-the-browser), checking
the second task should give these three results.

```text
PASS open and save
PASS your edit on line 4
PASS reopen and save again
```

If you see **REVIEW**, check the first difference before accepting the save.
A checked box can look right even when another line has changed. **SKIP** means
the edit is still unverified. You can add `--summary` here too.

**Did the build change anything else?** The draft moves a deadline from Friday
to Monday. The rebuilt page still says Monday. Compare the two checks in the
[offline example](https://veniameen.github.io/gotipe-react-markdown-example/#check-a-rebuild)
from the extracted folder.

```sh
node scripts/check-plan.mjs samples/BEFORE.md --expect samples/DRAFT.md --one-word --summary
node scripts/check-plan.mjs samples/BEFORE.md --expect samples/DRAFT.md --one-word --saved samples/BUILD.md --summary
```

The first command passes. The second reports `REVIEW saved file` on stderr
and exits with code 1. The build advanced a timestamp in the YAML header by
one second. Leave the original alone and inspect the build step that wrote it.

To check your own work, use three distinct files in the same order. Look for
four passes, including `PASS saved file`. The checker reads the copies without
writing to them. A change to the wrong word can pass too, so inspect the diff.
If you only have the original and draft, the first command verifies the replay
in memory. You still need the output to check the build.

**Did an agent change the meeting time?** In the ZIP, you changed “Update the
schedule” to “Confirm the schedule”. An agent moved the meeting from 16:30 to
17:00 in the YAML front matter and added a status. Try the three copies together.

```sh
node scripts/check-plan.mjs samples/PLAN.md --expect samples/EDITED.md --latest samples/LATEST.md
```

Look for `PASS your edit on line 9` between the two passing save checks.
The new status moved the sentence down a line. GoTipe replays your edit on the
latest copy in memory, then checks that the new time, its quotes and the
comment all survive reopening. The files on disk stay untouched.

For your own files, start with the version you opened. Put your draft after
`--expect` and the current disk copy after `--latest`. Add `--summary` to hide
positions. Your draft must keep the original header. If the body on disk
changed, even by a final newline, stop and compare the copies locally.

Before saving, decide whether you meant to confirm the new time. Have the
host check the disk revision as part of the write and stop if it changed.

**Edit one word in a wrapped paragraph.** An agent can split a paragraph
across several lines in the file. Try the same command with two copies of
this paragraph. Change only `Friday` to `Monday` in the second copy.

```md
Review [the plan](./plan.md) before the meeting
on Friday and bring the checklist.
```

Look for `PASS your edit on line 2` and `PASS reopen and save again`. The
line break and link must survive. Edit plain text on one source line. Leave
the wrapping unchanged. The one-file insertion check still needs a single-line
paragraph. [Try this on a file of agent instructions](https://github.com/veniameen/gotipe-react-markdown-example#check-agentsmd-or-skillmd).

**Replay a wording change in a list.** Start with two tasks and change just
the second “Ask” to “Tell” in your copy.

```md
- [ ] Ask **Sam** about [the build](./build.md).
- [x] Ask **Sam** about [the build](./build.md).
```

Look for `PASS your edit on line 2` and `PASS reopen and save again`. Edit the
leading plain text of a single-line paragraph or top-level list item. Keep the
bullet, number, checkbox, formatting and links intact. A nested or multiline
list item, identical copies and changes to multiple lines give **SKIP**. Read the
hint and keep the original task open.

Try the same edit with `__Sam__` on both lines. The writer in
`@gotipe/markdown@0.1.3` can turn both pairs of underscores into stars.
**REVIEW** then reports a change on line 1 even though you edited line 2.
The second save alone would miss that difference.

## Creation errors

Creating the editor can fail: `WASM_INIT_FAILED` with `engine: "wasm"`, `VALIDATION_ERROR`
for a JSON document the schema rejects, `EXTENSION_DEPENDENCY_CYCLE`. `useEditorStatus`
returns the editor with the reason. `error` is `null` while the editor is created and once
it exists, and an `Error` when creation failed; a `GoTipeError` also has a `code`. Both hooks
pass the failure to `onError(error)` once; without `onError`, they log it to the console.

```tsx title="NotesEditor.tsx"
import { DefaultPreset } from "@gotipe/core/presets";
import { Editor, useEditorStatus } from "@gotipe/react";

export function NotesEditor({ report }: { report: (error: Error) => void }) {
  const { editor, error } = useEditorStatus({
    extensions: [DefaultPreset],
    engine: "wasm",
    onError: report,
  });

  if (error) return <p role="alert">The editor could not start: {error.message}</p>;
  return <Editor editor={editor} ariaLabel="Notes" />;
}
```

`onError` reports only the creation. Errors of a working editor, such as a failed upload,
a blocked link or a paste that does not fit, go to `host.onError` and the `error` event; see
[Errors](/docs/concepts/host#errors).

A creation that fails after unmount reports nothing, so Strict Mode, which creates the editor
twice, reports a failure once. When React runs the hook's effect again, after Fast Refresh or
when an `Activity` is shown again, the editor is created anew from the current options and
the previous error is cleared.

If the editor stays blank, check the `error` returned by `useEditorStatus`.
When you [ask for React help on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml),
say which engine you chose and whether the error appeared before the first edit.
Keep private text and file paths out of the public issue.

## Components

| Component | Props | Description |
|---|---|---|
| `Editor` | `editor`, `blockViews`, `blockRenderer`, `placeholder`, `afterText`, `afterBlock`, `ariaLabel`, `slotBefore`, `slotAfter`, `className`, `style`, `children` | `.gotipe-editor` with context, the document and slots. Renders nothing while `editor` is `null`. |
| `EditorContent` | `editor`, `blockViews`, `blockRenderer`, `placeholder`, `afterText`, `afterBlock`, `ariaLabel` | Only the document surface; it mounts the editor on its element. |
| `BubbleMenu` | `editor`, `children`, `shouldShow`, `offset`, `className`, `ariaLabel` | A `toolbar` above a selection in an editable editor. |
| `FloatingMenu` | `editor`, `children`, `shouldShow`, `ariaLabel` | A `toolbar` left of the focused, empty paragraph under a collapsed caret. |
| `GoTipeI18nProvider` | `locale` or `i18n`, `children` | UI language; see [i18n](/docs/ui/i18n). |

Without `ariaLabel`, the document and both menus are named in the language of
`GoTipeI18nProvider` — `a11y.editorLabel`, `a11y.toolbarLabel` and `a11y.insertLabel`:
"Document content", "Text formatting" and "Insert block" in English and without a
provider; see [i18n](/docs/ui/i18n).

`children` of both menus can be a function `({ editor }) => ReactNode`. `BubbleMenu`
renders into a layer on `document.body` that copies the editor's `--gt-*` tokens, font and
direction. Clicks inside both menus keep the document's selection.
The theme gives the generic bubble intrinsic width; a host may override its width and
wrapping in CSS. The ready BlockEditor adds its own single-row overflow composition.

```tsx title="FormattingBubble.tsx"
import type { GoTipeEditor } from "@gotipe/core";
import { BubbleMenu } from "@gotipe/react";

export function FormattingBubble({ editor }: { editor: GoTipeEditor }) {
  return (
    <BubbleMenu editor={editor} ariaLabel="Formatting">
      <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}>
        Italic
      </button>
    </BubbleMenu>
  );
}
```

## Block views

`blockViews` replaces the view of a block type. A view gets `BlockViewProps` and must
spread `rootProps` on its root element (block id and decorations) and set
`data-block-type`:

```tsx title="Quote.tsx"
import type { BlockViewProps } from "@gotipe/react";

export function Quote({ block, rootProps, content, children }: BlockViewProps) {
  const className = ["pull-quote", rootProps.className].filter(Boolean).join(" ");
  return (
    <blockquote {...rootProps} data-block-type={block.type} className={className}>
      {content}
      {children}
    </blockquote>
  );
}

// <Editor editor={editor} blockViews={{ blockquote: Quote }} />
```

| Prop | Type | Description |
|---|---|---|
| `block` | `BlockView` | The block: id, type, attrs, content, children. |
| `editor` | `GoTipeEditor` | The editor. |
| `content` | `ReactNode` | The block's text with marks and decorations. |
| `children` | `ReactNode` | Child blocks, rendered by the editor. |
| `rootProps` | `Record<string, unknown>` | Attributes the root must carry. |
| `readOnly` | `boolean` | The editor is read-only. |
| `phantom` | `boolean` | Drawn as a suggested block that cannot be edited (`usePhantom()` reads it too). |
| `isSelected`, `selectedBlockId`, `parentType` | | Selection and nesting. |

`placeholder` is `(block, parentType) => string | null` and replaces the empty-block hints;
by default they come from the `placeholder.*` strings. `blockRenderer` is an older wrapper
API; prefer `blockViews`.

`afterText` (`AfterTextFn`) is `(block) => ReactNode`: what a block with text shows right after
its last character, inside its element — `BlockEditor` draws the `docs` view's heading anchors with
it. The node is wrapped as a widget (`data-gotipe-widget`, not editable): it is not part of the
document's text, offsets or copy, and the caret never enters it. A block without text and a
suggested block show nothing. A custom view gets it inside `content`.

`afterBlock` (`BlockSlot | null`) is `{ blockId, node }`: the host's element in the flow of the
document right after the top-level block that is or holds `blockId` (an item's id puts it after
its whole list), spaced as one more block, so the text below moves down for it. It is a widget
(`.gotipe-block-slot`, `data-gotipe-widget`, not editable): not part of the text, offsets, copy or
file, and the editor does not handle its input. It keeps its element while it moves to another
block, and an unknown id or `null` shows nothing. Block ids can change when the document is
replaced (`setMarkdown`): the element is then drawn anew, so the host keeps its state.

A block type with no view, such as your own node without `blockViews`, is drawn as a `<p>`
with its text; with child blocks, as a `<div>` with its text and then the children.

### Long documents

A block the built-in views draw is drawn again only when it changes, when the caret enters or
leaves it, or when the editor becomes read-only or editable: typing in one paragraph of a long
document does not redraw the others. A block with a custom view, and the blocks above it, are
drawn on every change of the editor, because a view may read the editor as it draws.

A view that draws only from its props, hooks and contexts can say so with `pure`; whatever else
it shows it subscribes to with `useEditorState`:

```tsx title="Quote.tsx"
Quote.pure = true;
```

In a pure view `selectedBlockId` names the caret's block only while that is the view's block or a
block under it; otherwise it is `""`. A code block and a block drawn by `blockRenderer` are always
drawn again.

The building blocks of the default views are exported for your own views: `TableBlock`,
`TableColumnResizeHandle`, `CodeBlock`, `ToggleBlock`, `CalloutBlock`, `TextRenderer`
and `FloatingPortal`; `ImageBlock` and `FileBlock` come from `@gotipe/react/media`. `useResolvedAsset` and
`saveAssetWithHost` go through the [host](/docs/concepts/host) asset callbacks.

## Image and file editing

`EditorContent` shows images and files as the reader sees them: the picture with its
width and caption, the failed state, and a file card whose name opens or downloads the
file. Editing them (upload, link, resize, crop, caption, alt text, preview and the image
actions menu) lives in `@gotipe/react/media`, so an app that only displays documents does
not load it. Turn it on with `MediaBlocksContext`:

```tsx title="MediaEditor.tsx"
import type { GoTipeEditor } from "@gotipe/core";
import { Editor, MediaBlocksContext } from "@gotipe/react";
import { mediaBlocks } from "@gotipe/react/media";

export function MediaEditor({ editor }: { editor: GoTipeEditor | null }) {
  return (
    <MediaBlocksContext.Provider value={mediaBlocks}>
      <Editor editor={editor} />
    </MediaBlocksContext.Provider>
  );
}
```

`BlockEditor` and `PageEditor` provide it themselves. `@gotipe/react/media` also exports
`ImageBlock` and `FileBlock` for your own block views; `MediaBlocks` and `MediaBlockProps`
type a replacement pair.

`MediaOptionsContext` sets what these blocks offer: `links: false` hides **By link**, and
`inlineErrors: false` keeps the reasons of failures out of the blocks while every failure
still reaches `host.onError` (see [editor UI options](/docs/extensions/media#editor-ui-options)).
`BlockEditor` and `PageEditor` take the same object as their `media` prop. `useMediaOptions()`
returns the options in force, defaults filled in, for your own block views.

```tsx
<MediaOptionsContext.Provider value={{ links: false, inlineErrors: false }}>
  <Editor editor={editor} />
</MediaOptionsContext.Provider>
```

## Server rendering

The editor is created in an effect, so a server render outputs no document and creates
nothing: `useEditorStatus` returns `{ editor: null, error: null }`, `Editor` renders nothing
and `BlockEditor` renders its loading skeleton. To serve the content as HTML, render it with
[renderToHtml](/docs/conversion/server) from `@gotipe/core/server` and replace it on the
client.

> [!NOTE]
> The packages carry no `"use client"` directive. In a framework with React Server
> Components, import them from a client component.

## Limitations

- A failed creation is not tried again by itself. To retry, mount the component anew, for
  example with a new `key`.
- Changing `content`, `extensions` or `engine` after mount does not create a new editor; the
  hooks read the options only when they create one.

## Related

- [Block editor](/docs/ui/block-editor) · [Menus](/docs/ui/menus) · [Events](/docs/concepts/events)
- [Vue](/docs/frameworks/vue) · [Svelte and Solid](/docs/frameworks/svelte-solid)
