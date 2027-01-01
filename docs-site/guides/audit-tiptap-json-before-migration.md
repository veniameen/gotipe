---
title: Audit saved Tiptap JSON before migrating to GoTipe
description: Run a read-only CLI on saved Tiptap documents to find custom nodes and fields that need a mapping before you switch editors.
packages: ["@gotipe/migration", "@gotipe/core"]
---

A release note can keep its bold paragraph and its heading after conversion and still lose
its approval workflow. If your Tiptap editor stores a rule such as “two people from QA must
approve” in a custom node, check what happens to that rule before you replace the editor.
The script below reads exported JSON files and prints one report per document. You can run
it on a copy of your data without starting an editor or connecting to a database.

## Start with one saved document

For custom nodes and fields, [download the offline Tiptap audit (ZIP)](https://gotipe.com/examples/tiptap-audit/gotipe-tiptap-audit.zip)
and verify its [SHA-256 checksum](https://gotipe.com/examples/tiptap-audit/gotipe-tiptap-audit.zip.sha256).
It includes `@gotipe/migration@0.1.2`. For a link that crosses Shift+Enter,
[check the link in one export](#check-a-link-across-shiftenter) instead.

Extract it and open a terminal in the `gotipe-tiptap-audit` folder. With Node.js 24 installed
you can run both samples offline, without installing npm packages.

```sh
node check.mjs
```

The plain paragraph passes `FullPreset`. The release note fails until the editor accepts
`markdownRaw`. Now both documents pass. Where did the owner go? Look for
`releaseOwner = QA` in the output. The converter kept that field in `unmapped`, outside
the document you would normally save.

In the sample `release-note.json`, change `"required": 2` to `"required": 3` and rerun
the command. The last line should now say `approvalGate requires 3 approvals`.
The raw block kept the data. Your app still has to enforce the rule.
[Report the sample result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Tiptap%20JSON%20audit).
The issue is public. Leave out private files, paths and logs.

For your own exports, run `node audit.mjs` with paths to copies of your JSON files.
Keep the output local. Only `check.mjs` exercises the two sample schemas.

## Check a link across Shift+Enter

Two lines can point to the same URL while the break between them has no link.
To see whether the gap was already in Tiptap, use one saved JSON file.
[Download the link checker](https://raw.githubusercontent.com/veniameen/gotipe-draftjs-migration-example/848988a5b7b1ba7a9707039c6a6faacfd3cbdea7/gotipe-tiptap-breaks.zip)
and verify the [SHA-256 checksum](https://raw.githubusercontent.com/veniameen/gotipe-draftjs-migration-example/848988a5b7b1ba7a9707039c6a6faacfd3cbdea7/gotipe-tiptap-breaks.zip.sha256).
Extract it and run these commands inside `gotipe-tiptap-breaks` with Node.js 24.
You can disconnect before opening a file.

```sh
node check-breaks.mjs fixtures/tiptap-lines.json
node check-breaks.mjs fixtures/tiptap-gap.json
```

The first file gives `MATCH`. The link still covers the break after import.
The second gives `REVIEW` and exits with code 1. Its source already has a
`gap between matching links`. The importer left it `unchanged`.

For your own file, run `node check-breaks.mjs ../tiptap.json` with a copy of
your export. Use UTF-8 JSON up to 1 MiB with flat paragraphs and explicit
`hardBreak` or `hard_break` nodes between text nodes. See the
[supported marks and fields](https://github.com/veniameen/gotipe-draftjs-migration-example#does-a-link-survive-shiftenter).
The checker compares text, link ranges and destinations. Check styling separately.
A report with no link crossing a break also needs review. Exit code 2 means
the check could not run.

### If your export includes headings or lists

You can check one paragraph without copying it out of the document. In
`fixtures/tiptap-article.json` a heading comes first, then two paragraphs
with the same words. Use the same commands with a local copy of your file.

```sh
node check-breaks.mjs fixtures/tiptap-article.json --list
node check-breaks.mjs fixtures/tiptap-article.json --block 2
node check-breaks.mjs fixtures/tiptap-article.json --block 3
```

The list counts all top-level blocks from 1 and shows paragraphs with direct
line breaks. It skips nested paragraphs. Listing candidates does not run an
import. Choose a block number from the list for your own check.

In this example block 2 gives `MATCH`. Block 3 gives `REVIEW` because its break
already lacked a link in Tiptap. Each report covers only the selected paragraph.
The rest of the document stays outside the import.

[Share the result or ask for help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml) on GitHub.
Say whether you used a sample or your own file and where the link first broke.
The issue is public. Omit your export, text, paths and URLs.

## Run the audit from source

Download [audit.mjs](https://gotipe.com/examples/tiptap-audit/audit.mjs),
[release-note.json](https://gotipe.com/examples/tiptap-audit/release-note.json) and
[plain-note.json](https://gotipe.com/examples/tiptap-audit/plain-note.json) into the same directory,
or copy the code blocks below into files with those names.

In that directory, install the versions used in this example. The script runs on Node.js
and uses the ProseMirror converter because Tiptap stores documents in that format.

```sh
npm init -y
npm install --save-exact @gotipe/migration@0.1.2 @gotipe/core@0.1.7
```

Save this fixture as `release-note.json`. The paragraph uses a built-in mark. The heading
has an extra field supplied by the application. The final block belongs to a custom Tiptap
extension.

```json title="release-note.json"
{
  "type": "doc",
  "content": [
    {
      "type": "paragraph",
      "content": [{ "type": "text", "text": "Ship after sign-off.", "marks": [{ "type": "bold" }] }]
    },
    {
      "type": "heading",
      "attrs": { "level": 2, "releaseOwner": "QA" },
      "content": [{ "type": "text", "text": "Approval" }]
    },
    {
      "type": "approvalGate",
      "attrs": { "team": "QA", "required": 2 },
      "content": [{ "type": "text", "text": "Release candidate" }]
    }
  ]
}
```

## Check a batch without writing to it

Save the script as `audit.mjs`. It gives you the source path of every preserved subtree
and the names of fields held outside the converted document. It also checks warnings
separately, since a warning can describe a replaced block ID.

```js title="audit.mjs"
import { readFile } from "node:fs/promises";
import { convertProseMirrorToGoTipe } from "@gotipe/migration";

const files = process.argv.slice(2);
let exitCode = 0;
if (files.length === 0) {
  console.error("Usage: node audit.mjs <document.json> [document.json ...]");
  exitCode = 2;
}

for (const file of files) {
  try {
    const source = JSON.parse(await readFile(file, "utf8"));
    const { document, preserved, unmapped, warnings } = convertProseMirrorToGoTipe(source);
    const review = preserved.length > 0 || unmapped.length > 0 || warnings.length > 0;
    console.log(JSON.stringify({
      file,
      status: review ? "review" : "ready-for-validation",
      topLevelBlocks: document.blocks.length,
      preserved: preserved.map(({ path, sourceType }) => ({ path, sourceType })),
      unmapped: unmapped.map(({ path, fields }) => ({ path, keys: Object.keys(fields) })),
      warnings
    }));
    if (review) exitCode = Math.max(exitCode, 1);
  } catch (error) {
    console.error(JSON.stringify({ file, status: "error", message: error.message }));
    exitCode = 2;
  }
}
process.exitCode = exitCode;
```

```sh
node audit.mjs release-note.json
```

The sample returns exit code `1` and the following report, formatted here for readability.
Pass several filenames or a shell glob to check a batch. Exit code `0` means every file is
ready for schema validation. Exit code `2` means at least one file could not be read, parsed
or converted, or no filename was supplied. An error in one file leaves the rest of the batch
available for inspection.

```json
{
  "file": "release-note.json",
  "status": "review",
  "topLevelBlocks": 3,
  "preserved": [{ "path": "content[2]", "sourceType": "approvalGate" }],
  "unmapped": [{ "path": "content[1].attrs", "keys": ["releaseOwner"] }],
  "warnings": [
    "ProseMirror/Tiptap content[2]: Unknown node approvalGate; source preserved as markdownRaw",
    "ProseMirror/Tiptap content[1].attrs: heading field releaseOwner does not fit the GoTipe schema; kept in unmapped"
  ]
}
```

## Compare a document with only standard content

Save a plain paragraph as `plain-note.json` and run the same audit. This fixture can proceed to schema validation.

```json title="plain-note.json"
{
  "type": "doc",
  "content": [
    { "type": "paragraph", "content": [{ "type": "text", "text": "Ship after sign-off." }] }
  ]
}
```

```sh
node audit.mjs plain-note.json
node audit.mjs plain-note.json release-note.json
```

The first command reports `ready-for-validation` and exits with code `0`. The second prints two reports and exits with code `1` because the release note contains the approval gate and heading field.

If the paragraph came from Draft.js, a missing link can look like ordinary text.
[Compare the links in both exports](/docs/conversion/migration#trace-a-missing-link-or-a-changed-url-in-json)
to catch a URL that changed or disappeared before this audit.

## Decide what to port

The paragraph becomes a GoTipe paragraph with a bold span. The heading keeps level 2.
Its `releaseOwner` value, `"QA"`, lives in `result.unmapped[0].fields`. Saving only
`result.document` at this point would drop the heading’s owner.

The approval node becomes a `markdownRaw` block. Its content is a JSON string. Parsing
that string recovers the source node, including `team: "QA"`, `required: 2` and the text
`"Release candidate"`. The raw block preserves the rule as data. The application still
needs code to enforce two approvals before a release.

Warnings alone can miss a field. If the first paragraph of a list item has
`textAlign: "left"`, its text moves into the list item and the converter records
`align: "left"` in `unmapped` without a warning. The script flags that field too. If
your app already draws those items left aligned, you can exempt that exact case
and keep centered list text in the review queue.

For this fixture, keep the original export, decide where the heading owner belongs and port
the approval rule and its editing control. Then rerun the audit and validate the converted
document against the extensions your application actually loads. A clean report makes a
document a candidate for that test. In the app, try releasing with one approval and again
with two. [Port custom nodes and marks](/docs/conversion/from-tiptap#step-4-port-custom-nodes-and-marks)
and [check a converted document against your schema](/docs/conversion/migration#check-the-result).

If you cannot tell where a field went, [ask for migration help on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Reproduce the problem with one made-up node and show the entry you found in
`unmapped`, if any. The issue is public. Keep the original export on your machine.
