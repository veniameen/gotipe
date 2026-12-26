# @gotipe/react

The React adapter for GoTipe: hooks that create and observe an editor, and components that
render its document, menus and table controls. It ships no CSS; the ready
[`@gotipe/block-editor`](https://www.npmjs.com/package/@gotipe/block-editor) is built on it.

[Docs](https://gotipe.com/docs/frameworks/react/) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

## Install

```sh
npm install @gotipe/core @gotipe/react react react-dom
```

React 18 or newer. `@gotipe/i18n` comes with the adapter.

## Usage

Select a word and click **Bold**. Reload the page and the word returns to plain text.
This example starts with HTML and keeps edits in memory. For an existing Markdown file,
[use `MarkdownFile`](#edit-an-existing-markdown-file) and save the text
from `onSave(fileId, text)` in your app.

```tsx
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

`useEditor` takes the options of `createEditor` from `@gotipe/core`, reads them once and
returns `null` until the editor exists.

## Edit an existing Markdown file

[Try the two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/).
Add `1` after **Draft A**, open **b.md** and add `2` after **Draft B**.
Reopen **a.md**. You should see **Draft A1** in the editor. In the saved
Markdown below it, look for both edits and the original YAML titles, `Alpha`
and `Beta`. The demo keeps both files in memory. Refreshing resets them.

To check a private file before installing the component,
[download the offline check](https://gotipe.com/docs/frameworks/react/#check-your-own-markdown-plan).
From the extracted folder, run the included sample with Node.js 22, 24 or 26.

```sh
node scripts/check-plan.mjs samples/CHECKLIST.md --toggle 4
```

Look for three `PASS` lines. For your own plan, start by finding the task.
Replace the path below with a path to a local copy.

```sh
node scripts/check-plan.mjs "../PLAN.md" --task-lines
```

This lists line numbers without showing the task text. It makes no edit.
Check the label in the current file. A different checkbox can pass too.
For line 4 replace `--task-lines` with `--check 4` to tick the box or `--uncheck 4`
to clear it. If the box already has that state, expect `SKIP`. Use `--toggle 4` to
reverse its state. To verify an agent ticked that specific task, use the original
and the agent's copy with `--expect "../EDITED.md" --check 4 --summary`.
Substitute the original task line for 4.

The checker replays the change in memory and verifies that only the marker
changes, even after reopening. It leaves your file untouched. For a different
edit, use `--expect` with a second copy containing the change you want.

For an existing React 18+ TypeScript app, install all three dependencies of
[the file component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx).

```sh
npm install @gotipe/core @gotipe/markdown @gotipe/react
```

Copy the file into your components directory. With shadcn/ui you can combine both
steps. Preview `npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --dry-run`.
For a new file, run it again without `--dry-run`. If it says `overwrite`,
replace the flag with `--diff` to inspect and merge local changes by hand.
Import the named `MarkdownFile` from the local `markdown-file.tsx` module.

[Mount it in a client component](https://gotipe.com/docs/frameworks/react/#add-markdownfile-to-an-existing-app)
once your file has loaded. Keep `fileId` stable while typing and change it when
switching files. Store the whole string from `onSave(fileId, text)` in your app.
Pass the latest saved text as `source` when you reopen that file. Changing
`source` alone leaves the current editor open.

[The component](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/src/MarkdownFile.tsx)
passes the open file's [source snapshot](https://gotipe.com/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter)
to `serializeMarkdown` and keeps the returned snapshot for the next edit.
`editor.getMarkdown()` exports canonical Markdown without the YAML front matter.

**Did the edit reach disk?** Change one word in a copy of your own file. Wait for
your app to finish writing, then reopen the copy from disk.
[Compare the saved bytes](https://github.com/veniameen/gotipe/tree/main/examples/markdown-file#did-your-app-save-the-edit)
to catch a changed line ending even when the words look right.
[Ask for help or share what survived](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=React%20Markdown%20save)
without posting file contents, names or paths.

## API

- `useEditor`, `useEditorStatus`: create the editor with the component; `useEditorStatus`
  also returns why creation failed.
- `useEditorState(editor, selector)`: re-renders when the selected part of the view changes.
- `Editor`, `EditorContent`: the document surface, with or without context and slots.
- `BubbleMenu`, `FloatingMenu`: toolbars over a selection and beside an empty paragraph.
- `GoTipeI18nProvider`, `useGoTipeI18n`: the language of the UI strings.
- `@gotipe/react/media`: `mediaBlocks` for upload, resize, crop and captions of images and
  files, turned on with `MediaBlocksContext`.

## License

MIT. See [LICENSE](https://github.com/veniameen/gotipe/blob/main/packages/react/LICENSE).
