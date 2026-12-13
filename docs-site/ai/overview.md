---
title: AI
description: Test AI proofreading in Node.js and streaming text in a React block editor without a model key. Connect a provider, cancel requests and review edits before applying them.
packages: ["@gotipe/ai"]
license: MIT
---

`@gotipe/ai` connects the editor to a language model of your choice. An `AiProvider` can run
locally or talk to your backend or to GoTipe Cloud. The package builds the request
context from the document, runs one request at a time, checks every result against the
document it was made for, and applies it as a single undoable change. It ships no vendor
SDK. A provider returns text, proofreading edits or review comments. It cannot call tools
through this interface.

## Install

[Try the proofreading demo](/docs/ai/ui). Click **Proofread** and then **Accept current suggestion**.
The launch date changes from “to be decided” to “set on Friday”. Click in the paragraph
and undo the edit. The provider runs in the browser
and returns a fixed suggestion. You can try the same workflow in Node.js without a model,
a server or an API key.

For the headless example, install the two MIT packages in an empty directory.

```sh
npm install @gotipe/ai @gotipe/core
```

## Set up

### Proofread a paragraph in Node.js

Save the following as `proofread.mjs`. The provider looks for a repeated word in the
current block. Calling `proofread()` returns a suggestion. The document changes only
when the application applies it.

```js title="proofread.mjs"
import { AiManager } from "@gotipe/ai";
import { createEditor } from "@gotipe/core/js";
import { DefaultPreset } from "@gotipe/core/presets";

const provider = {
  name: "local-repeat",
  async *generateCompletion() { throw new Error("Proofreading only"); },
  async generateSuggestions() { return []; },
  async executeCommand() { throw new Error("Proofreading only"); },
  async proofread({ currentBlock }) {
    if (!Array.isArray(currentBlock?.content)) return [];
    const text = currentBlock.content.map(span => span.text).join("");
    const match = /\bwill will\b/.exec(text);
    if (!match) return [];
    return [{
      id: "repeat", type: "replace", blockId: currentBlock.id,
      from: match.index, to: match.index + match[0].length,
      originalText: match[0], suggestedText: "will",
    }];
  },
};

const editor = await createEditor({
  engine: "js",
  extensions: [DefaultPreset],
  content: {
    version: 1,
    blocks: [{
      id: "intro", type: "paragraph", attrs: {}, children: [],
      content: [{ text: "We will will ship.", marks: [] }],
    }],
  },
});
const ai = new AiManager(editor, { provider });
try {
  const edits = await ai.proofread();
  console.log(editor.getText());
  ai.applyProofreadSuggestions(edits);
  console.log(editor.getText());
  editor.undo();
  console.log(editor.getText());
} finally {
  ai.destroy();
  editor.destroy();
}
```

Run `node proofread.mjs`. The three lines show the paragraph before the edit, after
acceptance and after Undo.

```text
We will will ship.
We will ship.
We will will ship.
```

The range uses UTF-16 offsets within a block. If the paragraph starts with `🚀 `, the
first `will` starts at offset 6. If the text changes before acceptance, run proofreading
again to get a fresh range.

### Continue writing in React

For this example, use a Vite React project with TypeScript. The
[ready editor and theme](/docs/resources/licensing) use the GoTipe Commercial License.
The local provider below streams a fixed sentence so you can test the editor before
connecting your own service.

```sh
npm install @gotipe/ai @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom
```

Save both files in `src/`. Replace the starter's `App.tsx` with the second file.

