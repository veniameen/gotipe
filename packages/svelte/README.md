# @gotipe/svelte

The Svelte 5 adapter for GoTipe: a store that creates a GoTipe editor and follows its state.
It has no renderer component: you render the blocks and mount the editor on your element.

[Docs](https://gotipe.com/docs/frameworks/svelte-solid/) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

In the [live Svelte store demo](https://veniameen.github.io/gotipe-svelte-store-example/),
click **Replace with two paragraphs** and watch the paragraph count change. The
[source](https://github.com/veniameen/gotipe-svelte-store-example) shows how two views
subscribe to the same editor store.

## Install

```sh
npm install @gotipe/core @gotipe/svelte svelte
```

Svelte 5 or newer.

## Usage

Save this as `ParagraphCount.svelte` and render it in your app. Click **Add paragraph**
once. The count should change from 1 to 2 as the store receives the new editor state.

```svelte
<script lang="ts">
  import { MinimalPreset } from "@gotipe/core/presets";
  import { createEditorState } from "@gotipe/svelte";
  import { onDestroy } from "svelte";

  const store = createEditorState({
    extensions: [MinimalPreset],
    engine: "js",
    content: "<p>First paragraph.</p>",
    onError: (error) => console.warn("The editor is unavailable:", error.message),
  });
  onDestroy(() => store.destroy());

  const paragraphs = $derived(
    $store.state?.blocks.filter((block) => block.type === "paragraph").length ?? 0
  );
</script>

{#if $store.error}
  <p role="alert">The editor could not start: {$store.error.message}</p>
{:else if !$store.editor}
  <p>Loading editor…</p>
{:else}
  <p>Paragraphs: <output>{paragraphs}</output></p>
  <button type="button" onclick={() => $store.editor?.chain().insertBlockAfter("paragraph").run()}>
    Add paragraph
  </button>
{/if}
```

Svelte subscribes to `$store` and unsubscribes when the component unmounts. The component
owns the editor and destroys it in `onDestroy`. To keep one editor alive when a child closes,
[create the store in a shared parent](https://gotipe.com/docs/frameworks/svelte-solid/#share-one-svelte-store-between-two-views).

`createEditorState(options)` takes the options of `createEditor` from `@gotipe/core` and
`onError`.

`options` and `options.extensions` are required. `options.engine` is optional and defaults
to `"auto"`: it tries the WASM loader and uses JS if the loader is unavailable or fails.
`engine: "js"` skips WASM loading; `engine: "wasm"` reports `WASM_INIT_FAILED` if the loader
is unavailable or fails, instead of falling back. `onError` is optional.

It creates the editor only in the browser and returns a store:

- `subscribe(fn)`: calls `fn({ editor, state, error })` at once and after every change; works
  with `$store`.
- `editor`: the `GoTipeEditor`, or `null` before it exists and after `destroy()`.
- `state`: the latest `ViewState` (blocks, selection, toolbar state).
- `error`: why the editor could not be created, or `null`.
- `destroy()`: destroys the editor.

To draw the document, render `state.blocks` with `data-block-id` and `data-block-type` and call
`editor.mount(element)`; the renderer contract and a full example are in the
[docs](https://gotipe.com/docs/frameworks/svelte-solid/#render-the-document-yourself).

## License

MIT. See [LICENSE](https://github.com/veniameen/gotipe/blob/main/packages/svelte/LICENSE).
