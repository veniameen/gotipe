---
title: Rust crates
description: Use GoTipe's MIT Rust crates from crates.io or build them from source for the WebAssembly engine, PDF and DOCX exporter, and gotipe-convert CLI.
license: MIT
---

The document engine, the collaboration CRDT, versions, review state and the PDF and DOCX exporters are written in Rust. Nine crates in `crates/` of the GoTipe repository build three things: the `@gotipe/wasm` engine, the `@gotipe/export-wasm` exporter and the `gotipe-convert` command-line converter.

> [!NOTE]
> The crates are published on [crates.io](https://crates.io/search?q=gotipe). All of them are version 0.1.0, Rust edition 2021, MIT licensed; their sources are in `crates/` of the GoTipe repository.

## Crates

| Crate | What it does | Depends on |
| --- | --- | --- |
| `gotipe-schema` | The document model (`Document`, `Block`, `BlockContent`, `TextSpan`, `Mark`), node, mark and attribute specs, schema validation and the default schemas. | — |
| `gotipe-core` | Editor state, transactions and their steps, atomic transforms, selections in UTF-16 offsets and their mapping, commands and clipboard, and `Timestamp`, the RFC 3339 instant of comments and versions (its clock is the `clock` feature). Re-exports the schema types. | schema |
| `gotipe-crdt` | The collaboration replica `CrdtDocument`: an idempotent log of causally stamped operations over a rich-text CRDT and a movable block tree, plus version vectors, awareness, sync framing and selective undo. | core |
| `gotipe-comments` | Comments, threads, anchors and suggestions, their review state (`ReviewStore`) and their CRDT operations. | core, crdt |
| `gotipe-versioning` | Named versions, diffs of block and text changes, and incremental snapshots, compressed with zstd when the default `compression` feature is on. | core, crdt |
| `gotipe-ai` | AI command types, context building with token estimates, the provider trait, streaming settings, ghost-text state and the PII detector (e-mail addresses, phone numbers, Luhn-checked card numbers). | core |
| `gotipe-export` | HTML, Markdown, plain-text and JSON writers, a Markdown reader, an HTML sanitizer; PDF and DOCX behind features; the `gotipe-convert` binary. | core |
| `gotipe-export-wasm` | WebAssembly bindings `exportPdf` and `exportDocx`. | export |
| `gotipe-wasm` | The `WasmEditor` that the WASM engine of `@gotipe/core` drives: transactions, validation, collaboration, versions, review and PII detection. HTML and Markdown output and HTML sanitizing are not in it: `@gotipe/core` does them in TypeScript on both engines. | schema, core, crdt, comments, versioning, ai |

`gotipe-export` features:

| Feature | Default | Adds |
| --- | --- | --- |
| `html` | yes | HTML writer and the HTML sanitizer |
| `markdown` | yes | Markdown writer and reader |
| `plaintext` | yes | Plain-text writer |
| `pdf` | no | PDF with GoTipe's own layout, text shaping, font subsetting and bundled fonts |
| `docx` | no | DOCX with GoTipe's own OOXML renderer |
| `image-data` | no | Bounded PNG, JPEG and GIF decoding; `pdf` and `docx` turn it on |
| `cli` | no | Required, with `html` and `markdown`, by the `gotipe-convert` binary; adds the CRDT projection of `project-crdt` |

## What the crates become

| Output | Built from | Command | Used by |
| --- | --- | --- | --- |
| `@gotipe/wasm` (`packages/wasm/pkg`) | `gotipe-wasm` | `pnpm build:wasm` | `@gotipe/core` with `engine: "auto"` or `"wasm"` |
| `@gotipe/export-wasm` (`packages/export-wasm/pkg`) | `gotipe-export-wasm`, with `gotipe-export` features `pdf` and `docx` | `pnpm build:export-wasm` | `exportToPdf` and `exportToDocx` in `@gotipe/export` |
| `gotipe-convert` (`target/release/gotipe-convert`) | `gotipe-export`, features `pdf`, `docx` and `cli` | `pnpm build:converter` | GoTipe Cloud export jobs, or your own server |

`@gotipe/core` loads `@gotipe/wasm` with a dynamic import only when the engine is `"auto"` or `"wasm"`; `@gotipe/core/js` never references it. Both engines follow one contract for documents, transactions, UTF-16 offsets, errors and history (see [Engines](/docs/getting-started/engines)). The PDF and DOCX module is a separate download that `@gotipe/export` initializes on the first PDF or DOCX export; the editor never loads it.

## Export Markdown and editable DOCX from one Rust document

For a desktop app that writes both files, run this in the crate that handles export.

```sh
cargo add gotipe-export@=0.1.0 --features docx
```

Keep the default features enabled. The Markdown writer published in 0.1.0 uses
helpers from the HTML feature. The [price example](https://github.com/veniameen/gotipe/tree/main/crates/gotipe-export#write-markdown-and-docx-from-the-same-document)
reads the document once and passes the same snapshot to `to_markdown` and `to_docx`.
Run the example in a fresh directory. Check that `estimate.md` contains
`**EUR 240**` and that the price appears in bold in `estimate.docx`.

Will a numbered list renumber after an edit? The DOCX writer puts the number in
the paragraph as text. In a document with a numbered list, duplicate a paragraph
such as “2. Send quote”. Both copies will still say “2.” unless the editor applies
its own list formatting.
The [DOCX format guide](/docs/conversion/docx) covers links, tables and images.

## Use a crate from Rust

This example takes the same Launch plan document through three exporters. You only need
Rust and Cargo. Start in an empty directory outside any existing Cargo workspace.

```sh
cargo new --bin gotipe-export-demo
cd gotipe-export-demo
cargo add gotipe-export@=0.1.0 --features pdf,docx
```

The [crate features](https://docs.rs/crate/gotipe-export/0.1.0/features) include Markdown by
default. The command also enables the PDF and Word writers.

Copy the [sample document](/docs/concepts/document-model#a-document) into `document.json`
beside `Cargo.toml`. Replace the contents of `src/main.rs` with the following code.

```rust title="src/main.rs"
use gotipe_export::docx::{to_docx, DocxOptions};
use gotipe_export::input::document_from_json;
use gotipe_export::pdf::{to_pdf, PdfOptions};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let json = std::fs::read_to_string("document.json")?;
    let document = document_from_json(&json)?;
    std::fs::write("document.md", gotipe_export::to_markdown(&document))?;
    std::fs::write("document.pdf", to_pdf(&document, &PdfOptions::default())?)?;
    std::fs::write("document.docx", to_docx(&document, &DocxOptions::default())?)?;
    Ok(())
}
```

Run `cargo run` from the directory containing `Cargo.toml`. Each run replaces the three
output files in that directory. Find the task “Write the docs” in each file.

| File | Expected result |
| --- | --- |
| `document.md` | A checked task, `- [x] Write the docs`, below the Launch plan heading |
| `document.pdf` | One page with the checked task above the code block |
| `document.docx` | A check mark and a space before the task text. Word treats the marker as ordinary text. |

[document_from_json](https://docs.rs/gotipe-export/0.1.0/gotipe_export/input/fn.document_from_json.html)
accepts the public JSON from `editor.getJSON()` and the crate's own tagged form. Embed
images as base64 PNG, JPEG or GIF data before export. The PDF and DOCX writers never
fetch image URLs.

## Merge two offline edits in Rust

Start with one paragraph, `the draft`. Alice types `Review ` at the start while Bob
adds ` by Friday.` at the end. When Bob reconnects, his message arrives twice.
Should Alice see the deadline twice?

Try the [two-peer example](https://github.com/veniameen/gotipe-collaboration-restore-example/tree/main/rust)
in a terminal with Git, Rust and Cargo. It pins `gotipe-core` and `gotipe-crdt` to 0.1.0.
The first build needs access to crates.io unless the dependencies are cached.

```sh
git clone https://github.com/veniameen/gotipe-collaboration-restore-example.git
cd gotipe-collaboration-restore-example/rust
cargo run --locked --quiet
cargo test --locked
```

```text
Alice offline: Review the draft
Bob offline: the draft by Friday.
Alice after retry: Review the draft by Friday.
Bob after retry: Review the draft by Friday.
```

Both peers start from the same document, including its block IDs. Each captures its update
before seeing the other edit. The retry sends the same bytes with the same operation IDs.
[The code](https://github.com/veniameen/gotipe-collaboration-restore-example/blob/main/rust/src/main.rs)
checks that repeating either update returns no new steps and leaves the snapshots unchanged.

Try changing the initial text in just one replica. The incompatible baseline test shows why
both peers need the same starting document. The other tests cover duplicate delivery and
two inserts at the same UTF-16 offset after an emoji. This example runs in memory.
For a saved file and a new peer ID, see the [Node.js restore example](https://github.com/veniameen/gotipe-collaboration-restore-example).

## Build from source

You need Node.js, the pnpm version named in the repository's `packageManager`, Rust stable with the `wasm32-unknown-unknown` target, `wasm-pack` and Binaryen's `wasm-opt`.

```sh
rustup target add wasm32-unknown-unknown
pnpm install --frozen-lockfile
pnpm build:wasm
pnpm build:export-wasm
pnpm build:converter
pnpm build
```

- `pnpm build:wasm` runs `wasm-pack build crates/gotipe-wasm --target web --release`, then `wasm-opt -Oz`, then checks the size: `gotipe_wasm_bg.wasm` must stay within 600 KiB after gzip level 9 (`config/wasm-budget.json`).
- `pnpm build:export-wasm` runs `wasm-pack build crates/gotipe-export-wasm --target web --release`.
- `pnpm build:converter` runs `cargo build --locked -p gotipe-export --features pdf,docx,cli --bin gotipe-convert --release`.
- `pnpm build` builds the npm packages, which pick up both `pkg` directories.

Release builds use `opt-level = "z"`, link-time optimization, one codegen unit and stripped symbols.

## gotipe-convert

For a standalone command, [convert a Markdown table to PDF and DOCX in a shell](/docs/conversion/server#convert-markdown-to-pdf-and-docx-with-the-rust-cli).
The example builds the published crate in an empty directory and uses the binary directly.

`gotipe-convert <format>` reads its input from standard input (at most 64 MiB) and writes the result to standard output. On failure it prints the error to standard error and exits with status 1.

```sh
gotipe-convert pdf < document.json > document.pdf
gotipe-convert parse-markdown < notes.md > notes.json
```

| Format | Input | Output |
| --- | --- | --- |
| `html` | Document JSON | HTML |
| `markdown` | Document JSON | Markdown |
| `plaintext` | Document JSON | Plain text |
| `json` | Document JSON | The normalized public document |
| `pdf` | Document JSON | PDF: A4, 12 pt text, 72 pt margins |
| `docx` | Document JSON | DOCX |
| `parse-markdown` | Markdown | Document JSON |
| `project-crdt` | `{ "document": …, "updates": […] }` | The document after applying the collaboration updates |

A converter built without the `pdf` or `docx` feature answers those formats with "unsupported export format". For `pdf` and `docx`, images must already be embedded as base64 data, as described above.

The converter's Markdown reader and writer are a separate Rust implementation. The reader follows the document mapping of `@gotipe/markdown`; the writer produces canonical Markdown and does not keep the source of untouched blocks after an edit. It writes the text of a block as `@gotipe/markdown` writes it, with the same escapes, the same choice between `**` delimiters and `<strong>` tags and the same check that the block reads back. It lays out blocks as `serializeMarkdown` does without a snapshot: empty paragraphs and headings are left out, a divider that starts the file is written as `***` so that it does not open front matter, of two neighbouring lists with one marker the later one takes another marker, at any depth, and a nested list that cannot interrupt the text of its item follows a blank line. It writes every list tight: a loose list reads back tight. Where file bytes matter, use [`@gotipe/markdown`](/docs/conversion/markdown).

## Checks

```sh
cargo fmt --all -- --check
cargo clippy --locked --all-targets --all-features -- -D warnings
cargo test --locked --workspace --all-features
```

## Licences

All crates are MIT. The PDF exporter bundles fonts that keep their own licences: Libertinus Serif (SIL OFL 1.1), New Computer Modern (GUST Font License 1.0), DejaVu Sans Mono (Bitstream Vera and DejaVu licences) and Noto Emoji (SIL OFL 1.1). `@gotipe/export-wasm` ships their notices in `licenses/` and `THIRD_PARTY_NOTICES.md`. See [Licensing](/docs/resources/licensing).

## Related

- [Engines](/docs/getting-started/engines): JS and WASM engines and when each loads.
- [Server conversion](/docs/conversion/server): `gotipe-convert` in a service.
- [PDF](/docs/conversion/pdf) and [DOCX](/docs/conversion/docx): export options and limits.
- [Collaboration](/docs/collaboration/overview): the CRDT in practice.
