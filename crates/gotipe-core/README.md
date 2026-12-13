# gotipe-core

Apply an edit to a GoTipe document in Rust. This transaction inserts a compass
and then a space after it. Both steps use the same offsets as a browser editor.

Run `cargo add gotipe-core@=0.1.0` in a Rust binary project. Replace
`src/main.rs` with the following code and run `cargo run`.

```rust
use gotipe_core::{defaults, Block, Document, EditorState, Step, Transaction};

fn main() {
    let mut doc = Document::new();
    doc.blocks.push(Block::new_paragraph());
    let id = doc.blocks[0].id.clone();
    let state = EditorState::new(doc, defaults::default_block_editor());
    let insert = |offset, text: &str| Step::InsertText {
        block_id: id.clone(),
        offset,
        text: text.into(),
        marks: vec![],
    };

    let tx = Transaction::new()
        .with_step(insert(0, "🧭"))
        .with_step(insert(2, " "));
    let edited = state.apply(tx).unwrap();
    assert_eq!(edited.doc().blocks[0].text_length(), 3);
    assert!(state.doc().blocks[0].is_empty());
}
```

The compass occupies two UTF-16 code units and four UTF-8 bytes. Passing
offset `1` for the space would split a surrogate pair and fail the transaction.
Keep the state returned by `apply` to continue editing.

[Editor state and transaction API](https://docs.rs/gotipe-core/0.1.0/gotipe_core/)
