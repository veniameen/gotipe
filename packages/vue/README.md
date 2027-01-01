# @gotipe/vue

The Vue 3 adapter for GoTipe: composables that create and observe an editor, and an
`EditorContent` component that renders its document. It ships no CSS and no ready editor UI.

[Docs](https://gotipe.com/docs/frameworks/vue/?utm_source=package_readme&utm_medium=referral&utm_campaign=vue_adapter_docs) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

[Try the live example](https://veniameen.github.io/gotipe-vue-headless-example/),
[edit the toolbar in StackBlitz](https://veniameen.github.io/gotipe-vue-headless-example/stackblitz/)
or [run the source locally](https://github.com/veniameen/gotipe-vue-headless-example).
The example uses the core and Vue adapter with your own CSS. It works without the React UI or theme.
For an existing file, [try the local Markdown exercise](#edit-an-existing-markdown-file).

## Install

```sh
npm install @gotipe/core @gotipe/vue vue@^3.5.2
```

The adapter targets Vue 3.4 or newer. If your project uses `@gotipe/vue@0.1.2`
and reports TS2707 on `EditorContent`, use Vue 3.5.2 or newer in the 3.x line.
The declaration in that adapter release uses more type arguments than earlier
Vue versions accept.

## Usage

```vue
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

`@mousedown.prevent` keeps the selection in the document while you click.

- `useEditor(options)`: a `ShallowRef` with the editor, created in `onMounted` and destroyed
  in `onBeforeUnmount`.
- `useEditorStatus(options)`: the same editor and why it could not be created.
- `useEditorState(editor, selector)`: a `ShallowRef` updated on every view change.
- `EditorContent`: the document surface; props `editor`, `blockViews` and `ariaLabel`.
- `editorKey`, `useEditorContext()`: provide an editor to child components and read it.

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
The toolbar demo above starts with HTML. This [two-file example](https://github.com/veniameen/gotipe-vue-headless-example#edit-an-existing-markdown-file-in-vue)
keeps a source snapshot for each open file.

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

[Ask for help or share what survived](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Vue%20Markdown%20file).
Say whether you used a sample or your own file. The issue is public. Omit file names,
paths, links and private text.

## License

MIT. See [LICENSE](https://github.com/veniameen/gotipe/blob/main/packages/vue/LICENSE).
