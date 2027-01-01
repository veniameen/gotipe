# Content and features

Sources: https://gotipe.com/docs/concepts/content-formats.md,
https://gotipe.com/docs/concepts/host.md, https://gotipe.com/docs/collaboration/overview.md,
the review pages under https://gotipe.com/docs/review/, https://gotipe.com/docs/ai/overview.md
and https://gotipe.com/docs/conversion/overview.md.

## Content in and out

Store document JSON when every editor attribute and block ID matters. When the source of
truth is a Markdown file, keep the file's source snapshot alongside the document.

| Format | In | Out |
| --- | --- | --- |
| JSON | `createEditor({ content })`, `editor.setContent(doc)` | `editor.getJSON()` |
| HTML | `content: html`, `editor.setContent(html)`; browser only | `editor.getHTML()`, `serializeHtml(blocks, options)`, `renderToHtml()` |
| Existing Markdown file | `parseMarkdown(source)` from `@gotipe/markdown` returns `doc` and `snapshot` | [Save with the file's snapshot](#saving-markdown-files), or use `PageEditor` in React |
| Canonical Markdown export from editor JSON | `editor.setContent(doc)` | `editor.getMarkdown()` or `await renderToMarkdown(doc)` from `@gotipe/core/server` |
| Plain text | build paragraphs as JSON | `editor.getText()`, `renderToText()` |

- A string passed to `content` or `setContent` is always read as HTML. Parse stored JSON
  first: `editor.setContent(JSON.parse(json))`.
- `setContent(doc, { preserveSelection, addToHistory })` validates the whole document and
  throws `VALIDATION_ERROR` without changing anything. By default it clears undo history.
- Markdown the editor cannot map to blocks (HTML, footnotes, link definitions, inline images)
  parses to `markdownRaw` blocks and `mdRaw` marks. A schema without them rejects such
  documents; the content-formats page shows the `MarkdownRaw` extension to add.
- On a server, `@gotipe/core/server` exports `renderToHtml(doc, options)`,
  `renderToMarkdown(doc)`, `renderToText(doc)` and `createHeadlessEditor({ extensions })`;
  they take a document object, not a string.

### Isolate a save without editing

A GoTipe app rewrites a whole file when the user ticks one box. First check
whether the same thing happens with the editor and storage layer out of the way.
From a trusted project with `@gotipe/markdown` installed, run this in a POSIX
shell on a small UTF-8 copy. The command reads the file and prints one result.
It writes nothing and keeps any leading UTF-8 byte order mark.

```sh
node --input-type=module -e '
import { readFileSync } from "node:fs";
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";
const bytes = readFileSync(0);
const text = bytes.toString("utf8");
if (!Buffer.from(text).equals(bytes)) throw new Error("Expected UTF-8");
const { doc, snapshot } = parseMarkdown(text);
const saved = serializeMarkdown(doc, snapshot).text;
console.log(Buffer.from(saved).equals(bytes) ? "unchanged" : "changed");
' < "./original.md"
```

- **unchanged** covers only a save with no edits. In the app, compare the text
  passed to the save callback with the bytes read back from disk. If the callback
  already shows extra changes, check the selected file ID and snapshot, then
  repeat the smallest edit. If only the disk copy differs, inspect the host's
  encoding and line ending conversion.
- **changed** means the difference already appears in the parser and serializer
  pair. Record the installed package version. Reproduce it with a small synthetic
  file before sharing anything. Preserve the list markers and line endings.
- A thrown error leaves the comparison unresolved. Check the encoding, package
  and working directory before drawing a conclusion.

### Saving Markdown files

For files kept in Git, React's `PageEditor` manages the snapshot and passes updated file text
to `onChange`. In a headless integration, configure the editor with the
[Markdown schema](https://gotipe.com/docs/conversion/markdown.md#with-an-editor).
Use the function below for files with body blocks. For a blank or YAML-only file in
React, follow [the first edit example](setup.md#the-first-edit-in-an-empty-file).

Call `openMarkdownFile` for each file. The returned function reads that editor and uses that
file's snapshot. If you reuse the editor for another file, replace the previous save function.
The host writes the returned text to storage. Detach the previous save listener before
calling `setContent`. For an open file with autosave, follow the
[external reload example](https://gotipe.com/docs/conversion/markdown.md#external-changes).
It prevents the synchronous update from saving the new text with the old snapshot.

```ts
import type { GoTipeEditor } from "@gotipe/core";
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";

function openMarkdownFile(editor: GoTipeEditor, source: string) {
  const parsed = parseMarkdown(source);
  let snapshot = parsed.snapshot;
  editor.setContent(parsed.doc);

  return function toFileText() {
    const result = serializeMarkdown(editor.getJSON(), snapshot);
    snapshot = result.snapshot;
    return result.text;
  };
}
```

An unchanged file round-trips byte for byte with its snapshot. After an edit, the serializer
reuses untouched source where it still parses the same way. `editor.getMarkdown()` and
`renderToMarkdown(doc)` produce canonical Markdown from editor data and omit front matter
held in a source snapshot.

Test a text change and a change to the block structure.

- [Edit one paragraph](https://gotipe.com/docs/guides/edit-markdown-without-reformatting.md).
  Run the guide's three Node.js scripts in an empty directory. `check-edit.mjs` compares
  the entire UTF-8 output against the expected single replacement, including the byte
  order mark, front matter, list spacing and CRLF line endings.
- [Move indented code after a list](https://gotipe.com/docs/conversion/markdown.md#when-unchanged-code-needs-a-fence).
  The serializer may add a fence to keep the code out of the last list item. Run
  `node move-code.mjs` to verify that reopening the file gives a separate code block
  with the same text.

## Host

The host is how the editor reaches the application. Pass it as `createEditor({ host })` (or
`useEditor({ host })`) or as the `host` prop of `PageEditor`. Every member is optional.

```ts title="host.ts"
import { type EditorHost, GoTipeError } from "@gotipe/core";

export const host: EditorHost = {
  async saveAsset(file, { name }) {
    const body = new FormData();
    body.append("file", file, name);
    const response = await fetch("/api/assets", { method: "POST", body });
    if (!response.ok) throw new GoTipeError("ASSET_SAVE_FAILED", `Upload failed: ${response.status}`);
    const { path } = (await response.json()) as { path: string };
    return { src: path, name };
  },
  resolveAsset(src) {
    return /^[a-z][a-z0-9+.-]*:/i.test(src) ? src : `/api/assets/${encodeURIComponent(src)}`;
  },
  onError(error) {
    console.warn(error.code, error.message);
  },
};
```

| Member | Purpose |
| --- | --- |
| `saveAsset(file, { kind, name, mediaType, size })` | Store a pasted, dropped or picked file; return `{ src, name? }`. Without it, files up to 10 MiB become `data:` URLs and larger ones fail with `ASSET_TOO_LARGE`. |
| `resolveAsset(src)` | Turn a stored `src` into a URL to show; return `null` when unavailable. |
| `discardAsset(asset)` | A stored file that was then not inserted. |
| `openLink(href, { blockId, newTab, target })` | Open a link the user activated; unsafe schemes are blocked before it runs. |
| `onError(error)` | Every reported `GoTipeError` (`code`, `message`, `details`). |
| `imageSources` | Image catalogs searched in the React image dialog. |

Images must be PNG, JPEG, GIF or WebP. Calls you make (`createEditor`, `setContent`,
`dispatch`) throw; errors from user actions go to `host.onError` and the `error` event.
`BlockEditor` shows a toast unless `errorToast={false}`.

## Features

### Collaboration

Use the WASM engine for collaboration. Add the packages below if the app needs them.

```sh
npm install @gotipe/core @gotipe/wasm @gotipe/collaboration
```

#### Two editors on one page

Use `LocalCollaborationBridge` from `@gotipe/collaboration` for two in-memory peers
on the same page. Create the initial document once. Give both editors that JSON
with identical block IDs and `engine: "wasm"`. Parsing HTML separately can give the
two copies different IDs.

In React, render an `Editor` from `@gotipe/react` for each ready instance. Mounting
input handlers on empty elements leaves the documents invisible. In Vite, add
`@gotipe/wasm` to `optimizeDeps.exclude` if needed. Keep other exclusions.

Once both editors are ready, create one bridge in an effect. Call
`bridge.join(peerId, editor, { name, color })` for each editor with a distinct peer ID.
Destroy the bridge on cleanup. If a join throws, destroy the bridge before rethrowing.
The [React example](https://gotipe.com/docs/collaboration/provider.md) includes the
complete effect and renderer. Undo from each editor in turn to check that the other
peer's text survives. For separate tabs or machines, supply a transport.

#### Networked editors

`CollaborationProvider` from `@gotipe/collaboration` speaks the protocol of GoTipe Cloud, a Go
backend the application runs itself (https://gotipe.com/docs/cloud/overview.md). GoTipe does
not operate a hosted instance. The flow: load the document over Cloud's REST API, create the
editor from `collaboration_state.baseline` with `engine: "wasm"`, then connect:

```ts
const provider = new CollaborationProvider({
  documentId,
  wsUrl, // the Cloud sync endpoint, wss://…/sync
  initialState, // collaboration_state from GET /v1/documents/{id}
  token: getToken,
  user: { name: "Alice", color: "#3264ab" },
  onError: (error) => console.warn(error.message),
});
provider.connect(editor);
editor.mount(element);
// on close: provider.destroy(); editor.destroy();
```

For a custom network protocol, the editor's own methods (`enableCollaboration`, `getCollaborationUpdate`,
`receiveCollaborationUpdate`) carry updates over a transport the application writes. Every
replica must start from the same baseline. `PageEditor` and `@gotipe/core/js` cannot join a
session. Comments, suggestions and versions are not replicated. `BlockEditor` draws remote
cursors from the provider. Details: https://gotipe.com/docs/collaboration/provider.md.

For offline restore with a custom transport, save the original baseline, its generation and
the replica's collaboration updates together. Have the host check the saved generation
against the current one before replay. Create a WASM editor from the saved baseline, then
call `applyCollaborationState(editor, state, peerId)` from `@gotipe/collaboration` with a
fresh peer ID before enabling input. The helper applies the stored updates as one batch.
The [offline guide](https://gotipe.com/docs/collaboration/offline.md) shows what to save.
The [runnable Node example](https://github.com/veniameen/gotipe-collaboration-restore-example)
saves to a file and checks that two peers converge after one reopens it.

### Comments, suggestions, versions

| Package | Core API | Ready UI in `@gotipe/block-editor` |
| --- | --- | --- |
| `@gotipe/comments` | `CommentsManager`, `defineComments`, `getCommentsManager` | `CommentSidebar` |
| `@gotipe/suggestions` | `SuggestionsManager`, `defineSuggestions`, `getSuggestionsManager`; anchored edits for model output | `SuggestionToolbar`, `BlockEditor` suggestion props, `PageEditor` `review` |
| `@gotipe/versions` | `VersionsManager`, `defineVersions`, `getVersionsManager`, `compareDocuments` | `VersionHistory` |

Managers keep their records in memory; the application stores and shares them (for
versions, `exportState()` and `loadState()`). Read
https://gotipe.com/docs/review/comments.md, suggestions.md, versions.md and model-edits.md
for the options and a full example of each.

### AI

`npm install @gotipe/ai`. The application implements an `AiProvider` that calls its own
backend (or GoTipe Cloud's AI proxy); the package ships no vendor SDK. Add
`defineAi.configure({ provider })`, `defineAiContext` and `defineAiAgent` to `extensions`.
Without a provider every command fails. `BlockEditor` shows the AI controls when these
extensions are present; `@gotipe/ai-ui` has standalone React components. Read
https://gotipe.com/docs/ai/provider.md before writing a provider.

### Export

```sh
npm install @gotipe/core @gotipe/export
npm install @gotipe/export-wasm # only for PDF and DOCX
```

`@gotipe/export` exports `exportToHtml`, `exportToMarkdown`, `exportToPlainText` (synchronous)
and `exportToPdf`, `exportToDocx` (asynchronous); each takes an editor. In Node, use a
headless editor from `@gotipe/core/server`. GoTipe imports no DOCX or PDF. `@gotipe/migration`
converts other editors' JSON documents. See https://gotipe.com/docs/conversion/overview.md.

### Markdown to PDF and DOCX in Node.js

For a Markdown string, parse it once and give the resulting document to a headless
editor. Passing the string directly to `setContent` selects the HTML parser.
Install these four MIT packages in the application.

```sh
npm install @gotipe/core @gotipe/markdown @gotipe/export @gotipe/export-wasm
```

For a note without images, save this module as `render.mjs`.

```js
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToPdf } from "@gotipe/export";
import { parseMarkdown } from "@gotipe/markdown";

export async function renderNote(source) {
  const { doc } = parseMarkdown(source);
  const editor = await createHeadlessEditor({ extensions: [] });
  try {
    editor.setContent(doc);
    const pdf = await exportToPdf(editor);
    const docx = await exportToDocx(editor);
    return { pdf, docx };
  } finally {
    editor.destroy();
  }
}
```

Pass UTF-8 text to `renderNote`. Write the two returned byte arrays to separate
files and keep the original Markdown. Word can reflow the text differently from PDF.
For a logo, see the [proposal example](https://gotipe.com/docs/conversion/overview.md).
Its `resolveImage` accepts one known path and reads a fixed local file.
Never pass a document-supplied path or URL directly to a file reader or fetcher.
