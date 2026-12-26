# gotipe-export

Read Markdown or GoTipe document JSON and write HTML, Markdown, plain text, PDF or DOCX.
The PDF and Word writers are optional. Both run locally and expect images to be embedded.

## Convert a Markdown file on the command line

With Rust and Cargo installed, run the following in a POSIX shell in a new directory.
The first command builds the converter under `tools/bin`. The remaining commands
create a note, parse it once and send the same document to both writers.

```sh
cargo install gotipe-export --features pdf,docx,cli --bin gotipe-convert --root ./tools
printf '# Estimate\n\nSite visit: EUR 240\n' > note.md
./tools/bin/gotipe-convert parse-markdown < note.md > note.json &&
  ./tools/bin/gotipe-convert pdf < note.json > note.pdf &&
  ./tools/bin/gotipe-convert docx < note.json > note.docx
```

Open both files and look for `EUR 240`. Redirection replaces existing files.
The [table example](https://gotipe.com/docs/conversion/server/#convert-markdown-to-pdf-and-docx-with-the-rust-cli)
shows which command to repeat after changing a price.

## Use the library

Run `cargo add gotipe-export --features pdf,docx` to enable both writers.
The default features include Markdown, HTML and plain text.
Use `input::document_from_json` for JSON from the editor, or `markdown::from_markdown`
with your schema for Markdown. Pass the resulting document to `pdf::to_pdf` or
`docx::to_docx`.

## Write Markdown and DOCX from the same document

For the version on crates.io, keep the default features enabled. The Markdown
writer in 0.1.0 uses helpers from the HTML feature.

```toml
[dependencies]
gotipe-export = { version = "=0.1.0", features = ["docx"] }
```

```rust
use gotipe_export::{docx::{to_docx, DocxOptions}, input::document_from_json, markdown::to_markdown};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let source = r#"{"blocks":[{"id":"a","type":"paragraph","content":[
        {"text":"Site visit "},{"text":"EUR 240","marks":[{"type":"bold"}]}
    ]}]}"#;
    let document = document_from_json(source)?;
    let markdown = to_markdown(&document);
    let docx = to_docx(&document, &DocxOptions::default())?;
    std::fs::write("estimate.md", markdown)?;
    std::fs::write("estimate.docx", docx)?;
    Ok(())
}
```

Run it in a fresh directory. It replaces both output files. Look for the bold
price in each one. DOCX keeps editable text and links. List markers are text,
so inserting a paragraph in Word will not renumber later items automatically.

The source in this repository also builds with `default-features = false` and
`features = ["markdown", "docx"]`. That combination requires a newer build than
the published 0.1.0.

[Rust example](https://gotipe.com/docs/resources/rust/#use-a-crate-from-rust)
· [API reference](https://docs.rs/gotipe-export/)
· [MIT license](https://github.com/veniameen/gotipe/blob/main/crates/gotipe-export/LICENSE)
