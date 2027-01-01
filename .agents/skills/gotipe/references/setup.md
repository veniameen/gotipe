# Setup and packages

Sources: https://gotipe.com/docs/getting-started/installation.md,
https://gotipe.com/docs/getting-started/quick-start.md,
https://gotipe.com/docs/getting-started/engines.md and the framework pages under
https://gotipe.com/docs/frameworks/.

## Install

GoTipe packages include TypeScript declarations. Most publish ES modules and CommonJS.
`@gotipe/wasm` and `@gotipe/export-wasm` are ES modules only.

| Case | Command | Styles |
| --- | --- | --- |
| Ready React UI (`BlockEditor`, `PageEditor`) | `npm install @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom` | `@gotipe/theme/base.css` and `@gotipe/theme/theme.css` |
| Headless React | `npm install @gotipe/core @gotipe/react react react-dom` | none shipped |
| Vue | `npm install @gotipe/core @gotipe/vue vue@^3.5.2` | none shipped |
| Svelte | `npm install @gotipe/core @gotipe/svelte svelte` | none shipped |
| Solid | `npm install @gotipe/core @gotipe/solid "solid-js@^1.8.0"` | none shipped |
| Node: server rendering, scripts, tests | `npm install @gotipe/core` | — |
| The Rust engine (needed for collaboration) | add `npm install @gotipe/wasm` | — |
| Code highlighting in the ready UI | add `shiki` (^1.22), optional peer of `@gotipe/block-editor` | — |

