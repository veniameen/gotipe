# gotipe-crdt

Replicate a GoTipe document across peers that can edit while offline.
A peer can receive the same update again after a connection drops.

## Try duplicate delivery

[Run the Rust example](https://github.com/veniameen/gotipe-collaboration-restore-example/tree/main/rust)
with Git, Cargo and Rust. In an empty directory, run the following commands.

```sh
git clone https://github.com/veniameen/gotipe-collaboration-restore-example.git
cd gotipe-collaboration-restore-example/rust
cargo run --locked --quiet
cargo test --locked
```

Two writers start with `the draft`. Alice adds `Review ` and Bob adds ` by Friday.`.
Both see `Review the draft by Friday.` even after a retry in both directions.

## Wire it into a host

Give each [CrdtDocument](https://docs.rs/gotipe-crdt/0.1.0/gotipe_crdt/doc/struct.CrdtDocument.html)
a distinct peer ID and the same baseline, including block IDs. Feed local steps to
`try_apply_local`. To repeat a delivery, reuse the bytes from `encode_update_since` and
call `apply_remote` on the recipient again. Running the local insertion a second time
would create another edit.

The example uses version 0.1.0, which encodes full replication state in this update.
The host supplies transport and storage. The [Node.js example](https://github.com/veniameen/gotipe-collaboration-restore-example)
shows how to save and reopen the same session.

MIT licensed.
