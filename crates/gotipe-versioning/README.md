# gotipe-versioning

Compare two versions of a paragraph and find the text a reviewer added.
Here a delivery window changes from “June” to “June 12”.

Comparing documents needs no snapshot compression. In a Rust binary project,
run `cargo add gotipe-versioning@=0.1.0 gotipe-core@=0.1.0 --no-default-features`
to leave that feature off. Save this as `src/main.rs` and run `cargo run`.

```rust
use gotipe_core::{Block, Document, Step};
use gotipe_versioning::{TextChange, VersionDiff};

fn main() {
    let mut doc = Document::new();
    doc.blocks.push(Block::new_paragraph());
    let id = doc.blocks[0].id.clone();
    let insert = |offset, text: &str| Step::InsertText {
        block_id: id.clone(),
        offset,
        text: text.into(),
        marks: vec![],
    };
    let original = insert(0, "June").apply(doc).unwrap();
    let revised = insert(4, " 12").apply(original.clone()).unwrap();

    let diff = VersionDiff::compute(&original, &revised);
    assert!(matches!(
        diff.text_changes.as_slice(),
        [TextChange::Inserted { block_id, offset: 4, text, .. }]
            if block_id == &id && text == " 12"
    ));
}
```

Keep the paragraph ID stable between versions. Recreating it with a new ID
produces a removed block and an added block. The comparison also cannot tell
you who typed the extra characters.

[Version and diff API](https://docs.rs/gotipe-versioning/0.1.0/gotipe_versioning/)