```tsx title="writing-assistant.tsx"
"use client";

import { type AiProvider, defineAi, defineAiContext } from "@gotipe/ai";
import { BlockEditor } from "@gotipe/block-editor";
import { DefaultPreset } from "@gotipe/core/presets";
import { useEditor } from "@gotipe/react";

const localProvider: AiProvider = {
  name: "local-continuation",
  async *generateCompletion() {
    yield "Next week ";
    yield "we open the beta.";
  },
  async generateSuggestions() { return []; },
  async executeCommand() { throw new Error("This example only continues writing."); },
};

export function WritingAssistant() {
  const editor = useEditor({
    engine: "js",
    content: "<p>Today we tested the first build.</p>",
    extensions: [
      DefaultPreset,
      defineAi.configure({ provider: localProvider }),
      defineAiContext,
    ],
  });
  return (
    <>
      <button
        type="button"
        disabled={!editor}
        onClick={() => editor?.emit("executeAiCommand", { commandId: "continueWriting" })}
      >
        Continue writing
      </button>
      <BlockEditor editor={editor} showAiCommandBar={false} />
    </>
  );
}
```

```tsx title="App.tsx"
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";
export { WritingAssistant as default } from "./writing-assistant";
```

Run `npm run dev`, open the local URL and click **Continue writing**. A new paragraph
should read “Next week we open the beta.” Click inside it and press Cmd+Z on macOS
or Ctrl+Z on Windows and Linux. The original paragraph should remain.

