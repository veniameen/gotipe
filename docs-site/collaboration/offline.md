---
title: Offline and conflicts
description: What happens to edits while the connection is down, how to keep them across reloads, and how the editor reports a remote change that interrupts IME input.
packages: ["@gotipe/collaboration", "@gotipe/core"]
license: MIT
---

A replica does not need the server to edit. Every change goes into its CRDT log first, and
the provider sends it when it can. This page covers the time in between, and the one
conflict GoTipe hands back to you instead of merging it.

## While offline

- Edits apply at once. The WASM replica keeps their operations in memory.
- `onSyncChange` reports `pendingOperations`, the operations the server has not confirmed,
  after every local edit. `saving` is `true` while an update waits for its ACK.
- Remote carets disappear: `onPeersChange` receives an empty list.
- The provider reconnects with growing delays. It merges the server's state first, then
  sends only the operations the server does not have, in order, in frames of at most
  512 KiB that never split an edit. A long offline session takes several frames, never one
  too large to accept; an edit larger than a message, such as a long paste, goes in parts
  that the server saves together or not at all.
  Edits made on both sides converge.
- After `maxReconnectAttempts` the provider reports `error` and stops trying. The edits
  stay in the editor. Call `connect(editor)` to resume, for example on the browser's
  `online` event; while the provider is still trying, `connect` does nothing.

```ts title="sync-status.ts"
import { CollaborationProvider, type CollaborationState } from "@gotipe/collaboration";
import type { GoTipeEditor } from "@gotipe/core";

export function connectWithStatus(
  editor: GoTipeEditor,
  initialState: CollaborationState,
  getToken: () => Promise<string>,
  status: HTMLElement,
): () => void {
  const provider = new CollaborationProvider({
    documentId: "doc-123",
    wsUrl: "wss://sync.example.com/sync",
    initialState,
    token: getToken,
    user: { name: "Alice", color: "#3264ab" },
    onSyncChange: ({ pendingOperations, saving }) => {
      status.textContent =
        pendingOperations === 0 ? "Saved" : saving ? "Saving…" : "Not saved yet";
    },
  });
  provider.connect(editor);
  const resume = () => provider.connect(editor);
  window.addEventListener("online", resume);
  return () => {
    window.removeEventListener("online", resume);
    provider.destroy();
  };
}
```

## Keep edits across reloads

If you also save a Markdown file, [reopen it after two offline edits](/docs/collaboration/overview#reopen-a-collaborative-markdown-file).
The local copy below restores the editor state. Your app keeps the source snapshot for
the matching file revision separately.

The provider keeps unconfirmed operations in memory only. It does not write to IndexedDB or
any other storage, so edits the server has not confirmed are lost when the tab closes,
unless your app saved them. Keep the baseline you loaded and its `generation` together
with the replica's full state.

For a small note with one local writer, save on each update. A timer can lose the last
edit if the user switches documents before it fires. Call the returned function when
you want to close the note. It retries a failed write and keeps listening on failure.

```ts title="local-copy.ts"
import type { CollaborationState } from "@gotipe/collaboration";
import type { GoTipeEditor } from "@gotipe/core";

const decoder = new TextDecoder();

export function keepLocalCopy(
  editor: GoTipeEditor,
  key: string,
  loaded: CollaborationState,
  status: HTMLElement,
): () => boolean {
  let pending = false;
  const save = () => {
    try {
      const state: CollaborationState = {
        baseline: loaded.baseline,
        generation: loaded.generation,
        // Without options: the full state, which a new replica can start from.
        updates: [decoder.decode(editor.getCollaborationUpdate())],
      };
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      pending = true;
      status.textContent = "Local save failed. Keep this note open and retry.";
      console.error("Could not save the local copy", error);
      return;
    }
    pending = false;
    status.textContent = "Saved on this device";
  };
  const stop = editor.on("update", save);
  return () => {
    if (pending) save();
    if (pending) return false;
    stop();
    return true;
  };
}

export function readLocalCopy(key: string): CollaborationState | null {
  const saved = localStorage.getItem(key);
  if (saved === null) return null;
  const state: unknown = JSON.parse(saved);
  if (
    !state || typeof state !== "object" ||
    !("baseline" in state) || !state.baseline || typeof state.baseline !== "object" ||
    Array.isArray(state.baseline) ||
    !("updates" in state) || !Array.isArray(state.updates)
  ) throw new Error("Cannot read the local copy");
  const generation = "generation" in state ? state.generation : undefined;
  if (generation !== undefined && (typeof generation !== "string" || !generation)) {
    throw new Error("Invalid local generation");
  }
  return { baseline: state.baseline, generation, updates: state.updates };
}
```

On the next start, prefer the local copy. The provider replays it, merges whatever the
server has, and at the handshake sends the restored operations the server lacks, once,
although another tab made them under another peer ID:

```ts title="start.ts"
import { CollaborationProvider, type CollaborationState } from "@gotipe/collaboration";
import { createEditor } from "@gotipe/core";
import { FullPreset } from "@gotipe/core/presets";
import { keepLocalCopy, readLocalCopy } from "./local-copy";

const documentId = "doc-123";
// Use the signed-in account and workspace IDs from your app.
const key = JSON.stringify(["gotipe", "account-1", "workspace-1", documentId]);
const status = document.querySelector<HTMLElement>("#local-save");
const root = document.querySelector<HTMLElement>("#editor");
if (!status || !root) throw new Error("Missing editor or local save status");
const getToken = async () => (await fetch("/api/gotipe-token")).text();

async function loadFromCloud(): Promise<CollaborationState> {
  const response = await fetch(`https://api.example.com/v1/documents/${documentId}`, {
    headers: { Authorization: `Bearer ${await getToken()}` },
  });
  if (!response.ok) throw new Error(`Document load failed: ${response.status}`);
  return (await response.json()).collaboration_state;
}

