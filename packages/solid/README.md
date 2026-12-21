# @gotipe/solid

The Solid adapter for GoTipe: hooks that create a GoTipe editor and follow its state. It has no
renderer component: you render the blocks and mount the editor on your element.

[Docs](https://gotipe.com/docs/frameworks/svelte-solid/?utm_source=package_readme&utm_medium=referral&utm_campaign=solid_adapter_docs) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

[Try the Solid editor](https://gotipe.com/examples/solid-notes/). Edit the sample paragraph and
undo your change with Ctrl+Z (⌘Z on macOS). The demo runs the Solid component from the guide.

[Run the SolidJS editor in Vite](https://gotipe.com/docs/frameworks/svelte-solid/#run-a-solidjs-editor-in-vite-and-test-undo)
with Node.js 24. The [GitHub template](https://github.com/veniameen/gotipe-solid-editor-example)
and the downloadable ZIP include the same [renderer](https://github.com/veniameen/gotipe-solid-editor-example/blob/main/Notes.tsx) and npm lockfile.
Type inside the bold word and after the period to check which edits inherit the formatting.

## Install

```sh
npm install @gotipe/core @gotipe/solid "solid-js@^1.8.0"
```

The adapter uses the Solid 1.x lifecycle API and requires Solid 1.8 or later in that series.

## Usage

```tsx
import { DefaultPreset } from "@gotipe/core/presets";
import { useEditorStatus } from "@gotipe/solid";
import { Show } from "solid-js";

export function EditorError() {
  const { editor, error } = useEditorStatus({ extensions: [DefaultPreset], engine: "js" });
  return (
    <Show when={error()} fallback={<p>{editor() ? "Ready" : "Loading…"}</p>}>
      {(failure) => <p role="alert">The editor could not start: {failure().message}</p>}
    </Show>
  );
}
```

- `useEditor(options)`: an `Accessor<GoTipeEditor | null>`; the editor is created in `onMount`
  and destroyed in `onCleanup`.
- `useEditorStatus(options)`: `{ editor, error }`, two accessors: the same editor and why it
  could not be created.
- `useEditorState(editor, selector)`: an accessor with `selector(viewState)`, updated on every
  view change, for example `useEditorState(editor, (state) => state.toolbar.activeMarks)`.

`useEditor` and `useEditorStatus` take the options of `createEditor` from `@gotipe/core` and
`onError`. To draw the document, render `viewState.blocks` with `data-block-id` and
`data-block-type` and call `editor.mount(element)`; the renderer contract and a full example
are in the [docs](https://gotipe.com/docs/frameworks/svelte-solid/#render-the-document-yourself).

## Check an edit before connecting storage

Your app owns saving and loading. The Solid demo keeps a paragraph in memory.
To see what GoTipe would save for a Markdown file, try the
[offline checker](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
with Node.js 22, 24 or 26. Verify the [checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256),
extract the ZIP and open a terminal in `gotipe-markdown-check`. The checker
includes the editor and Markdown parser. You can disconnect now.

```sh
node scripts/check-plan.mjs samples/PLAN.md --expect samples/EDITED.md --summary
```

The sample changes “Update” to “Confirm”. Look for `PASS paragraph wording`
between two save checks. The time `16:30`, ID `0042` and table should stay
byte-for-byte identical.

For your own file, make two local copies. Change one plain word in a paragraph
in the second copy. Substitute their paths in the command, original first.
The checker replays the edit in memory, compares the saved bytes with the
edited copy and reopens the result. It leaves both files alone. A `SKIP` means
the edit is still unverified.

Once you connect storage, repeat the edit in your app and reopen the saved file.
[What survived, or where did you get stuck?](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Solid%20Markdown%20save)
Say whether you used the local check or your Solid app. Replies are public.
Omit file names, paths, private text and credentials.

## License

MIT. See [LICENSE](https://github.com/veniameen/gotipe/blob/main/packages/solid/LICENSE).