For a real model, replace `localProvider` with the [provider for your backend](/docs/ai/provider#a-provider-for-your-backend).
Keep the API key on the server. Without a provider, commands report “No AI provider configured”.
Add `defineAiAgent` to the extensions to enable commands
such as `proofread` and `review`. [AI UI](/docs/ai/ui) shows how to display suggestions
and handle acceptance and rejection.

## Extensions

| Extension | Adds |
| --- | --- |
| `defineAi` | The manager (`getAiManager(editor)`), ghost text (opt-in) and the `cancelAi` command. The other two need it. |
| `defineAiContext` | `rewrite`, `continueWriting`, `askAi`, and the slash items Continue Writing (`/continue`, `/write`, `/generate`) and Ask AI (`/ai`, `/ask`, `/prompt`). |
| `defineAiAgent` | `freeText`, `proofread`, `addParagraph`, `review`. |
| `AiPreset` | The three extensions without options. It sets no provider, so most apps configure `defineAi` instead. |

`defineAiContext` and `defineAiAgent` also accept `{ provider }`, which replaces the
provider of the shared manager. Options of `defineAi.configure()`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `provider` | `AiProvider` | — | Your adapter. |
| `enableAutoComplete` | `boolean` | `false` | Ghost text after a pause. |
| `debounceMs` | `number` | `500` | The pause, in ms, before ghost text is requested. |
| `maxContextBlocks` | `number` | `5` | Blocks before and after the current one sent as context, 0 to 100. |
| `enablePiiDetection` | `boolean` | `false` | Block requests that contain an email address, a phone number or a card number. |

## Commands

Run a command by emitting `executeAiCommand`. The UI components do the same.

```ts
editor.emit("executeAiCommand", { commandId: "proofread" });
editor.emit("executeAiCommand", { commandId: "askAi", prompt: "the risks of this plan" });
```

| Command | Description |
| --- | --- |
| `rewrite` | Rewrites the selection with `streamRewrite` (or `executeCommand("rewrite")`) and replaces it. Fails with "Select text to improve" without a selection. |
| `continueWriting` | Continues with `generateCompletion` in a new paragraph after the current block, or in a new list or to-do item after an item. |
| `askAi` | With a `prompt`, inserts a block after the current one from `generateParagraph` (or `executeCommand("addParagraph:" + prompt)`). Without one, nothing is requested and a shown AI command bar opens. |
| `addParagraph` | Same as `askAi` with a `prompt`. |
| `freeText` | `prompt` `proofread`, `proofread document` or `check grammar` runs `proofread`; `review`, `review document` or `check document` runs `review`; any other prompt adds a paragraph, without a leading `add paragraph about` or `add paragraph:`. |
| `proofread` | Gets edits from `proofread`, validates them and emits `aiProofreadChange`. Read them with `getProofreadSuggestions(editor)`; apply them with `acceptProofreadSuggestion`, `rejectProofreadSuggestion`, `acceptAllProofreadSuggestions` or `rejectAllProofreadSuggestions`. |
| `review` | Gets comments from `reviewComments`, validates them and emits `aiReviewChange` with them. Read them with `getAiReviewComments(editor)`. They are not in the comments manager and emit none of its events. They follow the text of their blocks: an edit before a comment's quote, yours or a collaborator's, moves it, an edit elsewhere leaves it, and it goes when the edit touches the quote or removes the block; each change emits `aiReviewChange`. |
| `cancelAi` | Cancels the running request. |

Generated text is collected completely before it is inserted, so an error or a
cancellation never leaves a half-written block. Accept All of proofreading is one
transaction and one undo step.

`aiStatusChange` reports an `AiStatus` when a request starts and ends: `{ active: true, task,
label }`, then `{ active: false }`. `task` says what the request does — `suggestions`,
`completion`, `rewrite`, `continue`, `paragraph`, `proofread`, `review` or `command` — and
the interface says it in its own words (`AiStatusIndicator` reads the keys `ai.status.*`).
A finished proofread or review ends with one more `{ active: false, task, count }`, where
`count` is how many suggestions or comments it found. `label` keeps English words for
hosts that show it as it is ("Proofreading...", "Found 3 suggestions"); show `task` and
`count` in your own words instead. A failure, other than a cancellation, emits `error` with
a `GoTipeError` of code `EXTENSION_ERROR` and `details.extension === "ai"`, and a final
`aiStatusChange` whose `label` is the message.

```ts title="proofread-found.ts"
import type { GoTipeEditor } from "@gotipe/core";

/** Calls `found` with the number of suggestions when a proofread ends. */
export function onProofreadFound(editor: GoTipeEditor, found: (count: number) => void) {
  return editor.on("aiStatusChange", (status) => {
    if (!status.active && status.task === "proofread" && status.count !== undefined)
      found(status.count);
  });
}
```

The core declares the event's type with these fields; `@gotipe/ai` names it `AiStatus`, and
the codes of `task` `AiTask`.

## Context

Each request gets an `AiContext` built from the document's public JSON, so the provider
works on detached copies.

| Field | Description |
| --- | --- |
| `signal` | The request's `AbortSignal`. |
| `selectedText` | The selected text, blocks joined with line breaks. Absent for a caret. |
| `currentBlock` | The block that holds the selection anchor. |
| `surroundingBlocks` | The current block with up to `maxContextBlocks` blocks before and after it, in document order; nested blocks count one by one. Proofread and review get every block. |
| `fullText` | The whole document as text. Proofread and review only. |

## Cancellation

- A manager runs one request at a time. A new request cancels the previous one.
- A request is cancelled by `cancelAi`, by a change you make to the document (`update`
  with `origin: "local"`), by switching to read-only, by changing the provider and by
  destroying the editor. A collaborator's change doesn't cancel it.
- The provider receives `context.signal`. Pass it to `fetch` to stop network work.
- A late result is dropped even when the provider ignores the signal. Before applying
  anything, the manager checks the blocks the result applies to: a suggestion, a rewrite
  or an added paragraph needs the selected blocks as they were, or it fails with "The
  document changed while AI was working". Proofreading and review drop the results for
  blocks a collaborator changed meanwhile and keep the rest.
- A cancellation is silent: an `AbortError` is not reported as an error.

## Ghost text

With `enableAutoComplete: true`, a pause of `debounceMs` after typing or moving the caret
requests a completion when the editor has focus, the caret sits at the end of a text block
and no other AI request runs. The provider's `generateCompletion` streams into
`aiGhostTextChange` events `{ text, blockId, offset }`, and `null` clears them.

- Tab inserts the suggestion at the caret where it was requested, as one change.
- Escape dismisses it. Typing, moving the caret, leaving the editor and read-only mode
  dismiss it and abort the stream.

`BlockEditor` draws the text after the caret; see [AI UI](/docs/ai/ui#ghost-text).

## PII blocking

With `enablePiiDetection: true`, the manager checks every string of the context and the
prompt before it calls the provider. A match stops the request with "AI request contains a
detected email, phone or card number. Remove it or disable PII detection explicitly." The
manager never edits the text, because a redacted context would no longer match the
document's offsets.

It detects email addresses, North American phone numbers with at least 10 digits (an
optional `+1`, area code and separators), and 16-digit card numbers, with or without
separators between groups of four, that pass the Luhn check. `detectPii(text)` returns the
matches as `{ pii_type, start, end, matched_text }` with UTF-16 offsets.

## Use the manager directly

`getAiManager(editor)` returns the manager that `defineAi` created for the editor, or
`undefined` without the extension and after the editor is destroyed. It is the manager the
commands, ghost text and `cancelAi` use, with their provider (also one set by
`defineAiContext` or `defineAiAgent`). It runs one request at a time, yours or theirs: a new
request cancels the running one, and so do closing the command bar and any change you make
to the document. A cancelled request rejects with an `AbortError`. The extension owns the manager and
releases it with the editor, so do not call `destroy()` on it.

```ts title="summarize.ts"
import { getAiManager } from "@gotipe/ai";
import { type GoTipeEditor, createId } from "@gotipe/core";

export async function summarizeSelection(editor: GoTipeEditor) {
  const ai = getAiManager(editor);
  if (!ai) throw new Error("Add defineAi to the editor");
  const target = ai.captureTarget(); // the document and selection to change
  const content = await ai.executeCommand("summarize");
  ai.applySuggestion({ id: createId(), type: "summarize", content, confidence: 1 }, target);
}
```

`AiManager` also works without the extensions: `new AiManager(editor, { provider })` is a
manager of your own, with its own request, which you release with `destroy()`.

| Method | Description |
| --- | --- |
| `setProvider(provider)` / `getProvider()` | Changes the provider (cancels the running request) / returns it. |
| `processing` | `true` while a request runs. |
| `buildContext()` / `buildFullContext()` | The context for a request / with every block and `fullText`. |
| `captureTarget()` | The current document and selection, to apply a result to later. |
| `executeCommand(command)` / `getSuggestions(prompt)` | One text / validated `AiSuggestion[]` from the provider. |
| `streamCompletion(signal?)`, `streamRewrite(text)`, `streamContinueWriting()`, `streamGenerateParagraph(prompt)` | Chunk streams for a preview of your own. |
| `proofread()` / `reviewComments()` | Validated proofreading edits / review comments for the whole document. |
| `applySuggestion(suggestion, target?)` | Replaces the target's selection with the text. Throws when the document changed. |
| `insertParagraph(text, target)` | Inserts a block after the target's block. |
| `applyProofreadSuggestion(s)` / `applyProofreadSuggestions(list)` | Applies proofreading edits in one transaction. |
| `cancelPending()` / `destroy()` | Cancels the running request / releases the manager. |

## Limitations

- Proofreading edits refer to offsets in one version of the document and go stale when
  their block changes. Review comments move with the text of their block, but they are not
  collaborative anchors: an edit that touches a quote removes its comment, and each client
  keeps its own. Keep lasting discussions in [`CommentsManager`](/docs/review/comments).
- In a collaborative document, a collaborator's edit cancels your running request.
- The PII check covers the patterns above only. It is not a full classifier of personal
  data.
- `PageEditor` shows no AI controls.

## Related

- [AI provider](/docs/ai/provider): connect your backend or GoTipe Cloud.
- [AI UI](/docs/ai/ui): the command bar, Improve, ghost text and proofreading.
- [Events](/docs/concepts/events): `executeAiCommand`, `aiStatusChange` and the other events.