const initialState = readLocalCopy(key) ?? (await loadFromCloud());
const editor = await createEditor({
  engine: "wasm",
  content: initialState.baseline,
  extensions: [FullPreset],
});
const provider = new CollaborationProvider({
  documentId,
  wsUrl: "wss://sync.example.com/sync",
  initialState,
  token: getToken,
  user: { name: "Alice", color: "#3264ab" },
});
provider.connect(editor);
const closeCopy = keepLocalCopy(editor, key, initialState, status);
editor.mount(root);

export function closeDocument(): boolean {
  if (!closeCopy()) return false;
  provider.destroy();
  editor.destroy();
  return true;
}
```

Give the app a separate `#local-save` status element and an `#editor` container for the
blocks. Local success says nothing about the server's acknowledgement. If loading or
replay fails, surface the error and keep the existing copy for recovery.

Call `closeDocument()` **before** switching files. On `false`, keep this document open
and offer a retry or a way to export the work. On `true`, open the next document with
its own storage key. In [React](/docs/collaboration/provider#sync-two-react-editors-without-a-server),
check the result in the switch handler before changing the component key. An effect
cleanup runs too late to cancel the switch. Use `closeCopy()` for this check in React
and let the adapter destroy its editor on unmount.

Try this offline with two disposable notes. Add a word in the first note and switch to
the second immediately. Edit that note and reopen the first. Its new replica should
show the added word. If you undo the word before leaving, a teammate's edit should
still be there when you return.

Rules for the stored copy:

- Store the baseline you got from the server, not `editor.getJSON()`. Rendered content has
  no CRDT identities and is not a baseline.
- Let every editor get a new `peerId` (the default). Restored operations keep the IDs they
  were made with; reusing an old peer ID can create IDs that the server already holds with
  different content.
- Keep `generation` with the copy. Without it the provider falls back to the first
  protocol, whose frames repeat the baseline and cannot carry a large document.
- Each write serializes the whole log and blocks the main thread. For large documents,
  use IndexedDB, serialize writes per key and await the last commit before switching.
  Coordinate writers across tabs. Independent writes to one key can overwrite each other.
  Browser storage can be cleared or unavailable. Use it only where local copies are allowed.
- If the server's baseline changed, because the document was replaced over REST or a
  version was restored, the stored operations no longer apply. The provider stops at the
  handshake and calls `onBaselineReplaced`; drop the local copy and load the document again
  (see [When the document is replaced](/docs/collaboration/provider#when-the-document-is-replaced)).

Without a provider, `applyCollaborationState(editor, state, peerId)` performs the same
replay for a transport of your own. It applies all stored updates as one: apply them that
way in your own code too, never one by one. Restore before mounting or enabling user input.
The helper does not validate `state.generation`; your transport or host protocol must
enforce it.

Run the [MIT collaboration restore example](https://github.com/veniameen/gotipe-collaboration-restore-example)
to try this with pinned published packages in Node. It saves state to a file, reopens it
under a new peer ID and checks that two peers converge, without a browser or cloud account.
File persistence is explicit application code; the example does not implement autosave or
crash-durable storage. Local document versions can differ even when the blocks and CRDT
state agree; see [Engines](/docs/getting-started/engines#known-differences).

## Conflicts during IME input

An input method for Chinese, Japanese, Korean and many other languages keeps the text it
composes outside the document until the composition ends. When a remote update arrives in
the middle of a composition, the editor ends the composition before it changes the
document, so the model and the screen stay consistent.

The composed text is not inserted, and GoTipe does not rebase overlapping edits. It hands
the text back to you instead:

- The editor emits `error` and calls `host.onError` with a `GoTipeError` of code
  `COMPOSITION_CONFLICT`. It also emits `compositionInterrupted`.
- `error.details.text` is the interrupted text and `error.details.selection` the selection
  it was meant for. `error.details.reason` is `receiveCollaborationUpdate` for a remote
  edit, or `dispatch`, `undo`, `redo` or `setContent` when your code changed the document.
- If the person keeps typing into the interrupted composition, the error repeats with the
  longer text. Keep the latest one.

```ts title="composition-recovery.ts"
import type { GoTipeEditor } from "@gotipe/core";

export function offerLostInput(editor: GoTipeEditor, show: (text: string) => void): () => void {
  return editor.on("error", (error) => {
    if (error.code !== "COMPOSITION_CONFLICT") return;
    const text = error.details?.text;
    if (typeof text === "string" && text) show(text);
  });
}
```

Show the text with a way to copy it or insert it again. The error toast of `BlockEditor`
does not show this error. Remote carets never interrupt a composition; they update when it
ends.

## Limitations

- Unconfirmed edits live in memory. Keeping them across reloads is your app's job.
- An interrupted composition is not merged automatically.
- The client never compacts its log: `getCollaborationUpdate()` without options, and so a
  local copy, holds the baseline and every operation. Only what the provider sends is
  incremental.
- One operation larger than a sync message (1 MiB), such as a file embedded in an
  attribute as a `data:` URL, cannot be synced. The provider reports it and stops; keep
  files in [host storage](/docs/concepts/host).

## Related

- [Collaboration provider](/docs/collaboration/provider): reconnect and ACK rules.
- [Collaboration](/docs/collaboration/overview): baselines and what is shared.
- [Events](/docs/concepts/events) and [Host integration](/docs/concepts/host): `error` and
  `host.onError`.
