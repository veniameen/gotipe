---
title: Server-side conversion
description: Convert Markdown to PDF and DOCX from the command line with the gotipe-convert Rust CLI, export from Node.js or run GoTipe Cloud jobs.
packages: ["@gotipe/export", "@gotipe/export-wasm", "@gotipe/sdk"]
license: MIT
---

GoTipe can convert documents in a Node.js process, a native command or a Cloud job.
All three use the same PDF and DOCX renderer as the browser.

| Path | Use it when | PDF and DOCX options |
|---|---|---|
| `@gotipe/export` in Node | You run Node and want every option | All, including `resolveImage` |
| `gotipe-convert` binary | You run another language, or a batch job without Node | Defaults only |
| GoTipe Cloud export jobs | Documents live in [GoTipe Cloud](/docs/cloud/overview) | Defaults only |

## Node

For Markdown input, [download the runnable example (ZIP)](https://gotipe.com/examples/gotipe-markdown-export.zip),
verify the [SHA-256 checksum](https://gotipe.com/examples/gotipe-markdown-export.zip.sha256)
and [convert the note to PDF and DOCX](/docs/conversion/overview#convert-markdown-to-pdf-and-docx-in-nodejs).
You can [preview both formats in the browser](/docs/conversion/overview#try-the-proposal-in-your-browser) before installing the Node.js packages.

### Export document JSON to PDF and DOCX

With Node.js 24, start in a new directory with a copy of `document.json`. Install the packages with
`npm install @gotipe/core @gotipe/export @gotipe/export-wasm`. The headless editor
runs without a DOM or a WASM editor engine. The export module loads its own binary.
Save the following ES module as `convert.mjs` and run
`node convert.mjs`. It creates three files and stops if an output already exists.

```js title="convert.mjs"
import { readFile, writeFile } from "node:fs/promises";
import { createHeadlessEditor } from "@gotipe/core/server";
import { exportToDocx, exportToMarkdown, exportToPdf } from "@gotipe/export";

async function resolveImage(source) {
  if (source !== "./gotipe-logo-64.webp") throw new Error("Unknown image");
  return readFile(new URL("./gotipe-logo-64.webp", import.meta.url));
}

const editor = await createHeadlessEditor({ extensions: [] });
try {
  editor.setContent(JSON.parse(await readFile("document.json", "utf8")));
  const pdf = await exportToPdf(editor, { pageSize: "letter", footerTemplate: "Internal", resolveImage });
  const docx = await exportToDocx(editor, { title: "Report", resolveImage });
  await writeFile("document.md", exportToMarkdown(editor), { flag: "wx" });
  await writeFile("document.pdf", pdf, { flag: "wx" });
  await writeFile("document.docx", docx, { flag: "wx" });
} finally {
  editor.destroy();
}
```

For a document with the sample logo, put `gotipe-logo-64.webp` next to the script.
Both exporters use the same fixed file for that reference. For other assets, map
approved identifiers to files your application controls. Inline data images are
handled separately. Each write creates a new file. If a later write fails, any
files already written remain in the directory.

`renderToHtml`, `renderToMarkdown` and `renderToText` from `@gotipe/core/server` convert
a document object without creating an editor yourself; parse JSON with `JSON.parse` first,
a string rejects with a `TypeError`. See [Import and export](/docs/conversion/overview).

To render a saved JSON file as HTML and plain text, try the
[Node rendering example](https://github.com/veniameen/gotipe-node-render-example).
It pins `@gotipe/core` 0.1.6 and includes a JSON fixture, a CLI that reads the file and
assertions for the asynchronous renderer contract. The CLI prints the result without
overwriting the input or saving an output file.

## gotipe-convert

`gotipe-convert` is the native Rust converter that GoTipe Cloud runs. It reads one input
from stdin and writes the result to stdout. The fonts are built into the binary.

### Convert Markdown to PDF and DOCX with the Rust CLI

To create a PDF and an editable Word table from the command line, install
`gotipe-convert` from [crates.io](https://crates.io/crates/gotipe-export) with Cargo.
Start in an empty directory with a POSIX shell and a stable Rust toolchain. Cargo
builds the binary under `tools/bin`. No repository checkout is needed.

```sh
cargo install gotipe-export --version '=0.1.0' --features pdf,docx,cli --bin gotipe-convert --root ./tools
```

Save this table as `fees.md`.

```md
# Estimate

| Item | Fee |
| --- | ---: |
| Site visit | EUR 240 |
| Route map | EUR 120 |
```

If the shell can't overwrite a read-only DOCX, you can end up with a new price
in the PDF and the old one in Word. Save this script as `export-pair.sh` next
to `fees.md`. It creates a new directory for each revision and reads the Markdown
once, so both writers start from the same JSON.

```sh
set -eu
umask 077
out="./revision-${2:?Give the revision number}"
mkdir "$out"
./tools/bin/gotipe-convert parse-markdown < "$1" > "$out/estimate.json"
./tools/bin/gotipe-convert pdf < "$out/estimate.json" > "$out/estimate.pdf"
./tools/bin/gotipe-convert docx < "$out/estimate.json" > "$out/estimate.docx"
printf 'Ready for review in %s\n' "$out"
```

Run it once with the original price.

```sh
sh export-pair.sh fees.md 1
```

Change `EUR 240` to `EUR 250` in `fees.md`, save it and run the next revision.

```sh
sh export-pair.sh fees.md 2
```

Open `estimate.pdf` and `estimate.docx` in `revision-2`. The site visit should
cost EUR 250 in both files. Click the fee in Word to check that you can edit
the table cell. The route map should still cost EUR 120. Both files in
`revision-1` should still show EUR 240 for the visit.

If the folder exists, the script stops before writing. If a command fails,
the new folder may contain incomplete files. Fix the error and use a fresh
number. Only review a pair after you see `Ready for review`.

For your own proposal, run the script from a private folder outside Git that
contains `tools` and `export-pair.sh`. Replace `fees.md` with the path to your
Markdown file, in quotes if it contains spaces. Keep the JSON private.

You can [ask for help or share what happened](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Rust%20CLI%20proposal%20export)
by saying whether the revised fee survived in both files. Leave out the files,
paths, prices and client details.

The CLI cannot read a relative image path such as `./logo.png`. For a Markdown
file with a local logo, use the [Node.js example](/docs/conversion/overview#export-a-table-and-a-local-image).
If a command fails, [report the step and its first error line](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Rust%20CLI%20table%20export)
using only the sample table. Remove local paths and private data first.

### Build from the repository

To try the code in your checkout, run this from the repository root.

```sh
cargo build --locked --release -p gotipe-export --features pdf,docx,cli --bin gotipe-convert
# or: pnpm build:converter
```

### Command reference

These commands assume `gotipe-convert` is on your `PATH`. Otherwise use
`./tools/bin/gotipe-convert` for the standalone binary or `./target/release/gotipe-convert`
for a repository build.

```sh
gotipe-convert pdf < document.json > document.pdf
gotipe-convert markdown < document.json > document.md
gotipe-convert parse-markdown < README.md > document.json
```

| Command | Input | Output |
|---|---|---|
| `html` | Document JSON | HTML fragment, the same as `serializeHtml` and `getHTML()` |
| `markdown` | Document JSON | Markdown |
| `plaintext` | Document JSON | Plain text |
| `json` | Document JSON | The same document, normalized and pretty-printed |
| `pdf` | Document JSON | PDF: A4, 12 pt, 72 pt margins, no header or footer |
| `docx` | Document JSON | DOCX without title, author or description |
| `parse-markdown` | Markdown | Document JSON, parsed with the default block schema |
| `project-crdt` | `{ "document": baseline, "updates": [envelopes] }` | Document JSON after applying the [collaboration updates](/docs/cloud/realtime) |

Document JSON is the public format (`{ "version": 1, "blocks": [...] }`). Input is limited to
64 MiB. On failure the binary prints the error to stderr, writes nothing to stdout and exits
with status 1.

For `pdf` and `docx`, images must already be embedded as `data:` URLs: the binary has no
`resolveImage`, and a URL image fails. The `html` command writes the same HTML as the
`serializeHtml` function of `@gotipe/core`; `markdown` writes text, formulas and embeds as
`@gotipe/markdown` does and lays out blocks as it does without a snapshot. Errors name the same
causes as the
[`ExportError` codes](/docs/conversion/pdf#errors).

## Cloud export jobs

GoTipe Cloud converts stored documents in background workers that run `gotipe-convert`.
A job is asynchronous: create it, poll it, then download the file from a signed URL.

```ts title="export-job.ts"
import { GoTipeClient } from "@gotipe/sdk";

const client = new GoTipeClient({ baseUrl: "https://api.example.com", token: process.env.GOTIPE_TOKEN });
const documentId = "6f1c2b8e-0d1a-4f5e-9a63-2a7d1e0b9c44";

let job = await client.createExportJob(documentId, "pdf");
while (job.status === "pending" || job.status === "processing") {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  job = await client.getExportJob(documentId, job.id);
}
if (job.status === "failed" || !job.url) throw new Error(job.error ?? "Export failed");
const pdf = new Uint8Array(await (await fetch(job.url)).arrayBuffer());
```

The same with HTTP:

```sh
curl -X POST https://api.example.com/v1/exports \
  -H "Authorization: Bearer $GOTIPE_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: export-6f1c2b8e-pdf-1" \
  -d '{"document_id": "6f1c2b8e-0d1a-4f5e-9a63-2a7d1e0b9c44", "format": "pdf"}'

curl https://api.example.com/v1/exports/JOB_ID -H "Authorization: Bearer $GOTIPE_TOKEN"
```

- **Formats:** `html`, `markdown`, `plaintext`, `json`, `pdf`, `docx`. The request has only
  `document_id` and `format`; PDF and DOCX use the defaults in the table above.
- **Access:** the `export:use` scope and at least viewer access to the document. The job
  exports the current content, including collaboration updates not yet saved as a baseline.
- **Statuses:** `pending`, `processing`, `completed` (with `url`) or `failed` (with `error`).
  A conversion error is recorded, not retried.
- **Downloads:** `url` is a presigned object-storage URL valid for one hour; ask for the job
  again to get a fresh one. Completed artifacts are deleted 24 hours after completion, failed
  jobs after 7 days; after that the job returns `404`.
- **Quotas:** each request counts against the monthly export limit of the account's plan
  (10 on the free plan). See [REST API](/docs/cloud/rest-api#quotas).

The worker pool is configured on the server: `EXPORT_WORKERS` (default 4, at most 16),
`EXPORT_POLL_INTERVAL` (default `1s`) and `EXPORT_MAX_DOCUMENT_SIZE` (default 10 MiB). One
conversion may run for 2 minutes and one job for 5 minutes; a worker that dies leaves its job
to be claimed again after 10 minutes, at most 5 times.

> [!NOTE]
> Cloud jobs cannot set page size, margins, headers, footers or DOCX metadata, and they cannot
> fetch images: a stored document must embed its images as `data:` URLs to export to PDF or
> DOCX. For those options, run `@gotipe/export` in Node. There is no import endpoint.

## Related

- [PDF export](/docs/conversion/pdf) and [DOCX export](/docs/conversion/docx)
- [REST API: exports](/docs/cloud/rest-api#exports)
- [GoTipe Cloud](/docs/cloud/overview)
