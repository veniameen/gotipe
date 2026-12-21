---
title: Svelte and Solid
description: Type in a Svelte 5 or SolidJS editor and undo one letter. Check how the renderer keeps text formatting and how two Svelte components share a store.
packages: ["@gotipe/svelte", "@gotipe/solid"]
license: MIT
---

`@gotipe/svelte` and `@gotipe/solid` own the editor's lifecycle and give you its state.
They have no renderer component: you render the blocks and mount the editor on your
element. Commands, events, Markdown and export are the same core API as everywhere else.

[Type in a Svelte editor](#typing-and-undo-in-a-svelte-5-rich-text-editor) to check
that undo preserves formatting. To inspect subscriptions instead,
[try the Svelte store example](https://veniameen.github.io/gotipe-svelte-store-example/)
or [run its source locally](https://github.com/veniameen/gotipe-svelte-store-example).
It compares a captured `editor` value with a live subscription and shows
[how two Svelte views share a store](#share-one-svelte-store-between-two-views).
You can also replace the document, remove the owner and recover from a creation error.
The example uses the MIT core and Svelte adapter.

[Try the Solid editor](https://gotipe.com/examples/solid-notes/) or
[run it locally with Vite](#run-a-solidjs-editor-in-vite-and-test-undo).
Both use the `Notes.tsx` component shown under
[Render the document yourself](#render-the-document-yourself).

## Install

```sh tab="Svelte"
npm install @gotipe/core @gotipe/svelte svelte
```

```sh tab="Solid"
npm install @gotipe/core @gotipe/solid "solid-js@^1.8.0"
```

Use Svelte 5 or newer. For Solid, use version 1.8 or later in the 1.x series.
The Solid adapter imports the 1.x lifecycle hook `onMount`.

## API

Svelte has one function, `createEditorState(options)`. It takes the `createEditor` options
and `onError`.

`options` and `options.extensions` are required. `options.engine` is optional and defaults
to `"auto"`: it tries the WASM loader and uses JS if the loader is unavailable or fails.
`engine: "js"` skips WASM loading; `engine: "wasm"` reports `WASM_INIT_FAILED` if the loader
is unavailable or fails, instead of falling back. `onError` is optional.

It returns a store:

| Member | Description |
|---|---|
| `subscribe(fn)` | Calls `fn({ editor, state, error })` at once and after every change; returns an unsubscribe function. Works with `$store`. |
| `editor` | The `GoTipeEditor`, or `null` before it exists, after `destroy()` and when creation failed. |
| `state` | The latest `ViewState`, or `undefined`. |
| `error` | Why the editor could not be created, or `null`. |
| `destroy()` | Destroys the editor and tells subscribers `{ editor: null, state: undefined, error }`. |

`createEditorState` starts the editor in the browser. During server rendering the store stays
empty, with `editor` and `error` both `null`. The component that creates the store calls
`store.destroy()` when it goes away. A child that receives the store releases its subscription
when the child goes away. If editor creation finishes after `destroy()`, the adapter destroys
that editor too.

When the editor cannot be created, for example `WASM_INIT_FAILED` with `engine: "wasm"` or
`VALIDATION_ERROR` for a JSON document the schema rejects, the store sets `error`, tells its
subscribers and passes the failure to `onError(error)` once; without `onError`, it logs the
failure to the console. `error` is an `Error`; a `GoTipeError` also has a `code`. A creation
that fails after `destroy()` reports nothing.

`onError` reports only the creation. Errors of a working editor, such as a failed upload,
a blocked link or a paste that does not fit, go to `host.onError` and the `error` event; see
[Errors](/docs/concepts/host#errors).

```svelte title="EditorError.svelte"
<script lang="ts">
  import { DefaultPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onDestroy } from "svelte";

  const store = createEditorState({
    extensions: [DefaultPreset],
    engine: "wasm",
    onError: (error) => console.warn("The editor is unavailable:", error.message),
  });
  onDestroy(() => store.destroy());
</script>

{#if $store.error}
  <p role="alert">The editor could not start: {$store.error.message}</p>
{/if}
```

Solid has three hooks:

| Hook | Returns | Description |
|---|---|---|
| `useEditor(options)` | `Accessor<GoTipeEditor \| null>` | Creates the editor in `onMount` and destroys it in `onCleanup`. |
| `useEditorStatus(options)` | `{ editor, error }` | Two accessors: the same editor, and why it could not be created. |
| `useEditorState(editor, selector)` | `Accessor<T \| undefined>` | `selector(viewState)`, updated on every view change. |

`useEditor` and `useEditorStatus` take the `createEditor` options and `onError`. A failed
creation works as in Svelte: `error` becomes the failure, `onError(error)` is called once and,
without it, the failure is logged; one that fails after `onCleanup` reports nothing.

```tsx title="EditorError.tsx" tab="Solid"
import { DefaultPreset } from "@gotipe/core/presets";
import { useEditorStatus } from "@gotipe/solid";
import { Show } from "solid-js";

export function EditorError() {
  const { editor, error } = useEditorStatus({ extensions: [DefaultPreset], engine: "wasm" });
  return (
    <Show when={error()} fallback={<p>{editor() ? "Ready" : "Loading…"}</p>}>
      {(failure) => <p role="alert">The editor could not start: {failure().message}</p>}
    </Show>
  );
}
```

## Typing and undo in a Svelte 5 rich text editor

[Open the editable paragraph](https://veniameen.github.io/gotipe-svelte-store-example/typing.html).
Click after **Sv** in **Svelte** and type `x`. You should see **Svxelte**.
Press Ctrl+Z (⌘Z on Mac). The extra letter should disappear and all six letters
should stay bold.

To change the example, open **Edit the code in Svelte Playground** and select
[`Notes.svelte`](https://github.com/veniameen/gotipe-svelte-store-example/blob/222b847ff7358e54b418c7b7d042ae5007c49c03/Notes.svelte).
The component mounts a single editable surface and renders each text span.
If the word comes back in plain text, check whether the span has the `bold`
class. If it does, check that your build includes the component's CSS.

Use sample text. Reloading the demo discards edits. You can
[report your result on GitHub](https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml).
Include the browser and the word you saw before and after undo. Reports are public.

## Share one Svelte store between two views

Put these two files in the same directory and render `SharedDocument.svelte`. The parent
creates one editor and passes the store to two paragraph counters. Either counter can add a
paragraph, even while the other is hidden.

```svelte title="SharedDocument.svelte"
<script>
  import { MinimalPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onDestroy } from "svelte";
  import ParagraphCount from "./ParagraphCount.svelte";

  const store = createEditorState({
    extensions: [MinimalPreset],
    engine: "js",
    content: "<p>First paragraph.</p>",
  });
  onDestroy(() => store.destroy());

  let views = $state([
    { name: "First view", visible: true },
    { name: "Second view", visible: true },
  ]);
</script>

{#each views as view (view.name)}
  <label><input type="checkbox" bind:checked={view.visible} /> {view.name}</label>
  {#if view.visible}
    <ParagraphCount {store} name={view.name} />
  {/if}
{/each}
```

```svelte title="ParagraphCount.svelte"
<script>
  let { store, name } = $props();
  let paragraphs = $derived($store.state?.blocks.filter((block) => block.type === "paragraph").length ?? 0);
</script>

<fieldset>
  <legend>{name}</legend>
  {#if $store.error}
    <p role="alert">Could not open the document: {$store.error.message}</p>
  {:else}
    <p>Paragraphs: <output>{paragraphs}</output></p>
    <button type="button" disabled={!$store.editor}
      onclick={() => $store.editor?.chain().insertBlockAfter("paragraph").run()}>
      Add paragraph
    </button>
  {/if}
</fieldset>
```

Click **Add paragraph** to take both counts from one to two. Uncheck **First view** and add
another paragraph in **Second view**. Recheck **First view** and both counters show three.
Svelte subscribes to `$store` for each child and unsubscribes when that child disappears.
If you call `store.subscribe(fn)` yourself, keep the returned function and call it in the
child's cleanup.

These controls observe the document and issue commands. For typing, mount the editor on a
single editable surface as shown below. The [live Svelte example](https://veniameen.github.io/gotipe-svelte-store-example/)
also demonstrates explicit subscriptions. See its [owner component](https://github.com/veniameen/gotipe-svelte-store-example/blob/dd5a28f29c5307afdf3982c340a416a0efbae421/StoreExample.svelte)
and [child component](https://github.com/veniameen/gotipe-svelte-store-example/blob/dd5a28f29c5307afdf3982c340a416a0efbae421/SharedStoreView.svelte).

If the counts differ, [report the Svelte demo result on GitHub](https://github.com/veniameen/gotipe-svelte-store-example/issues/new?template=demo_result.yml).
Give the count in **Second view** just after hiding the first view and again after
adding a paragraph. The report is public. Use the example document.

## Run a SolidJS editor in Vite and test undo

[Download the SolidJS editor project for Vite (ZIP)](https://gotipe.com/examples/solid-notes/gotipe-solid-notes.zip)
and [check its SHA-256 digest](https://gotipe.com/examples/solid-notes/gotipe-solid-notes.zip.sha256).
Extract the archive, or clone the [SolidJS editor template](https://github.com/veniameen/gotipe-solid-editor-example)
into a directory named `gotipe-solid-notes`. Both include [Notes.tsx](https://github.com/veniameen/gotipe-solid-editor-example/blob/main/Notes.tsx)
and the same npm lockfile. From the parent directory, use Node.js 24 and run

```sh
cd gotipe-solid-notes
npm ci --ignore-scripts
npm run dev
```

Open the local URL printed by Vite. In **Solid**, put the caret after the **o**
and type **X**. You should see **SoXlid** in bold. Press Ctrl+Z (⌘Z on Mac).
The X should disappear and **Solid** should stay bold. Try the same edit after
the final period. This time the X should have normal weight.

**Will the rest of my Markdown stay intact?** The Solid demo keeps its paragraph
in memory. Before connecting storage, [compare two local copies](/docs/frameworks/react#check-your-own-markdown-plan)
with the offline checker. The Node.js command runs without React. Change one plain
word in the second copy and use `--expect`. Then repeat the edit in your Solid app
and reopen the saved file to check the app’s write path.

The project pins Solid 1.9.20. If your app reports a missing `onMount` export,
check `npm ls solid-js` from the app directory. The adapter uses the Solid 1.x API.
[Ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml)
with the versions and the first error line. The issue is public. Omit local paths and private code.

## Render the document yourself

In the [Solid demo](https://gotipe.com/examples/solid-notes/), put the caret
inside **Solid**, type one letter, then press Ctrl+Z (⌘Z on Mac). The paragraph
should read “Hello from **Solid**.” again with just **Solid** in bold.
[Share the undo result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Solid%20renderer%20undo).
Name the browser and say whether both the text and bold formatting returned.
The report is public. Leave out private files and credentials.

The core draws nothing. It handles input on one element and maps the browser's selection
to the document through attributes. A renderer does this:

1. Render `viewState.blocks` inside one element, call `editor.mount(element)` once it
   exists and `editor.unmount()` before it goes away. `mount` sets `contenteditable`
   itself, so do not bind that attribute.
2. Give every block element `data-block-id` and `data-block-type`. Render list items
   (`listItem`, `todoItem`) as direct children of their list element, and a task's text
   inside an element with `data-gotipe-todo-content`.
3. Inside a block element, render the block's text as text nodes and inline elements for
   marks, then its child blocks. Give buttons and other parts that are not text
   `data-gotipe-widget` and `contenteditable="false"`; if controls come before the text,
   wrap the text in an element with `data-gotipe-text-content`.
4. Render an empty block with `<br data-gotipe-trailing-break>` so the caret can enter it.
5. Re-render on each view change and keep a block's element while its id stays the same.
   When `block.renderKey` is set and changes, rebuild that block's element.

Typing goes through the model: the core cancels the browser's change, applies a
transaction and puts the caret back once your renderer has updated: as soon as it replaces
nodes or rewrites their text in the element, at the latest on the next animation frame.
Draw a change before the next event, synchronously or in a microtask, so that a key pressed
right after an edit meets the caret the edit left. Until the caret is back, typing, Enter,
Backspace and Delete act at the editor's caret; paste goes to the browser's.

Both sketches below render paragraphs with bold and italic, the schema of `MinimalPreset`:

```svelte title="Notes.svelte" tab="Svelte"
<script lang="ts">
  import type { BlockView, GoTipeEditor } from "@gotipe/core";
  import { MinimalPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onMount } from "svelte";

  let surface: HTMLDivElement;
  let editor = $state.raw<GoTipeEditor | null>(null);
  let blocks = $state.raw<BlockView[]>([]);

  onMount(() => {
    const store = createEditorState({ extensions: [MinimalPreset], content: "<p>Hello from <strong>Svelte</strong>.</p>" });
    const unsubscribe = store.subscribe((value) => {
      editor = value.editor;
      blocks = value.state?.blocks ?? [];
    });
    return () => {
      unsubscribe();
      store.destroy();
    };
  });

  $effect(() => {
    const current = editor;
    if (!current) return;
    current.mount(surface);
    return () => current.unmount();
  });

  const spans = (block: BlockView) => (Array.isArray(block.content) ? block.content.filter((span) => span.text) : []);
  const has = (marks: { type: string }[], type: string) => marks.some((mark) => mark.type === type);
</script>

<div bind:this={surface} class="notes" role="textbox" aria-multiline="true" aria-label="Notes">
  {#each blocks as block (block.renderKey ? `${block.id}:${block.renderKey}` : block.id)}
    <p data-block-id={block.id} data-block-type={block.type}>
      {#each spans(block) as span}
        <span class:bold={has(span.marks, "bold")} class:italic={has(span.marks, "italic")}>{span.text}</span>
      {:else}
        <br data-gotipe-trailing-break />
      {/each}
    </p>
  {/each}
</div>

<style>
  .notes { white-space: pre-wrap; overflow-wrap: anywhere; }
  .bold { font-weight: bold; }
  .italic { font-style: italic; }
</style>
```

```tsx title="Notes.tsx" tab="Solid"
import type { BlockView } from "@gotipe/core";
import { MinimalPreset } from "@gotipe/core/presets";
import { useEditor } from "@gotipe/solid";
import { For, createEffect, onCleanup } from "solid-js";
import { createStore, reconcile } from "solid-js/store";

function renderRow(block: BlockView) {
  const spans = Array.isArray(block.content) ? block.content : [];
  return {
    id: block.id,
    type: block.type,
    key: block.renderKey ? `${block.id}:${block.renderKey}` : block.id,
    spans: spans.filter((span) => span.text).map((span) => ({
      text: span.text,
      bold: span.marks.some((mark) => mark.type === "bold"),
      italic: span.marks.some((mark) => mark.type === "italic"),
    })),
  };
}

export function Notes() {
  const editor = useEditor({
    extensions: [MinimalPreset],
    engine: "js",
    content: "<p>Hello from <strong>Solid</strong>.</p>",
  });
  const [doc, setDoc] = createStore<{ blocks: ReturnType<typeof renderRow>[] }>({ blocks: [] });
  let surface!: HTMLDivElement;

  createEffect(() => {
    const current = editor();
    if (!current) return;
    const sync = () => setDoc("blocks", reconcile(current.getViewState().blocks.map(renderRow), { key: "key" }));
    sync();
    const off = current.on("viewStateChange", sync);
    current.mount(surface);
    onCleanup(() => {
      off();
      current.unmount();
    });
  });

  return (
    <div ref={surface} class="notes" role="textbox" aria-multiline="true" aria-label="Notes">
      <For each={doc.blocks}>
        {(block) => (
          <p data-block-id={block.id} data-block-type={block.type}>
            <For each={block.spans} fallback={<br data-gotipe-trailing-break />}>
              {(span) => (
                <span classList={{ bold: span.bold, italic: span.italic }}>{span.text}</span>
              )}
            </For>
          </p>
        )}
      </For>
    </div>
  );
}
```

In Solid, style the `.bold` and `.italic` classes in your CSS and use `useEditorState` for
toolbar state, for example `useEditorState(editor, (state) => state.toolbar.activeMarks)`.
The Solid example gives `reconcile` its own span objects. That keeps the editor's snapshots
intact when typing, undoing or redoing an edit.

For a view that never edits, skip the renderer: `editor.getHTML()` returns the document as
HTML built from its structure, with text escaped and links checked.

## Limitations

- The adapters manage lifecycle and subscriptions. Both example renderers handle
  paragraphs, bold and italic. Test typing, IME, undo, selection and paste with your own schema.
- A store whose editor could not be created does not try again: create a new store. In
  Solid, mount the component anew.
- Placeholders, review highlights, remote cursors, table controls, media UI and menus
  come with the React renderer only. With Svelte or Solid you build them from
  `block.decorations` and the core commands, or use
  [the framework-free menus](/docs/ui/menus#menus-without-a-framework).

## Related

- [React](/docs/frameworks/react) · [Vue](/docs/frameworks/vue) · [Commands](/docs/concepts/commands)
- [Document model](/docs/concepts/document-model) · [Events](/docs/concepts/events)