Use React 18 or newer, Svelte 5 or newer and Solid 1.x starting at 1.8.
The Vue adapter supports Vue 3.4 in strict TypeScript from `@gotipe/vue@0.1.7`.
With `@gotipe/vue@0.1.2`, use Vue 3.5.2 or later in the 3.x line. Check the installed versions
before changing dependencies. See [Headless Vue](#headless-vue) for TS2707.

For React with TypeScript, check for `@types/react` and `@types/react-dom` matching the
installed React majors. In a new app missing the tools and declarations, run
`npm install -D typescript @types/react @types/react-dom`. A starter may already include them.

The [live Solid editor](https://gotipe.com/examples/solid-notes/) runs the guide's
`Notes.tsx` component. Use the developer's package manager (`pnpm add`, `yarn add`, `bun add`) with the same
package list.

Without `@gotipe/wasm` the app still builds, Next.js included, and `engine: "auto"` falls back
to the JS engine with a console warning; `@gotipe/core` 0.1.5 and older needed the package, or
the alias under [Bundlers](#bundlers), for Next.js to build. With `@gotipe/wasm` installed and
`engine: "js"`, the page never downloads the binary.

### Starter projects and shadcn/ui

| Case | Command |
| --- | --- |
| New Next.js app with the ready editor | `npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs` |
| New Vite and React app with the ready editor | `npx degit veniameen/gotipe/examples/vite-react my-editor` |
| Existing shadcn/ui app editing Markdown files | [Inspect the item and choose an install method](#headless-react) |
| Existing shadcn/ui project that wants the ready UI | Preview the GitHub item with `npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run`. Replace `--dry-run` with `--diff` for an existing file or remove it to add a new file. |

For a new project from a ZIP, choose [Vite and React](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip)
([SHA-256](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip.sha256)) or
[Next.js](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip)
([SHA-256](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip.sha256)).
Verify the checksum before extracting into a new directory. Use Node.js 24.
Run `npm install` in the folder containing `package.json`. In `gotipe-vite-react`,
run `npm run markdown` for the file editor. In `gotipe-nextjs`, run `npm run dev`,
open `/draft`, append `1` to **Draft A** and reload the tab. Expect **Draft A1**.

The block editor item installs the eight packages of the ready UI and writes
`editor.tsx` in the configured components directory. The named export `Editor` accepts
`initialContent` (GoTipe JSON or HTML) and `onChange(editor)`. Its theme follows
a `light` or `dark` class on `<html>`.

To inspect the item before installing, run `npx shadcn@4.24.1 view veniameen/gotipe/block-editor`.
If a registry description differs, check the [locked package versions and license files](packages-and-licensing.md#licensing).

### Open and save a Markdown file in the ready React editor

[Open the file editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown)
without installing packages. Choose **Open .md** for a trusted UTF-8 file up to 1 MiB,
edit a word and select **Save a copy**. Reopen `note-copy.md` with **Open .md**.

For the keyboard shortcuts in a local project, use the [Vite starter from GitHub](https://github.com/veniameen/gotipe/tree/main/examples/vite-react#open-a-markdown-file).
If an older copy lacks the `markdown` script, use the [Vite ZIP above](#starter-projects-and-shadcnui)
or fetch the starter in an empty parent directory.

```sh
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run markdown
```

With Vite already running, append `?markdown` to the local URL. Look for **Release plan**.
Open a trusted UTF-8 `.md` file up to 1 MiB with Ctrl+O (⌘O on Mac), change one word and
press Ctrl+S (⌘S on Mac). Reopen the downloaded `note-copy.md` and compare it locally.
Keep private files outside the project. Test with disposable text before asking a reader
whether the intended change survived. Never ask for their file.

The [file handler](https://github.com/veniameen/gotipe/blob/main/examples/vite-react/src/markdown-file.tsx)
calls `page.current.flush()` at save time. It keeps the UTF-8 BOM outside the editor,
starts fresh undo history per open and disables asset previews. `host.saveAsset`
handles attachments. The application stores the document.

### Styles of the ready UI

Import both files once, before the application's own CSS:

```ts
import "@gotipe/theme/base.css"; // the document: text, headings, lists, tables, code
import "@gotipe/theme/theme.css"; // menus, panels, review cards, loading and error states
```

In Vite with TypeScript use both explicit imports. The shortcut `@gotipe/block-editor/styles`
lacks the `.css` extension and can trigger TS2882. If the explicit imports also fail, check
for `vite/client` in the app's TypeScript types or add `/// <reference types="vite/client" />`
to an included `src/vite-env.d.ts`. Check the types and build the app separately.

`@gotipe/theme/page.css` is
both in one file; `@gotipe/theme/tokens.css` holds only the `--gt-*` tokens. Change colours
and sizes by overriding `--gt-*` tokens (https://gotipe.com/docs/ui/theming.md). The views are
`view="notion" | "docs" | "modern" | "minimal"` on `BlockEditor` and `PageEditor`.

The headless adapters ship no CSS. `EditorContent` renders semantic HTML inside
`.gotipe-content`, with `data-block-id` and `data-block-type` on every block. Import styles from
`@gotipe/theme` or use the app’s own CSS.

## Examples

All of these run on the JS engine and need no WebAssembly setup.

### Ready React editor

```tsx title="Editor.tsx"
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

`BlockEditor` shows a loading skeleton while `editor` is `null`. It has no read-only prop:
create the editor with `editable: false` or call `editor.setEditable(false)`. Other props
(`view`, `header` with `PageHead`, `highlight`, `showSlashMenu`, `showBlockToolbar`,
`showBubbleMenu`, `errorToast`, `media`, …) are in https://gotipe.com/docs/ui/block-editor.md.

### Markdown file in React

```tsx title="Page.tsx"
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";
import { PageEditor } from "@gotipe/block-editor";
import { useState } from "react";

export function Page() {
  const [markdown, setMarkdown] = useState("# Release notes\n\nStart writing.\n");
  return <PageEditor markdown={markdown} onChange={setMarkdown} />;
}
```

`PageEditor` creates its own editor. `onChange` receives the whole file at most once per
animation frame; debounce saving, and call `ref.current.flush()` (type `PageEditorHandle`)
before a save. Untouched blocks keep their original bytes. Its extensions are fixed
(`pageExtensions()`); toggles, columns, embeds and math are not among them. Props such as
`host`, `readOnly`, `locale`, `titlePlaceholder` and `review` are in
https://gotipe.com/docs/ui/page-editor.md.

### Headless React

For an existing React TypeScript app, keep its React dependencies and entry point.
In an initialized shadcn/ui project, read the MIT component from GitHub.
These commands work even when the project has no `@gotipe` registry configured.

```sh
npx shadcn@4.24.1 view veniameen/gotipe/markdown-file
npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --dry-run
```

Check [the editable paragraph and undo behavior](#the-first-edit-in-an-empty-file)
for blank notes and files with only front matter. The preview should show
`markdown-file.tsx` under `aliases.components` and the three MIT packages below.
For a new file, repeat the add command without `--dry-run` to install. This
leaves registry settings alone. If the preview says `overwrite`, inspect
`npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --diff` locally.
Merge the needed changes by hand and install only missing dependencies.

With shadcn MCP, call `view_items_in_registries` with
`items: ["veniameen/gotipe/markdown-file"]`. This works even if
`@gotipe/markdown-file` returns `NOT_CONFIGURED`. The 4.24.1 MCP response omits
the TSX and can match across revisions. Read the source in `files[0].content` of
the item returned by the CLI's `view` command. For an older copy from the
[website registry](https://gotipe.com/r/markdown-file.json), compare that field
in both versions. Use the reviewed GitHub version if the site lacks a fix.
Configure [MCP searches](https://gotipe.com/docs/getting-started/installation/#find-the-editor-with-shadcn-mcp)
separately. Install the component once.

Without the CLI, copy [the component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
and run `npm install @gotipe/core @gotipe/markdown @gotipe/react`. The item is a source
file, not an npm package. Import the named `MarkdownFile` from the local module.

Pass a stable `fileId`, the loaded `source` string and an `onSave(fileId, text)` callback
in a client component. Wait for the selected file's contents before mounting. Empty
text is valid. Update the host's copy in the callback. A new string for the same ID
does not overwrite the draft. Resolve outstanding edits before remounting for an
external revision. See the [two-file host example](https://github.com/veniameen/gotipe-react-markdown-example#use-markdownfile-in-your-react-app).

To test switching files with YAML front matter, follow the
[two-note example](https://gotipe.com/docs/frameworks/react.md). In that Vite project,
`src/main.tsx` mounts `App`, `src/App.tsx` owns the two strings, and `src/MarkdownFile.tsx`
keeps the active file's source snapshot. The React key is the file ID. Switching files
mounts a new editor and starts a fresh undo history. Use the original source and the
latest snapshot when [saving Markdown](content-and-features.md#saving-markdown-files).

The Vite starter mounts `Editor` by default and the [ready file example](#open-and-save-a-markdown-file-in-the-ready-react-editor)
at `/?markdown`. For the two-note example, replace the contents of `src/main.tsx` with
the guide's `main.tsx`. Adding `App.tsx` alone leaves the starter on screen.

#### The first edit in an empty file

`parseMarkdown("")` returns zero body blocks. A file with just a YAML header can
do the same. In both cases omit `content` when creating the editor so it starts
with an editable paragraph. When both the original and the saved snapshot have
zero blocks, use the original snapshot's text so undo restores blank lines. Compare any
local changes with the [MIT component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
before replacing an older copy.

Try two disposable notes in memory, one with `source=""` and one with the string
`"---\r\ntitle: Empty\r\n---\r\n\r\n"`. For each note, check the following.

1. Opening the note makes no `onSave` call. Insert one character, then undo.
   Compare the saved string with the original, including the final blank line.
2. Type `First`. Expect `"First\n"` for the empty file. For the other note, expect
   the original header and blank line followed by `"First\r\n"`.
3. Switch files and come back. Load the saved string and check for `First`.

For a populated note, open `Plan __today__` without a final newline. Select all,
delete and undo. Check the exact string from `onSave`. The current component
restores the original snapshot when all saved blocks match the opening IDs
and fingerprints in order. Other edits keep the latest snapshot.

#### A formatting button for HTML

Select a word and click **Bold**. Reload the page and the word returns to plain text.
This example starts with HTML and keeps edits in memory.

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

`onMouseDown` with `preventDefault` keeps the selection in the document. Images and files are
read-only until you wrap the editor in `MediaBlocksContext.Provider` with `mediaBlocks` from
`@gotipe/react/media`. `useEditorStatus(options)` returns `{ editor, error }` to show a
creation failure. Also exported: `EditorContent`, `BubbleMenu`, `FloatingMenu`,
`GoTipeI18nProvider`, `useEditorContext`.

### Headless Vue

For a custom toolbar, [try the editor](https://veniameen.github.io/gotipe-vue-headless-example/)
or [edit the toolbar in StackBlitz](https://veniameen.github.io/gotipe-vue-headless-example/stackblitz/).
The single-file component below uses the MIT adapter. The application supplies its controls and CSS.

```vue title="NotesEditor.vue"
<script setup lang="ts">
import { DefaultPreset } from "@gotipe/core/presets";
import { EditorContent, useEditor, useEditorState } from "@gotipe/vue";

const editor = useEditor({
  extensions: [DefaultPreset],
  content: "<h1>Notes</h1><p>Select a word and press Bold.</p>",
  engine: "js",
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

Select “word” and click Bold. Only the selection should become bold. The button's
`@mousedown.prevent` keeps focus in the editor until the command runs.

Run the project's `vue-tsc --noEmit` check with library checks enabled. If it reports
TS2707 on `EditorContent` with `@gotipe/vue@0.1.2`, that release's declaration passes
more type arguments than Vue 3.4 or early 3.5 accepts. Check the project's Vue version
against the [installation guidance](https://gotipe.com/docs/frameworks/vue/#install).

`useEditor` returns a `ShallowRef` that holds `null` until the editor exists; it creates the
editor in `onMounted` and destroys it in `onBeforeUnmount`. `EditorContent` has no menus, code
highlighting, table bars, resize handles or upload UI. `useEditorStatus`, `editorKey` and
`useEditorContext` are also exported.

### Svelte and Solid

`@gotipe/svelte` exports `createEditorState(options)`, a store of `{ editor, state, error }`
with `destroy()`. `@gotipe/solid` exports `useEditor`, `useEditorStatus` and
`useEditorState`. Neither has a renderer component: render `viewState.blocks` yourself, give
every block element `data-block-id` and `data-block-type`, call `editor.mount(element)` and
`editor.unmount()`, and follow the full contract in
https://gotipe.com/docs/frameworks/svelte-solid.md, which has working sketches for both.

When two Svelte components need the same document, create the store in their common
parent, pass the store to each child and register `onDestroy(() => store.destroy())`
in the parent. A child can read `$store.state` or run commands through
`$store.editor`. Svelte releases the child's `$store` subscription when the child is
removed. A child that calls `store.subscribe(fn)` itself should call the returned
unsubscribe function on cleanup. Keep one editable surface per editor: calling
`editor.mount` again detaches its previous surface. Counters and toolbars can share
the store without mounting the editor.
[Try the two-component example](https://gotipe.com/docs/frameworks/svelte-solid/#share-one-svelte-store-between-two-views).

## Editor options

`useEditor` in every adapter takes the options of `createEditor` from `@gotipe/core`, plus
`onError` for a failed creation:

| Option | Default | Notes |
| --- | --- | --- |
| `extensions` | required | Presets from `@gotipe/core/presets`: `MinimalPreset`, `DefaultPreset`, `FullPreset` (adds columns, embeds, math, files, superscript, subscript). Single extensions come from `@gotipe/core/extensions`. |
| `content` | one empty paragraph | Document JSON, or an HTML string (browser only). |
| `editable` | `true` | |
| `autofocus` | `false` | `true`, `"start"` or `"end"`. |
| `engine` | `"auto"` | `"auto"`, `"js"` or `"wasm"`. |
| `host` | `{}` | Files, links, errors; see [content and features](content-and-features.md#host). |
| `onCreate`, `onUpdate`, `onSelectionChange`, `onFocus`, `onBlur`, `onDestroy` | — | `({ editor }) => void` |

## Engines

| `engine` | Behaviour |
| --- | --- |
| `"auto"` (default) | Loads the WASM engine from `@gotipe/wasm`; if it cannot load, uses JS and logs a warning. |
| `"js"` | JS engine only; never loads WebAssembly. |
| `"wasm"` | WASM engine, or rejects with `WASM_INIT_FAILED`. |

Both engines follow one contract (same JSON, steps, UTF-16 offsets, error codes). Only
collaboration needs WASM: on JS the collaboration methods throw `COLLABORATION_UNAVAILABLE`.
Editing, Markdown, comments, suggestions, versions, AI and export work on both. Create
collaborative editors with `engine: "wasm"` so a missing module fails at creation.

| Entry | Engines |
| --- | --- |
| `@gotipe/core` | `auto`, `js`, `wasm` (imports `@gotipe/wasm` dynamically) |
| `@gotipe/core/js` | `js` only, no reference to `@gotipe/wasm`; same API |
| `@gotipe/core/server` | `js` only, no DOM needed |

### Bundlers

The WASM module fetches `gotipe_wasm_bg.wasm` with `new URL(…, import.meta.url)`, so the
bundler must emit it as an asset. Vite does in production builds; for the dev server:

```ts title="vite.config.ts"
import { defineConfig } from "vite";

export default defineConfig({
  optimizeDeps: { exclude: ["@gotipe/wasm"] },
});
```

For a bundle without WebAssembly (and a CSP without `'wasm-unsafe-eval'`), alias the exact
specifier; subpaths such as `@gotipe/core/presets` stay as they are:

```ts title="vite.config.ts"
import { defineConfig } from "vite";

export default defineConfig({
  resolve: { alias: [{ find: /^@gotipe\/core$/, replacement: "@gotipe/core/js" }] },
});
```

In Next.js, set the alias for both of its bundlers. Without `@gotipe/wasm` installed it also
removes the warning `next build --webpack` lists for the missing optional package:

```ts title="next.config.ts"
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { resolveAlias: { "@gotipe/core": "@gotipe/core/js" } },
  webpack(config) {
    config.resolve.alias = { ...config.resolve.alias, "@gotipe/core$": "@gotipe/core/js" };
    return config;
  },
};

export default nextConfig;
```

If the bundler cannot emit the asset, or the binary lives on a CDN, use
`createEditorWithLoader(options, loader)` from `@gotipe/core` (see the engines page).

Other checks: serve `.wasm` as `application/wasm`; under a CSP the WASM engine needs
`'wasm-unsafe-eval'` in `script-src` and the binary's URL in `connect-src`
(https://gotipe.com/docs/resources/security.md).

### Server rendering

- The adapters create the editor after mount, so a server render outputs no document: React
  `Editor` renders nothing, `BlockEditor` its skeleton, Vue an empty `.gotipe-content`, the
  Svelte store stays empty. To serve content as HTML, render it with `renderToHtml` from
  `@gotipe/core/server` and let the client editor replace it.
- The packages carry no `"use client"` directive. In a framework with React Server
  Components, import them from a client component.
- In Node, `@gotipe/core` runs the WASM engine without a custom loader (the `node` export
  condition of `@gotipe/wasm` reads the binary). Pass documents as JSON: HTML import needs
  the browser's `DOMParser`.
