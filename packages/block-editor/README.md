# @gotipe/block-editor

The ready React editing UI for GoTipe: `BlockEditor` with the `/` menu, block handle and drag,
formatting bubble, table and media controls and four views, and `PageEditor`, which edits a
Markdown file and gives Markdown back.

[Docs](https://gotipe.com/docs/ui/block-editor/) · [Page editor](https://gotipe.com/docs/ui/page-editor/) · [Website](https://gotipe.com) · [Repository](https://github.com/veniameen/gotipe)

Open the [Vite and React demo](https://gotipe.com/examples/vite-react/) and type `/` on a
blank line to choose a block. The [starter source](https://github.com/veniameen/gotipe/tree/main/examples/vite-react)
shows how to mount `BlockEditor` and load the theme.

## Install

```sh
npm install @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom
```

React 18 or newer. `shiki` (^1.22) is an optional peer for code highlighting through
`@gotipe/block-editor/shiki`.

## Usage

Import the styles once. Keep both `.css` extensions in Vite with TypeScript.

```ts
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";
```

If type checking reports TS2882, check that the app includes `vite/client`.
See [React with TypeScript](https://gotipe.com/docs/getting-started/installation/#react-with-typescript)
for the React declarations and Vite setup.

Create the editor with `useEditor` from `@gotipe/react` and pass it in:

```tsx
import { BlockEditor, PageHead } from "@gotipe/block-editor";
import { FullPreset } from "@gotipe/core/presets";
import { useEditor } from "@gotipe/react";
import { useState } from "react";

export function NotesEditor() {
  const editor = useEditor({
    extensions: [FullPreset],
    content: "<p>Type / to insert a block.</p>",
  });
  const [title, setTitle] = useState("Release notes");

  return (
    <BlockEditor
      editor={editor}
      view="notion"
      showAiCommandBar={false}
      header={
        <PageHead title={title} onTitleChange={setTitle} onTitleEnter={() => editor?.focus("start")} />
      }
    />
  );
}
```

For a Markdown file, `PageEditor` creates its own editor. An unchanged file comes back byte
for byte. After an edit, unchanged blocks keep their source bytes where the surrounding Markdown
allows it. Removing a paragraph between a list and indented code can make the editor add a code
fence to keep the code outside the list. See the [Markdown serialization limits](https://gotipe.com/docs/conversion/markdown/#limits).

```tsx
import { PageEditor } from "@gotipe/block-editor";
import { useState } from "react";

export function Page() {
  const [markdown, setMarkdown] = useState("# Release notes\n\nStart writing.\n");
  return <PageEditor markdown={markdown} onChange={setMarkdown} />;
}
```

The example above holds the text in memory. To [open a local file and download a copy](https://github.com/veniameen/gotipe/tree/main/examples/vite-react#open-a-markdown-file),
run `npm run markdown` in the installed GitHub starter. [The save handler](https://github.com/veniameen/gotipe/blob/main/examples/vite-react/src/markdown-file.tsx)
reads `ref.current.flush()` before the next frame. The host writes the Markdown.
`host.saveAsset` stores attachments separately.

- `BlockEditor`: `editor`, `view` (`"notion"`, `"docs"`, `"modern"`, `"minimal"`), `header`,
  `highlight`, `showSlashMenu`, `showBlockToolbar`, `showBubbleMenu`, `showThemeToggle` and more.
- `PageEditor`: `markdown`, `onChange`, `locale`, `titlePlaceholder`, `view`, and a review layer
  for suggestions and comments.
- Parts for your own layout: `SlashMenu`, `BlockToolbar`, `FixedToolbar`, `FindBar`,
  `CommentSidebar`, `VersionHistory`, `ThemeToggle`.
- UI strings in English and Russian: `blockEditorEn`, `blockEditorRu`, `withBlockEditorStrings`.

## License

[MIT](https://github.com/veniameen/gotipe/blob/main/packages/block-editor/LICENSE) from version 0.1.7.
Free for personal and commercial use. Keep the copyright and permission notice
with copies or substantial portions of the software. For earlier versions, see
the license in the installed package.
