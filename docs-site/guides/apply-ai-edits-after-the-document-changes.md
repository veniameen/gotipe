---
title: Apply AI edits after the document changes
description: Apply a model's proposed text edits after a human changes the draft, and detect ambiguous or stale replacements before saving any part of a batch.
packages: ["@gotipe/suggestions"]
license: MIT
---

A writing assistant proposes two changes to a release checklist. While it is working, an editor adds a heading at the top. Both stored character offsets have moved. GoTipe can still locate each proposal by its quoted text and the words on either side. If a quote and its context now appear twice, the application gets a conflict it can show the reviewer.

## Change one of two identical lines in Markdown

The web and mobile teams both have a line that says `Status: queued.` Only the mobile build is ready. How can an edit pick the right line if someone moves the two sections around?

[Try the duplicate status example in your browser](https://livecodes.io/?mode=result&config=https%3A%2F%2Fgotipe.com%2Fexamples%2Fai-markdown-byte-check.json), or save [check-status.mjs](https://gotipe.com/examples/ai-markdown-byte-check/check-status.mjs) in an empty directory and run the same check there with Node.js 24.

```sh
npm init -y
npm install --save-exact @gotipe/core@0.1.6 @gotipe/markdown@0.1.3 @gotipe/suggestions@0.1.3
node check-status.mjs
```

The output shows which status changed.

```text
Web review
Status: queued.

Mobile review
Status: ready.
```

The proposal includes the previous line in `before` (`"Mobile review\nStatus: "`). Only one occurrence of `queued` has that context. The script tries two more cases. An extra space in `Mobile  review` gives `missing`. Putting `Mobile review` above both repeated lines gives `ambiguous`. Neither case returns replacement text.

The Markdown byte check at the top of the output compares all 60 bytes of a separate note. It verifies that the edit kept another writer's change to `Owner: Casey.`, the byte order mark and the Windows line endings.

If the output differs, [report the sample result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Markdown%20byte%20check). Include your browser or Node.js version and the first unexpected line from the sample. The report is public. Leave out private documents.

## When one match is in the wrong section

[Try both proposals in LiveCodes](https://livecodes.io/?config=https%3A%2F%2Fveniameen.github.io%2Fgotipe-react-markdown-example%2Fagent-edit.json).
Use the sample plan only. LiveCodes loads GoTipe from esm.sh. The example uses
recorded proposals and runs without a model key.

The goal is to mark Mobile ready. In the new draft, Mobile is blocked.
`queued` appears just once, under Web. In Console the example labels that
successful edit `WRONG ROW`. The proposal that includes the Mobile heading
returns `missing` and leaves the plan alone.

Change `const mobile = "blocked"` to `const mobile = "queued"`. Both sections
now contain the word. The short proposal returns `ambiguous`. Only the proposal
with the heading changes Mobile. The example checks the full result against
the expected plan before printing `MATCH`.

Show the reviewer the heading and the changed line together. If another save
changes the revision after review, reload the current text and check again.

Already have a proposed change to your own file?
[Check one edit against the latest copy on disk](/docs/guides/edit-markdown-without-reformatting#compare-a-one-word-edit-with-the-latest-draft).
Start with the version that includes the other writer’s changes. This checks
the bytes GoTipe would save for that edit. You still need to decide which
of two identical lines the proposal should change.

The next example applies two proposals together. Both examples work without a model account.

## Install the published packages

Start the two-proposal example in a fresh directory. The suggestions package declares the editor core as a peer.

```sh
npm init -y
npm install --save-exact @gotipe/suggestions@0.1.3 @gotipe/core@0.1.6
```

## Capture the proposals against the draft the model read

Save the next three code blocks in order in `review.mjs`. An anchor carries the text to replace in `quote` and its immediate surroundings in `before` and `after`. GoTipe uses all three to find the selection again. The proposed `text` is the replacement. Here the setup locates two known selections in the original draft. In an editor, you can use the start and end of the selection that was actually sent to the model.

```js title="review.mjs"
import assert from "node:assert/strict";
import { anchorAt, applyAnchoredEdits } from "@gotipe/suggestions";

const contact = "Incident contact: Sam Ortiz handles release support.";
const draft = [
  "Deployment window: Friday morning, 09:00–11:00.",
  "",
  contact,
].join("\n");

function propose(quote, replacement) {
  const start = draft.indexOf(quote);
  assert.ok(start >= 0 && start === draft.lastIndexOf(quote));
  const anchor = anchorAt(draft, start, start + quote.length);
  return { ...anchor, text: replacement };
}

const proposals = [
  propose("Friday", "Monday"),
  propose("Sam Ortiz", "Alex Chen"),
];
```

## Accept against the current text

The heading shifts both ranges while leaving the target paragraphs intact. Supply the current text to `applyAnchoredEdits` at acceptance time. The resulting string includes the human's heading and both requested replacements.

```js
const current = "# Release week\n\n" + draft;
const accepted = applyAnchoredEdits(current, proposals);

assert.equal(accepted.ok, true);
assert.equal(
  accepted.text,
  current.replace("Friday", "Monday").replace("Sam Ortiz", "Alex Chen"),
);
console.log(accepted.text);
```

## Handle an ambiguous or missing quote

Suppose a teammate copies the contact paragraph to create a second shift. The whole context around `Sam Ortiz` now occurs twice. Another teammate might already have assigned the shift to a different person. Run both alternatives against the same proposals.

```js
const duplicated = current + "\n\n" + contact;
const reassigned = current.replace("Sam Ortiz", "Pat Flynn");

for (const [latest, reason] of [
  [duplicated, "ambiguous"],
  [reassigned, "missing"],
]) {
  const result = applyAnchoredEdits(latest, proposals);
  assert.deepEqual(result, { ok: false, reason, index: 1 });
  console.log(`Edit ${result.index + 1} needs review: ${result.reason}`);
}
```

```sh
node review.mjs
```

The first case prints the checklist with `Monday` and `Alex Chen`. The next two print `Edit 2 needs review: ambiguous` and `Edit 2 needs review: missing`. Even though the date was still identifiable, the failed batch returns no replacement document. Use the returned index to highlight the proposal that needs attention.

## Connect acceptance to your save operation

Keep the draft the model read until its proposals arrive. Show the reviewer each original quote and its replacement. On acceptance, read the latest document and its revision, apply the selected batch, and save the successful result conditional on that revision. If another writer saves in between, reread the content and run the anchors again. This last check belongs in your storage layer.

For a headless application these operations work on plain strings. GoTipe's PageEditor can also display anchored proposals as review cards. [Anchored edits and the PageEditor review interface](/docs/review/model-edits)

For stricter review, [apply a price change to a table cell only if the file still matches](/docs/conversion/markdown#edit-a-markdown-table-cell-and-check-the-diff). The example also checks what happens when the same proposal arrives twice.
