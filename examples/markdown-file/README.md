# Edit a Markdown file in your React app

[Try the two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/).
The component here uses the MIT editor, Markdown codec and React adapter. You supply
the controls and the place to save the text. No theme or commercial UI is required.

## Add the component

In a React TypeScript project initialized with shadcn/ui, review the
[registry item](https://gotipe.com/r/markdown-file.json) and run the following command.

```sh
npx shadcn@latest add https://gotipe.com/r/markdown-file.json
```

With the default alias, this creates `components/markdown-file.tsx`. If you already have
a file at that path, review the changes before replacing it.

Without shadcn/ui, copy [markdown-file.tsx](markdown-file.tsx) into your components
directory and run `npm install @gotipe/core @gotipe/markdown @gotipe/react` in your app.
The accompanying package manifest is for checking this component in isolation.
Run `npm install` and `npm run build` here to check the types.

## Open a file

[Mount the component](https://gotipe.com/docs/frameworks/react/#add-markdownfile-to-an-existing-app)
in a client component. Keep your app's entry point. Once the source for the selected file
is available, pass these three props.

| Prop | Meaning |
| --- | --- |
| `fileId` | Stable ID of the open file. Switching IDs creates a new editor and undo history. |
| `source` | Initial Markdown string, including any front matter. An empty string opens an empty file. |
| `onSave(fileId, text)` | Update the host's copy of this file after each edit. The component never writes to disk. |

Changing `source` for the same file ID leaves the current draft in place.
For a new external revision, resolve unsaved edits before remounting with a different
React key. Keep unrelated file reads and delayed writes out of the active draft.
See [how to reload a snapshot](https://gotipe.com/docs/conversion/markdown/#external-changes).

This example is [MIT licensed](../../LICENSE-MIT).
