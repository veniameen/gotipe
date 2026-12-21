---
title: Collaboration
description: Sync editors with GoTipe's CRDT and reopen a shared Markdown file after offline edits. Check which bytes survive a save and what each client must keep.
packages: ["@gotipe/collaboration", "@gotipe/core", "@gotipe/wasm"]
license: MIT
---

Several people can edit one document at the same time. Each editor holds a replica of
GoTipe's own CRDT, `gotipe-crdt`, which is written in Rust and runs in the browser as
WebAssembly. Replicas exchange operations instead of document copies and reach the same
content whatever order the operations arrive in. `@gotipe/collaboration` carries the
operations to GoTipe Cloud over a WebSocket and shows who else is in the document.

```demo
collaboration
```

Try typing in both editors above, then undo your last change in the first editor.
The demo connects two replicas in this tab with a local bridge.
[Run the same undo check in a React project](/docs/collaboration/provider#sync-two-react-editors-without-a-server)
with the MIT packages and no sync server.

## How it works

- Every character and every block has a stable identity. An operation names the
  identities it changes, never a numeric offset, so a concurrent edit elsewhere does not
  move it.
- A deleted character stays behind as a tombstone, so an insertion next to it still finds
  its place when the deletion arrives first.
- An operation ID is a Lamport counter plus the `peerId` of the replica that made it. A
  repeated operation changes nothing. A different operation under an existing ID fails the
  whole update, and nothing from that update is applied.
- An update is a set of operations. Updates are replay-safe: you can apply one more than
  once and in any order. The full state adds the baseline document to every operation; an
  edit travels as its new operations only.
- Marks keep the order they were applied in, on every replica: `italic` then `bold` is the
  same JSON and the same HTML nesting for everyone, and undo restores it.
- All replicas start from the same baseline. A replica that already has operations rejects
  a full state built on a different baseline. Replacing the content over REST starts a new
  baseline, and every open editor must load the document again (see
  [When the document is replaced](/docs/collaboration/provider#when-the-document-is-replaced)).
- Undo and redo stay per replica: undo reverts your own operations and keeps everyone
  else's. Turning collaboration on clears the undo history.

## What is shared

Shared through updates:

- Blocks, text, marks and attributes, including nesting, moves, splits and merges.
- Images and files as references in their attributes (`src` of an image, `url` of a file).
  The file itself stays where your [host](/docs/concepts/host) saved it, so every client
  must be able to load it.

Shared through awareness, checked and relayed by the server, never stored:

- Each peer's name, color, avatar, caret, and a selection inside one block.

Not shared, each client keeps its own:

- Undo history, focus, scroll position and read-only state.
- Comments, suggestions and versions. Their managers keep records in memory; your app
  stores and shares them (see [Comments](/docs/review/comments)).
- AI results: proofreading suggestions, review comments and ghost text.
- Decorations, including the review layer of `PageEditor`.

## Requirements

- **The WASM engine.** Create the editor with `engine: "wasm"`. The JS engine has no CRDT,
  and `enableCollaboration()` throws a `GoTipeError` with the code
  `COLLABORATION_UNAVAILABLE`. The default `engine: "auto"` falls back to JS when WASM
  fails to load; `"wasm"` fails with `WASM_INIT_FAILED` instead. See
  [Engines](/docs/getting-started/engines).
- **`@gotipe/wasm`**, an optional peer of `@gotipe/core`, and a CSP that allows WebAssembly.
- **One baseline.** Every replica starts from the same document with the same block IDs.

`PageEditor` always runs on the JS engine, so it cannot join a CRDT session. Use
`BlockEditor` or a headless editor. `PageEditor` can show cursors that your app supplies in
its [review layer](/docs/review/model-edits).

## Install

```sh
npm install @gotipe/core @gotipe/wasm @gotipe/collaboration
```

## Reopen a collaborative Markdown file

Two editors can agree on every word and still lose the YAML front matter on save.
For a shared Markdown file, keep the source snapshot alongside the CRDT state.
The snapshot holds details such as CRLF line endings that the operations alone cannot restore.

Try this with Node.js 24. Save [reopen-collaborative-markdown.mjs](https://gotipe.com/examples/reopen-collaborative-markdown.mjs)
in an empty directory and run the following commands.

```sh
npm init -y
npm install --save-exact @gotipe/core@0.1.6 @gotipe/markdown@0.1.3 @gotipe/wasm@0.1.2 @gotipe/collaboration@0.1.1
node reopen-collaborative-markdown.mjs
```

Alice and Bob edit separate paragraphs in a 71-byte note. A third process restores
Bob's update, Alice's update and Bob's update again. The result is 75 bytes. A fourth
process reopens that revision and appends a space and a check mark. The result is
79 bytes. The example compares the full UTF-8 output on both saves. It passes JSON
between processes and never writes to disk.

It also tries three invalid saves. A snapshot from the wrong file, a stale revision
and a snapshot whose source text differs from the stored text all fail before the
example commits a change.

### Merge two Markdown drafts offline

Can a teammate change the release date while an agent changes the reviewer?
Check these concurrent Markdown edits locally with Node.js 24.
[Download the two drafts example (ZIP)](https://gotipe.com/examples/gotipe-two-drafts.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/gotipe-two-drafts.zip.sha256).
Extract the whole ZIP into a fresh folder. All four packages are included.
You can disconnect now.

Use the original and two copies made from it. Each must be UTF-8 and at most 64 KiB.

1. In the first copy, change one plain paragraph, for example `Ship Friday.` to `Ship Monday.`
2. In the second copy, change a different paragraph, for example `Sam reviews.` to `Jo reviews.`
3. Keep each paragraph on one line, with a blank line between paragraphs.
   Leave the YAML header, formatting, line endings and final newline as they were.

Open a terminal in `gotipe-two-drafts`. Replace the paths below, original first.

```sh
node reopen-collaborative-markdown.mjs --merge "../PLAN.md" "../DATE.md" "../REVIEW.md"
```

The check leaves your files alone and produces no merged file. Each peer starts
from the same document. GoTipe replaces one paragraph per peer, delivers the updates
in both orders and repeats the first update each time. A fresh process reopens
each result from the saved operations and source snapshot.

- **PASS** means both results matched the two replacements byte for byte, including
  after reopening. Check that you picked the intended paragraphs in your local diff.
- **SKIP** means the check could not run. If both copies changed the same paragraph,
  review the conflict yourself. For a list, heading or formatted paragraph, try two
  plain paragraphs first.
- **REVIEW** means the check could not verify the result. Compare each copy with
  the original locally before deciding what to keep.

To try the supplied files first, run this from the same directory.

```sh
node reopen-collaborative-markdown.mjs --merge samples/PLAN.md samples/DATE.md samples/REVIEW.md
```

Expect **PASS**. In `samples/EXPECTED.md`, the release moved to Monday and Jo is
the reviewer. The header still says `review: Friday`. Does that date still make sense?

[Ask about your own edit](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Say which changes you needed to keep and whether they survived reopening.
The discussion is public. Omit file names, paths and private text.

### Save a shared Markdown file in your app

For co-editing in React, use a headless editor or `BlockEditor` with `engine: "wasm"`.
When saving Markdown after offline edits, keep the file and its snapshot in sync.

1. Parse the file once with `parseMarkdown`. Give every replica the same baseline,
   including block IDs. Store the file ID, revision and source snapshot together.
2. Restore the [saved operations](/docs/collaboration/offline#keep-edits-across-reloads)
   against that baseline and generation. Check that the snapshot belongs to the file
   and revision you loaded. The demo also compares the source text before saving.
3. Call `serializeMarkdown(editor.getJSON(), snapshot)`. Commit the text and the
   returned snapshot together only if the stored revision still matches. If another
   writer got there first, reload and reconcile before retrying.

Your app owns these checks. The serializer cannot tell which file you meant to save.
[Compare the same edit with and without a snapshot](https://gotipe.com/compare/#can-two-editors-preserve-the-original-markdown).
Moving a block can still [change the syntax of its neighbour](/docs/conversion/markdown#when-unchanged-code-needs-a-fence).

## Connect to GoTipe Cloud

Load the document over REST, create the editor from its baseline, then connect a provider.
`connect()` replays the stored updates, so connect before you mount the editor and nobody
types into an outdated replica.

```ts title="open-document.ts"
import { CollaborationProvider, type CollaborationState } from "@gotipe/collaboration";
import { createEditor } from "@gotipe/core";
import { FullPreset } from "@gotipe/core/presets";

export async function openDocument(options: {
  apiUrl: string; // https://api.example.com
  wsUrl: string; // wss://sync.example.com/sync
  documentId: string;
  getToken: () => Promise<string>;
  element: HTMLElement;
}) {
  const response = await fetch(
    `${options.apiUrl}/v1/documents/${encodeURIComponent(options.documentId)}`,
    { headers: { Authorization: `Bearer ${await options.getToken()}` } },
  );
  if (!response.ok) throw new Error(`Document load failed: ${response.status}`);
  const initialState: CollaborationState = (await response.json()).collaboration_state;

  const editor = await createEditor({
    engine: "wasm",
    content: initialState.baseline,
    extensions: [FullPreset],
  });
  const provider = new CollaborationProvider({
    documentId: options.documentId,
    wsUrl: options.wsUrl,
    initialState,
    token: options.getToken,
    user: { name: "Alice", color: "#3264ab" },
    onError: (error) => console.warn(error.message),
  });
  provider.connect(editor);
  editor.mount(options.element);
  return { editor, provider };
}
```

The host must also render the document in `element`. For React, let
[`Editor` mount and render the blocks](/docs/collaboration/provider#sync-two-react-editors-without-a-server) instead of calling
`editor.mount` yourself. Call `provider.destroy()` and `editor.destroy()` when the view closes.
[Provider](/docs/collaboration/provider) lists every option and event.

## Architecture with GoTipe Cloud

1. **Load.** `GET /v1/documents/{id}` returns the rendered `content` and
   `collaboration_state: { baseline, updates, generation }`. Rendered content has no CRDT
   identities, so it cannot serve as a baseline. `generation` is Cloud's name for this
   baseline.
2. **Replay.** You create the editor from `baseline`; the provider applies every stored
   update before input.
3. **Connect.** The provider opens a WebSocket to the sync endpoint (`/sync`, port 8081 by
   default) with the subprotocol `gotipe.v2` and the `generation`. Cloud checks the token,
   the `documents:write` scope and editor access before the upgrade.
4. **Handshake.** Cloud refuses a generation the document no longer has; otherwise it
   sends the current state. The provider merges it, works out what the server lacks and
   reports `connected`.
5. **Edit.** Local changes are sent as their operations alone, the ones the server has not
   confirmed, in frames of at most 512 KiB however large the document is, and only whole
   transactions; a larger transaction goes in parts that Cloud saves together. Cloud
   validates a frame, writes it to PostgreSQL, confirms it with an ACK and forwards it to
   the other peers of the document.
6. **Read.** REST reads and exports run the baseline plus every stored update through the
   same Rust engine. Cloud merges a document's stored updates into one record as they
   accumulate.

Frames are binary: one type byte followed by a UTF-8 JSON payload.
[Realtime](/docs/cloud/realtime) describes each frame.

## Your own transport

`CollaborationProvider` speaks the GoTipe Cloud protocol. For any other transport, use the
editor's collaboration methods directly:

| Method | Description |
| --- | --- |
| `enableCollaboration(peerId)` | Starts a replica at the current document. The peer ID cannot change afterwards. |
| `getCollaborationUpdate()` | Returns the full state, the baseline and every operation, as UTF-8 JSON bytes. Reading it does not drain it. |
| `getCollaborationUpdate({ after, maxBytes? })` | Returns only this replica's operations after the Lamport clock `after`, oldest first, without the baseline. `remaining` in the result counts the later ones that `maxBytes` left out. |
| `getCollaborationUpdate({ missingFrom })` | Takes a peer's full state and returns the operations it lacks, except this replica's own after `acknowledged`, the newest of them in that state. |
| `receiveCollaborationUpdate(bytes)` | Merges an update atomically. Emits `update`, never `transaction`. |

A transport that confirms what it delivered can send `{ after }` updates: remember the
clock of the last operation the other side confirmed and ask for the operations after it.
Operations of one replica are confirmed in order, so that one number is enough. Without
confirmations, send the full state: it is larger and always safe.

This example keeps the tabs of one browser in sync with `BroadcastChannel`. Every tab must
create its editor from the same baseline.

```ts title="tab-sync.ts"
import { type GoTipeEditor, createId } from "@gotipe/core";

export function syncTabs(editor: GoTipeEditor, documentId: string): () => void {
  const channel = new BroadcastChannel(`gotipe:${documentId}`);
  let receiving = false;
  const publish = () => channel.postMessage(editor.getCollaborationUpdate());
  editor.enableCollaboration(createId());
  const stop = editor.on("update", () => {
    // Do not send back an update that just arrived.
    if (!receiving) publish();
  });
  channel.onmessage = (event: MessageEvent<Uint8Array | "sync">) => {
    if (event.data === "sync") return publish();
    receiving = true;
    try {
      editor.receiveCollaborationUpdate(event.data);
    } finally {
      receiving = false;
    }
  };
  channel.postMessage("sync"); // ask the open tabs for their state
  return () => {
    stop();
    channel.close();
  };
}
```

## Limitations

- Collaboration needs the WASM engine. `PageEditor` and editors created from
  `@gotipe/core/js` cannot join a session.
- GoTipe Cloud accepts sync connections only from users with editor access. Viewers can
  read the document over REST but cannot follow edits live.
- Comments, suggestions and versions are not part of the replicated document.
- An edit that arrives during IME composition is not merged with the composed text; the
  editor reports `COMPOSITION_CONFLICT`. See
  [Offline and conflicts](/docs/collaboration/offline).

## Related

- [Collaboration provider](/docs/collaboration/provider): options, tokens, reconnects and cursors.
- [Offline and conflicts](/docs/collaboration/offline): pending edits, local copies, IME.
- [Realtime](/docs/cloud/realtime) and [Authentication](/docs/cloud/auth) in GoTipe Cloud.
- [Engines](/docs/getting-started/engines): WASM and JS.
