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

[Rust example](https://gotipe.com/docs/resources/rust/#use-a-crate-from-rust)
· [API reference](https://docs.rs/gotipe-export/)
· [MIT license](https://github.com/veniameen/gotipe/blob/main/crates/gotipe-export/LICENSE)
