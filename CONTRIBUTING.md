# Contributing to GoTipe

Thank you for contributing to GoTipe! This guide covers our development workflow.

## Questions and reports

Tried a Markdown edit or export? [Comment on the existing GitHub thread](https://github.com/veniameen/gotipe/issues/2).
Say whether you used a sample or your own file and what happened when you reopened it.
Comments are public. Leave out document text, file names, paths, prices and personal details.

If you are using GoTipe in an application, [ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml)
with installation, migration or saving. Describe your goal and where you are stuck.
A small example and package versions help, but a complete reproduction is optional.
You do not need to follow the development setup below or build this repository.

For behavior that differs from the docs, [report a bug](https://github.com/veniameen/gotipe/issues/new?template=bug_report.yml).
Use a small example without private documents, credentials or customer data. Security problems
go through [private vulnerability reporting](https://github.com/veniameen/gotipe/security/advisories/new).

## Setup

```bash
# Clone
git clone https://github.com/veniameen/gotipe.git
cd gotipe

# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32-unknown-unknown

# Install Node.js (22+) and pnpm
corepack enable && corepack prepare pnpm@latest --activate

# Install Go (1.23+)
# https://go.dev/doc/install

# Start dev infrastructure
docker compose -f infra/docker-compose.dev.yml up -d

# Build WASM
bash scripts/build-wasm.sh

# Install TS dependencies and build
pnpm install && pnpm build

# Start dev
bash scripts/dev.sh
```

## Development Workflow

1. Create a branch: `git checkout -b feat/my-feature`
2. Make changes
3. Run tests:
   - Rust: `cargo test --workspace && cargo clippy --workspace -- -D warnings`
   - TypeScript: `pnpm test && pnpm typecheck && pnpm lint`
   - Go: `cd apps/cloud && go test ./... -race`
4. Create a changeset: `pnpm changeset`
5. Submit PR

## Code Standards

- **Rust:** Follow `cargo clippy` and `cargo fmt` rules
- **TypeScript:** Follow Biome linter rules
- **Go:** Follow `go vet` and `gofmt` rules
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`)

## Testing Requirements

- Rust: >=80% coverage, property tests for CRDT
- TypeScript: >=75% coverage
- Go: >=70% coverage, race detector enabled

## Pull Request Process

1. All CI checks must pass
2. At least one maintainer approval required
3. Squash merge to main
4. Changeset required for any user-facing change

## Architecture Rules

- **Block-first model** — Documents are Block arrays, not ProseMirror node trees
- **WASM owns state** — EditorState lives in Rust/WASM. JS gets ViewState
- **Extension = everything** — All block types, marks, and behaviors are extensions
- **CSS tokens** — Use `--gt-*` variables, `.gotipe-*` classes
- **No JSON WebSocket** — Binary CRDT protocol with zstd compression

## License

Contributions to GoTipe are licensed under the [MIT License](LICENSE).
