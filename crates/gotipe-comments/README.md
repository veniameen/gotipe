# gotipe-comments

Open a review thread on a whole document, add a reply and resolve the thread.
Reopening it keeps the original exchange available for the next review.

Run `cargo add gotipe-comments@=0.1.0` in a Rust binary project. Save this as
`src/main.rs` and run `cargo run`.

```rust
use gotipe_comments::{Comment, CommentAnchor, CommentThread};

fn main() {
    let anchor = CommentAnchor::Document;
    let question = Comment::new("beck", "Which timezone do we use?", anchor.clone());
    let answer = Comment::reply("lee", "UTC", question.id.clone(), anchor);
    let mut thread = CommentThread::new(question);
    thread.add_reply(answer);

    thread.resolve("beck");
    assert!(thread.is_resolved());
    thread.reopen();
    assert!(!thread.is_resolved());
    assert_eq!(thread.reply_count(), 1);
}
```

Pass the parent ID when creating the reply. Adding a reply to the thread
appends it as supplied. Your application decides who may resolve a thread
and where to store it.

[Comments and suggestions API](https://docs.rs/gotipe-comments/0.1.0/gotipe_comments/)
