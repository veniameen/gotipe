---
title: Quick start
description: Put a working GoTipe editor on the page with React, Markdown, a headless setup or Vue.
packages: ["@gotipe/block-editor", "@gotipe/core", "@gotipe/react", "@gotipe/vue"]
---

Four ways to get an editor running. The first two use the ready UI from
`@gotipe/block-editor`. The last two use headless adapters and your own controls.
All four run on the JS engine, so they need no WebAssembly setup and build without
`@gotipe/wasm`, in Next.js too.

Already have a Markdown file? [Try ticking one task offline](/docs/getting-started/introduction/#check-a-task-in-your-own-markdown-file)
before installing GoTipe in your project. The MIT download runs on Node.js 22, 24 or 26.
It checks whether only the checkbox changed after saving and reopening in memory.
Your file stays untouched.

For [Svelte 5](/docs/getting-started/installation/#install-the-svelte-5-adapter) or
[SolidJS](/docs/getting-started/installation/#install-the-solidjs-adapter), start with the adapter
and a working example. Your app renders the document in both frameworks.

To start from a complete Next.js or Vite project instead, copy a
[starter project](/docs/getting-started/installation#starter-projects); in a project with shadcn/ui,
`npx shadcn@latest add @gotipe/block-editor` adds the editor component.

```demo
block-editor
```

## Install

For `BlockEditor` or `PageEditor`:

```sh
npm install @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom
```

For a headless React editor:

```sh
npm install @gotipe/core @gotipe/react react react-dom
```

For Vue:

```sh
npm install @gotipe/core @gotipe/vue vue@^3.5.2
```

The adapter supports Vue 3.4 in strict TypeScript from `@gotipe/vue@0.1.7`.
If your lockfile still has `@gotipe/vue@0.1.2` and `vue-tsc` reports TS2707,
see the [Vue upgrade instructions](/docs/frameworks/vue/#install).

## Create an editor

In the Next.js App Router, keep `"use client"` above the imports in the React example
you choose. [Render it from a Server Component](#use-the-editor-in-nextjs).

```tsx tab="BlockEditor" title="Editor.tsx"
"use client";

import { BlockEditor } from "@gotipe/block-editor";
import { FullPreset } from "@gotipe/core/presets";
import { useEditor } from "@gotipe/react";
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";

const INITIAL = {
  version: 1,
  blocks: [
    {
      id: "title",
      type: "heading",
      attrs: { level: 1 },
      content: [{ text: "Welcome", marks: [] }],
      children: [],
    },
    {
      id: "intro",
      type: "paragraph",
      attrs: {},
      content: [
        { text: "Type ", marks: [] },
        { text: "/", marks: [{ type: "code", attrs: {} }] },
        { text: " to insert a block.", marks: [] },
      ],
      children: [],
    },
  ],
};

export function Editor() {
  const editor = useEditor({
    extensions: [FullPreset],
    content: INITIAL,
    engine: "js",
  });
  return <BlockEditor editor={editor} showAiCommandBar={false} />;
}
```

```tsx tab="PageEditor (Markdown)" title="Page.tsx"
"use client";

import { PageEditor } from "@gotipe/block-editor";
import { useState } from "react";
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";

export function Page() {
  const [markdown, setMarkdown] = useState("# Release notes\n\nStart writing.\n");
  return (
    <>
      <PageEditor markdown={markdown} onChange={setMarkdown} />
      <pre>{markdown}</pre>
    </>
  );
}
```

```tsx tab="React headless" title="Editor.tsx"
"use client";

import type { GoTipeEditor } from "@gotipe/core";
import { DefaultPreset } from "@gotipe/core/presets";
import { EditorContent, useEditor, useEditorState } from "@gotipe/react";
import type { MouseEvent } from "react";

// Keep the caret in the document when a button is pressed.
const keepFocus = (event: MouseEvent) => event.preventDefault();

function Toolbar({ editor }: { editor: GoTipeEditor }) {
  const toolbar = useEditorState(editor, (state) => state.toolbar);
  const marks = toolbar?.activeMarks ?? [];
  return (
    <div role="toolbar" aria-label="Formatting">
      <button
        type="button"
        aria-pressed={marks.includes("bold")}
        onMouseDown={keepFocus}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        Bold
      </button>
      <button
        type="button"
        aria-pressed={marks.includes("italic")}
        onMouseDown={keepFocus}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        Italic
      </button>
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => editor.chain().focus().setBlockType("heading", { level: 2 }).run()}
      >
        Heading
      </button>
      <button
        type="button"
        onMouseDown={keepFocus}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        List
      </button>
      <button
        type="button"
        disabled={!toolbar?.canUndo}
        onMouseDown={keepFocus}
        onClick={() => editor.chain().focus().undo().run()}
      >
        Undo
      </button>
    </div>
  );
}

export function Editor() {
  const editor = useEditor({
    extensions: [DefaultPreset],
    engine: "js",
    content: {
      version: 1,
      blocks: [
        {
          id: "intro",
          type: "paragraph",
          attrs: {},
          content: [{ text: "Select some text and press Bold.", marks: [] }],
          children: [],
        },
      ],
    },
  });
  if (!editor) return null;
  return (
    <>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} ariaLabel="Document" />
    </>
  );
}
```

```vue tab="Vue" title="Editor.vue"
<script setup lang="ts">
import { DefaultPreset } from "@gotipe/core/presets";
import { EditorContent, useEditor, useEditorState } from "@gotipe/vue";

// useEditor owns creation and cleanup; EditorContent mounts the editable document.
const editor = useEditor({
  extensions: [DefaultPreset],
  engine: "js",
  content: {
    version: 1,
    blocks: [
      {
        id: "intro",
        type: "paragraph",
        attrs: {},
        content: [{ text: "Hello from Vue.", marks: [] }],
        children: [],
      },
    ],
  },
});
const marks = useEditorState(editor, (state) => state.toolbar.activeMarks);

function toggleBold() {
  editor.value?.chain().focus().toggleBold().run();
}
</script>

<template>
  <button
    type="button"
    :aria-pressed="marks?.includes('bold')"
    @mousedown.prevent
    @click="toggleBold"
  >
    Bold
  </button>
  <EditorContent :editor="editor" aria-label="Document" />
</template>
```

Type a word, undo the edit, then type a different word. In the **PageEditor (Markdown)**
tab, watch the Markdown below the editor change as you type. Reloading the page restores
the sample because these examples keep edits in memory.

Load a JSON document before mounting the editor and pass it as `content`. Your app
can [listen for updates](/docs/concepts/events#subscribe-and-unsubscribe) and save
`editor.getJSON()` under the document ID. For Markdown, try
[switching between two files](/docs/frameworks/react#switch-markdown-files-without-losing-front-matter).

**How the examples work**

- `useEditor` creates the editor once, when the component mounts, and destroys it on
  unmount. It returns `null` (React) or a ref holding `null` (Vue) until the editor is
  ready. Options are read once; later changes to them are ignored.
- `BlockEditor` shows a loading skeleton while `editor` is `null`. `showAiCommandBar` is
  turned off here; without the [AI extensions](/docs/ai/overview) the editor shows no AI
  controls anyway.
- `PageEditor` creates its own editor. After edits it calls `onChange` with the whole
  Markdown text, at most once per animation frame; debounce saving in your code. Blocks you
  did not touch keep their original bytes.
- `EditorContent` mounts the editor on its element and renders the blocks. Toolbar buttons
  call [commands](/docs/concepts/commands); `focus()` returns the caret to the document
  before the command runs.
- In Vue, `EditorContent` is an editable document surface. `useEditor` owns the editor's
  creation and destruction; `EditorContent` only mounts and unmounts it. The application
  supplies its toolbar, styles and media controls; see [Vue](/docs/frameworks/vue).
- In React, `EditorContent` shows images and files read-only by default. Import
  `MediaBlocksContext` from `@gotipe/react` and `mediaBlocks` from `@gotipe/react/media`,
  then wrap the surface in `<MediaBlocksContext.Provider value={mediaBlocks}>` to upload,
  resize, crop or caption them (see [React](/docs/frameworks/react#image-and-file-editing)).
  These media APIs are for React and are not part of `@gotipe/vue`.
  `BlockEditor` and `PageEditor` already include these media controls.

## Use the editor in Next.js

Save either `Editor.tsx` example in `components/` beside the `app/` directory.
The route stays a Server Component. The editor runs its hooks and handles edits on the client.

```tsx title="app/page.tsx"
import { Editor } from "../components/Editor";

export default function Home() {
  return <Editor />;
}
```

For the Markdown example, save `components/Page.tsx`, import `{ Page }` from
`"../components/Page"` and render `<Page />` instead.

For a working App Router project, [try the Next.js starter at `/draft`](/docs/frameworks/nextjs).
If the build complains about an event handler, [move `onChange` into a Client Component](/docs/frameworks/nextjs#why-next-build-fails-with-onchange).

If the page works in development but fails during `next build`, check that
`"use client"` appears before the imports in the editor file. If the build still fails,
[ask about the Next.js example on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Name the example and your Next.js version. Use the sample content in the public issue.

## Editor options

`useEditor` takes the options of `createEditor` from `@gotipe/core`:

| Option | Type | Default | Description |
|---|---|---|---|
| `extensions` | `(Extension \| Extension[])[]` | required | Block types, marks and behaviour. Presets are arrays and mix with single extensions. |
| `content` | `object \| string` | one empty paragraph | Document JSON, or an HTML string (browser only). See [content formats](/docs/concepts/content-formats). |
| `editable` | `boolean` | `true` | `false` blocks user input. Commands and `dispatch` still work. |
| `autofocus` | `boolean \| "start" \| "end"` | `false` | Focus the surface when it is mounted: `"start"` puts the caret at the start of the first block with text, `"end"` at the end of the last one, `true` where the editor starts, the start of the first block. Same as `editor.focus(position)`. |
| `engine` | `"auto" \| "js" \| "wasm"` | `"auto"` | Which engine runs the document. See [engines](/docs/getting-started/engines). |
| `host` | `EditorHost` | `{}` | Asset storage, links and errors. See [host](/docs/concepts/host). |
| `onCreate`, `onUpdate`, `onSelectionChange`, `onFocus`, `onBlur`, `onDestroy` | `({ editor }) => void` | — | Listeners for the matching [events](/docs/concepts/events). |

The presets come from `@gotipe/core/presets`:

| Preset | Contents |
|---|---|
| `MinimalPreset` | Paragraph, bold, italic, history |
| `DefaultPreset` | Paragraphs, headings, bullet, numbered and to-do lists, code blocks, images, quotes, callouts, dividers, tables, toggles; bold, italic, underline, strikethrough, inline code, links, highlight, text colour; history, placeholder, slash commands |
| `FullPreset` | `DefaultPreset` plus columns, embeds, math, files, superscript and subscript |

## Next steps

- [Document model](/docs/concepts/document-model): what `content` and `getJSON()` contain.
- [BlockEditor](/docs/ui/block-editor) and [PageEditor](/docs/ui/page-editor) props.
- [React](/docs/frameworks/react) and [Vue](/docs/frameworks/vue) adapters in depth.
- [Share a Svelte store across two views](/docs/frameworks/svelte-solid/#share-one-svelte-store-between-two-views).
- [Edit and undo a change in SolidJS](/docs/frameworks/svelte-solid/#run-a-solidjs-editor-in-vite-and-test-undo).
