# gotipe-ai

An inline completion can arrive after the writer has moved on. Use
`SuggestionState` to keep a late response from replacing a newer suggestion.
This example runs locally with two simulated responses.

Run `cargo add gotipe-ai@=0.1.0 gotipe-core@=0.1.0` in a Rust binary project.
Put this in `src/main.rs` and run `cargo run`.

```rust
use gotipe_ai::SuggestionState;
use gotipe_core::Block;

fn main() {
    let block = Block::new_paragraph();
    let mut state = SuggestionState::new();
    let first = state.start_request();
    let second = state.start_request();

    state.set_streaming(second, "Meet at noon", block.id.clone(), 0);
    state.set_streaming(first, "Meet at ten", block.id, 0);
    state.complete(second);
    let accepted = state.accept().unwrap();
    assert_eq!(accepted.text, "Meet at noon");
    assert!(state.accept().is_none());
}
```

Keep the request ID with each response. Starting another request advances the
ID. Accepting a suggestion returns its text and position. Your editor still
needs to check that position and apply the edit.

[Suggestion state and provider API](https://docs.rs/gotipe-ai/0.1.0/gotipe_ai/)
