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

For an existing React 18+ TypeScript app, install all three dependencies of
[the file component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx).

```sh
npm install @gotipe/core @gotipe/markdown @gotipe/react
```

Copy the file into your components directory. Projects with shadcn/ui can do both
steps with `npx shadcn@latest add https://gotipe.com/r/markdown-file.json`.
[Mount it in a client component](https://gotipe.com/docs/frameworks/react/#add-markdownfile-to-an-existing-app)
once your file has loaded. Keep the file ID stable and store the text from
`onSave(fileId, text)` in your app.

[Try the two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/)
and [inspect the React component](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/src/MarkdownFile.tsx).
It keeps a [source snapshot for each file](https://gotipe.com/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter)
to preserve the YAML front matter and line endings in both notes. The `getMarkdown()`
call above exports canonical Markdown and omits the front matter.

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
