# @gotipe/vue

The Vue 3 adapter for GoTipe: composables that create and observe an editor, and an
`EditorContent` component that renders its document. It ships no CSS and no ready editor UI.

[Docs](https://gotipe.com/docs/frameworks/vue/?utm_source=package_readme&utm_medium=referral&utm_campaign=vue_adapter_docs) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

[Try the live example](https://veniameen.github.io/gotipe-vue-headless-example/),
[edit the toolbar in StackBlitz](https://veniameen.github.io/gotipe-vue-headless-example/stackblitz/)
or [run the source locally](https://github.com/veniameen/gotipe-vue-headless-example).
It uses the MIT core and Vue adapter with application-owned CSS; the separate commercial
editor UI and themes are not included.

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

## License

MIT. See [LICENSE](https://github.com/veniameen/gotipe/blob/main/packages/vue/LICENSE).
