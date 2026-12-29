# Edit a Markdown file in your React app

[Try the two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/).
The component here uses the MIT editor, Markdown codec and React adapter. You supply
the controls and the place to save the text. The component needs no theme or ready UI.

## Add the component

In a React TypeScript project initialized with shadcn/ui, review the
[source file](markdown-file.tsx) and run the following command from your app.
The CLI reads the [registry](../../registry.json) in this repository.

```sh
npx shadcn@latest add veniameen/gotipe/markdown-file
```

Append `--dry-run` to preview the path under `aliases.components`. If the preview
says `overwrite`, compare the files locally and merge the changes you need.

```sh
npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --diff
```

Without shadcn/ui, copy [markdown-file.tsx](markdown-file.tsx) into your components
directory and run `npm install @gotipe/core @gotipe/markdown @gotipe/react` in your app.
The accompanying package manifest is for checking this component in isolation.
Run `npm install` and `npm run build` here to check the types.

## Open a file

[Mount the component](https://github.com/veniameen/gotipe-react-markdown-example#use-markdownfile-in-your-react-app)
in a client component. Keep your app's entry point. Once the source for the selected file
is available, pass these three props.

| Prop | Meaning |
| --- | --- |
| `fileId` | Stable ID of the open file. Switching IDs creates a new editor and undo history. |
| `source` | Initial Markdown string, including any front matter. An empty string opens an empty file. |
| `onSave(fileId, text)` | Update the host's copy of this file after each edit. The component never writes to disk. |

A file with only a YAML header also opens with a place to type. Opening the file
leaves it untouched. Type a word and undo that edit to check the original string,
including blank lines after the header.

Changing `source` for the same file ID leaves the current draft in place.
For a new external revision, resolve unsaved edits before remounting with a different
React key. Keep unrelated file reads and delayed writes out of the active draft.
See [how to reload a snapshot](https://gotipe.com/docs/conversion/markdown/#external-changes).

## The first word doesn't save

Type `First` in a disposable empty note. If `onSave` fires for an existing paragraph
but stays silent here, check the component you copied. An older example passes
`content: parsed.doc` even when the file has no body blocks. A note containing
only YAML front matter can have the same problem.

Compare your file with [the current source](markdown-file.tsx) or review the
[two changes](https://github.com/veniameen/gotipe-react-markdown-example/blob/main/first-edit.patch).
Keep your app's save logic. Omit `content` when the initial body is empty so the
editor creates a paragraph. When undo takes an initially empty body back to zero
blocks, restore the original snapshot to keep the blank lines after the header.

Try again. For the empty note, expect `"First\n"` and then `""` on undo.
For the YAML note, compare the entire string after undo with the original.
Redo the edit, wait for the write and reopen the note. If the callback had the
right text but the word is gone, check the saved file below.

## Check one edit inside a formatted paragraph

Use the Markdown source `__Send__ Friday. ` with a space after the period.
Replace **Friday** with **Sunday** in the editor. Check that `onSave` receives
`__Send__ Sunday. ` with the original underscores and trailing space. When
two tasks share a label, tick the second one and check which line changed.

The component tries a single replacement at the source position of the edited
word or checkbox. It keeps that spelling only if parsing the result reproduces
the whole document, including nested block IDs, marks and attributes. Edits
that cross formatting boundaries can still rewrite the surrounding block.

## Undo changes the Markdown spelling

Open a disposable note containing `Plan __today__` with no final newline.
Select all, delete the text and undo. Compare the string in `onSave` with the
opening string. The preview looks the same if the editor writes `**today**`
or adds a newline.

Keep the opening snapshot alongside the latest one. When the saved blocks
match the opening blocks in order, ID and fingerprint, restore the opening
snapshot. For any other edit, keep the newest snapshot. See the
[component](markdown-file.tsx) before merging this change into a local copy.

## Did your app save the edit?

An editor can display the right words even if a save changed every line ending.
Try this locally once your app writes files to disk.

1. Make two copies of a Markdown file you use. Call them `expected.md` and `saved.md`.
   Keep the original untouched.
2. In a plain text editor, change one word in a paragraph of `expected.md`.
   Preserve the encoding and line endings. Make the same edit in `saved.md` through your app.
3. Wait for the write to finish. Close the document and read it again from disk.
   Check that the word survived. On macOS or Linux, compare the two files in their folder.

```sh
cmp expected.md saved.md && echo "Files match"
```

`Files match` means every byte agrees, including the YAML header and final newline.
If the files differ, compare the last `text` passed to `onSave` with the expected
text locally. If those match, check which file your app wrote and whether it
converted line endings. If the files match but the editor shows the old word,
check which revision you passed as `source` when you reopened it.

[Ask for help or share the result](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=React%20Markdown%20save).
Say what you tried in your app and what you saw after reopening. The issue is public.
Keep file contents, paths and names private.

This example is [MIT licensed](../../LICENSE-MIT). The component includes the full notice.
Keep it with the file when copying it into your project.
