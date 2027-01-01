---
title: Vue
description: Build a Vue 3 rich text editor with a custom toolbar or edit a Markdown file with a source snapshot and check the YAML header after switching files.
packages: ["@gotipe/vue"]
---

`@gotipe/vue` (MIT) creates the editor with your component, subscribes to its state and
renders the document. The ready editor UI (formatting bubble, block menu, slash menu, table
and media controls, `PageEditor`, review) exists only for [React](/docs/frameworks/react) in
this release; the Vue block editor is in development and not published yet.

[Try the live Vue example](https://veniameen.github.io/gotipe-vue-headless-example/),
[edit the toolbar in StackBlitz](https://veniameen.github.io/gotipe-vue-headless-example/stackblitz/)
or [run its source locally](https://github.com/veniameen/gotipe-vue-headless-example).
It demonstrates Bold, Undo/Redo, component cleanup and creation-error handling with
application-owned CSS. The initial notes use HTML; the displayed Markdown is converted
output, without a source snapshot. For a plan or a note on disk,
[try the two-file example](#edit-an-existing-markdown-file).

## Install

```sh
npm install @gotipe/core @gotipe/vue vue@^3.5.2
```

The adapter supports Vue 3.4 and later in the 3.x line. If `vue-tsc` reports TS2707
for `EditorContent` with `@gotipe/vue@0.1.2`, upgrade the adapter to 0.1.7 or later.
If you need to keep that older adapter, use Vue 3.5.2 or newer in the 3.x line.

## Example

```vue title="NotesEditor.vue"
<script setup lang="ts">
import { DefaultPreset } from "@gotipe/core/presets";
import { EditorContent, useEditor, useEditorState } from "@gotipe/vue";

const editor = useEditor({
  extensions: [DefaultPreset],
  content: "<h1>Notes</h1><p>Select a word and press Bold.</p>",
});
const bold = useEditorState(editor, (state) => state.toolbar.activeMarks.includes("bold"));

function toggleBold() {
  editor.value?.chain().focus().toggleBold().run();
}
</script>

<template>
  <button type="button" :aria-pressed="bold ?? false" :disabled="!editor" @mousedown.prevent @click="toggleBold">
    Bold
  </button>
  <EditorContent :editor="editor" aria-label="Notes" />
</template>
```

Select just “word” in the paragraph and click Bold. Only that word should turn bold.
The browser would normally move focus to the button on mouse down. `@mousedown.prevent`
keeps the selection in the editor until the click runs the command. The button reads
`aria-pressed` from the active marks, so it follows the cursor when you move it.

To add Undo and Redo, see the [toolbar in NotesEditor.vue](https://github.com/veniameen/gotipe-vue-headless-example/blob/8af552dad1eb6eb43c874d55bea0c742e4dc63cf/src/NotesEditor.vue).

### Why did Bold change the wrong word?

Try the sample sentence above. Does the selection disappear when you press the button?
For help, [ask a Vue question on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include your browser version and which words changed. The issue is public, so use the sample text.

## Edit an existing Markdown file

To try this on your computer, [download one HTML file from the demo](https://veniameen.github.io/gotipe-vue-headless-example/#offline)
and verify its [SHA-256](https://veniameen.github.io/gotipe-vue-headless-example/Open.html.sha256). Open the saved `Open.html` in a desktop browser.
The file picker works offline. Choose a trusted UTF-8 `.md` file up to 1 MiB.
You can disconnect before opening it. This option needs no Node.js or npm.

Use the keyboard shortcut below to save from `Open.html`. If you need a touch
control, the [React file editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown)
has a **Save a copy** button.

Reloading discards edits. The preview holds a snapshot in memory. If an
agent changed the original, compare revisions before using your copy.

In `plan.md`, change one word, switch to `notes.md` and back. Press
**Ctrl+S** (**Cmd+S** on macOS) to download a separate `plan-copy.md`.
Keep the original. In the same browser tab, choose the saved plan to compare
it with the last download.
**Copy matches** means the bytes agree. Check the line number and reopen the
copy in a text editor to confirm the intended change.

When `notes.md` is active, the same shortcut downloads `notes-copy.md`.

Want to share what happened? [Answer one question](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform)
online without signing in, even if you couldn't open the file or download a copy.
The form needs no email address or file. The optional GitHub reply is public.
Leave out file names, paths and text.

[Download the Vue Markdown project](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip)
([SHA-256](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip.sha256)).

Verify the ZIP checksum and extract it for the source and terminal examples.

Prefer a terminal? With Node.js 22, 24 or 26, run the bundled preview in
`gotipe-vue-markdown`. Keep your file outside the extracted folder.

```sh
node preview.mjs "../my-plan.md"
```

Open the printed address on this computer and keep it private. Avoid
following links in private drafts. Stop the server with Ctrl+C.

To test changes to the Vue source, use Node.js 24 and npm. This builds your
edited project each time you start the preview. The shorter command above
always uses the bundled version.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node scripts/plan.mjs "../my-plan.md"
```

In your app, start with the [file component](https://github.com/veniameen/gotipe-vue-headless-example/blob/main/src/MarkdownFile.vue)
and the [Vue parent](https://github.com/veniameen/gotipe-vue-headless-example#edit-an-existing-markdown-file-in-vue). Pass a stable file ID as both `:key` and
`:file-id`, and the loaded string as `:source`. The component emits `change(id, text)`
with the updated Markdown. Update that draft in the parent. Switching files creates
a new editor and undo history. Keep the key stable while typing.

If an agent can edit the same file, compare the current revision with the one you
opened before writing. When they differ, keep both versions for review. After a
successful write, reopen the saved file to check the actual result.

[Ask about your Vue integration](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Vue%20Markdown%20file).
Describe what you tried to preserve and what happened. Leave file names, paths,
links and private text out of the public issue.

## API

| Export | Description |
|---|---|
| `useEditor(options)` | `ShallowRef<GoTipeEditor \| null>`. Creates the editor in `onMounted`, destroys it in `onBeforeUnmount`. The options are read once. |
| `useEditorStatus(options)` | `{ editor, error }`, two `ShallowRef`s: the same editor, and why it could not be created; see [Creation errors](#creation-errors). |
| `useEditorState(editor, selector)` | Accepts the `ShallowRef<GoTipeEditor \| null>` returned by `useEditor` and a required `(state: ViewState) => T` selector. Returns `ShallowRef<T \| undefined>`, updated on every view change. |
| `EditorContent` | The document surface. Mounts the editor on its element and unmounts it on change; never destroys an editor you pass. |
| `editorKey`, `useEditorContext()` | Provide an editor to child components and read it; `useEditorContext` throws without one. |

| `EditorContent` prop | Type | Default | Description |
|---|---|---|---|
| `editor` | `GoTipeEditor \| ShallowRef<GoTipeEditor \| null> \| null` | `null` | The editor or the ref from `useEditor`. |
| `blockViews` | `VueBlockViews` | `{}` | Your render functions by block type. |
| `ariaLabel` | `string` | `"Document content"` | Accessible name of the document. |

`EditorContent` does not provide the editor to its children. Call
`provide(editorKey, editor)` in your component when children use `useEditorContext()`.

## Block views

A view is a render function. Spread `rootProps` (key, `data-block-id`, `data-block-type`)
on its root element:

```ts title="block-views.ts"
import type { VueBlockViews } from "@gotipe/vue";
import { h } from "vue";

export const blockViews: VueBlockViews = {
  blockquote: ({ rootProps, content, children }) =>
    h("blockquote", { ...rootProps, class: "pull-quote" }, [...content, ...children]),
};
```

A view receives `block`, `editor`, `content` and `children` (arrays of vnodes), `rootProps`
and `readOnly`.

`EditorContent` renders paragraphs, headings, all three list kinds with task checkboxes,
code blocks, quotes, dividers, tables, callouts with their emoji, toggles as `<details>`,
columns, images (through `host.resolveAsset`), files and embeds as buttons that open their
link, math as its TeX source (the block's text), and raw Markdown blocks. Marks: bold, italic, underline, strikethrough, code,
superscript, subscript, links with safe addresses only, highlight and text colour.

## Server rendering

The editor is created in `onMounted`, so a server render outputs an empty `.gotipe-content`
element. An editor that finishes after the component is gone is destroyed.

### Creation errors

`useEditor` and `useEditorStatus` take the options of `createEditor` and `onError`. When the
editor cannot be created, for example `WASM_INIT_FAILED` with `engine: "wasm"` or
`VALIDATION_ERROR` for a JSON document the schema rejects, `error` becomes the failure and
`onError(error)` is called once; without `onError`, the failure is logged to the console.
`error` is an `Error` (a rejection that is not one becomes one, with the reason as its
`cause`); a `GoTipeError` also has a `code`. A creation that fails after unmount reports
nothing.

```vue title="EditorError.vue"
<script setup lang="ts">
import { DefaultPreset } from "@gotipe/core/presets";
import { EditorContent, useEditorStatus } from "@gotipe/vue";

const { editor, error } = useEditorStatus({
  extensions: [DefaultPreset],
  engine: "wasm",
  onError: (failure) => console.warn("The editor is unavailable:", failure.message),
});
</script>

<template>
  <p v-if="error" role="alert">The editor could not start: {{ error.message }}</p>
  <EditorContent v-else :editor="editor" aria-label="Notes" />
</template>
```

`onError` reports only the creation. Errors of a working editor, such as a failed upload,
a blocked link or a paste that does not fit, go to `host.onError` and the `error` event; see
[Errors](/docs/concepts/host#errors).

## Limitations

- `EditorContent` draws the decorations (comment and suggestion highlights, collaborators'
  cursors and selections, ghost text, the `Placeholder` text) but not React's own hints in
  empty blocks. It has no code highlighting, table bars, resize handles or menus, and no
  image toolbar or upload UI.
- A callout without its own emoji (the default) has no icon: the icons of the callout kinds
  that React draws are not in `@gotipe/vue`.
- An editor that could not be created is not created again: mount the component anew.
- There is no ready editor UI for Vue in this release: no `PageEditor`, formatting bubble,
  block menu, slash menu or review UI.

## Related

- [React](/docs/frameworks/react) · [Svelte and Solid](/docs/frameworks/svelte-solid)
- [Theming](/docs/ui/theming) · [Licensing](/docs/resources/licensing)
