# gotipe-schema

A copied paragraph can look fine on screen and still break a saved document.
If the copy keeps the original block ID, an edit addressed to that ID is ambiguous.
Use the block editor schema to catch the duplicate before saving.

Run `cargo add gotipe-schema@=0.1.0` in a Rust binary project. Put this in
`src/main.rs` and run `cargo run`.

```rust
use gotipe_schema::{defaults, Block, Document, ValidationError};

fn main() {
    let schema = defaults::default_block_editor();
    let mut doc = Document::new();
    let paragraph = Block::new_paragraph();
    doc.blocks.push(paragraph.clone());
    schema.validate(&doc).unwrap();

    doc.blocks.push(paragraph);
    let errors = schema.validate(&doc).unwrap_err();
    assert!(matches!(
        errors.as_slice(),
        [ValidationError::DuplicateBlockId { .. }]
    ));
}
```

Give each new block its own ID, including any children copied with it. When
reopening the same saved blocks, keep their existing IDs.

[Schema and document API](https://docs.rs/gotipe-schema/0.1.0/gotipe_schema/)
