# Development checks

Before an edit, choose the behavior, the risk, and the check. A move preserves exports, errors,
CSS order, keys/mount, subscriptions, and formats. A test does not repeat the implementation.

| Change | Targeted check |
|---|---|
| Transactions/schema/history | atomicity, invalid inputs, raw/nested, undo/redo, Unicode |
| JS/WASM | the same semantic scenarios on both engines |
| Rust Markdown and DOCX | Run the feature pair with Cargo defaults off. Check link targets, formatting, merged cells and reader/writer parity. Keep the HTML suite in the all-features run. |
| Markdown/clipboard | structure/marks/bytes, nested selection, safe cut, roundtrip |
| Adapters | StrictMode/late resolve/destroy, creation failure without an unhandled rejection, subscriptions, stable snapshot, SSR |
| UI/menus/DnD | real gestures, keyboard/focus/read-only, resize/scroll, light/dark |
| E2E fixture setup | delayed editor-hook publication, failure without mutation when the hook is absent, then the affected interaction specs |
| E2E failure diagnostics | preserve the assertion and original error, bound capture work, collect the affected test, then inspect hosted results and retained artifacts |
| CRDT | 2–3 peers, different delivery orders, duplicates/reconnect, convergence |
| Cloud/SDK | another role/user/scope, malformed payload, storage failure, 204/errors |
| Export | a consumer/format validator, Unicode, no format substitution |
| Packages | tarball/files/license/exports, ESM/CJS/types, a clean consumer, optional peers a bundler can leave out |
| Documentation (docs-site) | `pnpm check:docs-site`: nav.json, front matter, codec reads every page, links and anchors, Context7 description and rule limits, GitMCP HTML detection on guide sources and the agent index, repository `llms.txt` links to listed Markdown pages, React Markdown (in-memory and tab autosave), offline Markdown check, two Markdown drafts, local collaboration and Node export ZIPs with checksums in the agent index and skill, the Vue Markdown ZIP and its checksum in the Vue package README, framework guide, agent index and skill, the offline checker and its checksum in the root README and installation guide, direct browser links for local Markdown editing and export in the README, agent index, skill, Introduction (editing), and corresponding React or conversion guide, the same download pairs in the React, collaboration overview, collaboration provider and both Node export guides, absolute HTTPS destinations for root README Markdown links outside the page, local files for GitHub `blob/main` links |
| Starters (`examples/`), `registry.json` | `pnpm check:examples`: install from npm, build, open in Chromium (production and dev server), verify Vite `?markdown` open, edit, download, invalid input, discarded switch, reopen and undo isolation, a literal edit inside emphasis with a timestamp, changes in two paragraphs, partial undo, redo and byte-exact undo after a save for text and a task, install both registry items separately with the shadcn CLI |

## Commands

```sh
pnpm check:architecture
pnpm check:architecture:release
pnpm --filter @gotipe/react exec vitest run --maxWorkers 2
pnpm typecheck
pnpm lint
pnpm build
pnpm test
pnpm check:packages
pnpm check:consumer
pnpm check:bundles
pnpm check:theme
pnpm check:docs-site
pnpm check:examples
pnpm check:exports
pnpm check:pdf-regression
pnpm check:cargo-release
python3 scripts/collect-rust-licenses.py --check
python3 scripts/collect-cloud-licenses.py --check
cargo fmt --all -- --check
cargo test --locked -p gotipe-export --no-default-features --features markdown,docx
CARGO_BUILD_JOBS=2 cargo test --locked --workspace --all-features
cargo clippy --all-targets --all-features -- -D warnings
pnpm build:wasm
pnpm build:export-wasm
pnpm build:converter
pnpm exec playwright test
(cd apps/cloud && go test ./... -race)
```

For an intermediate run, choose a workspace filter or a file. Run the full checks on the
final tree. Do not work around skip/timeout errors. Browser matrix: Chromium,
Firefox, WebKit; 320/375/768/1024/1440 and a resizable container. Check not only the
page overflow but also the available editor width and interactions.

A visible playground surface does not guarantee that its development editor hook has been
published. Notion and atoms fixtures use `e2e/helpers/editor-readiness.ts` to wait for a
callable `setContent` before seeding. Keep the wait read-only and the single guarded mutation
outside polling. Do not let optional chaining silently skip the seed; a missing hook must
fail setup without changing the document, focus or selection.

The floating PageEditor toolbar viewport assertion records its original bounding-box reads
through `e2e/helpers/floating-toolbar-diagnostics.ts`. On failure, it attaches the last 32
samples, predicate results and a later viewport/selection snapshot. The snapshot and screenshot
each have a two-second capture limit; they do not extend the assertion's five-second timeout
or change its geometry predicate. Capture errors are logged without replacing the assertion
error. The normal E2E workflow retains available test artifacts for seven days even when a
retry recovers the failure.

For a bounded hosted reproduction, dispatch **WebKit Toolbar Diagnostic** at the commit being
investigated. It runs only that test on Ubuntu 26.04, five times with one worker and zero
retries, and keeps failed-attempt traces, the JSON result and runner metadata. Its concurrency
group is separate from the full E2E matrix. A clean diagnostic run means the failure was not
reproduced in those five attempts; it does not establish that an intermittent failure is fixed.

Typing latency on a long page is measured, not asserted:
`GOTIPE_E2E_CHANNEL=chrome node scripts/perf/typing-latency.mjs --label <name>` builds the
technical consumer `apps/playground/tests/perf` (production React, JS engine, a generated page of
about 258 KiB and 7,384 blocks, and a small one), types 50 keys in the middle of the page and
writes the median and p95 from `keydown` to the next frame to `output/perf/`; it fails when the
emitted Markdown differs from the page by more than the typed text. `--profile` also saves a CPU
profile. Run it alone (a heavy run) and compare runs of one machine only. What keeps the cost of a
key press from growing with the document is pinned by unit tests: `core/tests/engine-states.test.ts`,
`core/tests/render-correction.test.ts`, `react/src/content/plain-blocks.test.tsx`,
`markdown/src/fingerprints.test.ts`.

A review whose proposals are still being written is measured the same way:
`node scripts/perf/live-review.mjs --label <name>` opens `live.html` of the same consumer (the
long page and a small one), grows the texts of four proposals 12 times a second for 10 seconds,
all in one update and then each on its own beat, and writes to `output/perf/` the time from an
update to the next frame, the length of every frame (a frame longer than one and a half of the
display's own counts as late) and what the browser spent per update (Chromium's own counters).
Each text is a section of many blocks; `--text paragraph` writes one long paragraph instead, which
tells the cost of a growing text from the cost of a new block coming to a long page (the browser
restyles the page's blocks when a block is inserted between them). `--profile` saves a CPU
profile. Run it alone and compare runs of one machine only.
What keeps an update from binding and drawing everything again is pinned by unit tests:
`suggestions/src/review-live.test.ts`, `react/src/content/plain-blocks.test.tsx`,
`block-editor/src/review/review-live.test.tsx`.

Reports/traces/screenshots go to the ignored `output/`. Record the command, the tools,
the tree/commit, and the result/limitations. An old CI run does not confirm the current code.
Publishing is not part of local acceptance and is not run automatically.

`check:packages` checks the MIT declaration and the `LICENSE` file of every GoTipe package,
including the unpublished Vue UI. `check:consumer` verifies the MIT notices of installed
packages. Bundled third-party files keep their own notices.

`check:consumer` packs all public packages and installs the real tarballs
into a separate directory with workspace links disabled and strict peer dependencies.
Local overrides allow only internal versions that are not yet published;
the sources do not replace the contents of the archives. It checks all JS exports in ESM/CJS,
declarations without `skipLibCheck`, headless SSR/Markdown, a PDF/DOCX call, and a single
`GoTipeError` across all `@gotipe/core` entry points in ESM and CJS (D-166).
The command requires a prior build of JS, core WASM, and the optional export WASM.

`pnpm check:consumer --vue-min` also installs the packed Vue adapter, core and Markdown
with Vue 3.4.0 in a second project. This is the CI check and can fetch the older peer from
the registry. Both consumers compile `scripts/quality/vue-consumer.ts` with declaration
checking enabled. A declaration inferred against newer Vue types may use more generic
arguments than the minimum peer supports even when the JavaScript runs on both.

`check:packages` also holds the packed JS of every package with optional peers (`@gotipe/wasm`,
`@gotipe/export-wasm`, `shiki`) to the rule of webpack and Turbopack, the bundlers of Next.js: an
app that leaves a peer out builds only if each `import()` or `require()` of it is written
directly inside a `try` block. A static import, one in a `catch`, `finally` or callback, or one
guarded by `.catch()` fails those builds with `Module not found`. esbuild and Rolldown accept
more, so they cannot stand in for the check (`scripts/quality/optional-peers.mjs`). An entry
named after a peer, `@gotipe/block-editor/shiki`, may require it.


`check:examples` treats the starters as their users get them: each is copied to a temporary
directory outside the workspace, installed from npm (Next.js, Vite and the published
`@gotipe/*` releases), built, served as a production build and as a dev server, and opened in
Chromium: the welcome document shows, typed text lands in it, the `/` menu opens and a `dark`
class on `<html>` gives the dark palette; a console error or a failed request fails it. The Next.js check also types at `/draft`,
reloads the tab, undoes a second edit and verifies that a corrupt draft survives a failed read.
The pinned shadcn CLI builds the registry. Install each item in a separate Next.js starter stripped of GoTipe
and check the production build. Each installed TSX must retain the full notice from
`LICENSE-MIT` after the client directive. The ready UI uses the default `@/components` alias and the
same browser checks. The headless file component must land in `@/widgets` with no copy in
`components/`, build on its own and bring only three direct GoTipe dependencies. Verify
its callback preserves the YAML header, CRLF and emphasis after typing. Every `@gotipe/*` range of a starter
must take the latest release, and the Vite starter's editor must be the Next.js one without
`"use client"`. The check needs the network and Playwright's Chromium (`GOTIPE_E2E_CHANNEL`
picks another channel). The Starters workflow runs it on changes to the starters, weekly and
after each release.

JavaScript size is checked against the [full import graph](javascript-budgets.md),
not only the entry file. For a full local acceptance run, limit Turbo to
`--concurrency=2` and Vitest to `--maxWorkers=2`; the WASM scripts use
at most two Cargo/Binaryen workers by default.

The built WASM modules (`packages/wasm/pkg`, `packages/export-wasm/pkg`) are inputs to the
`@gotipe/wasm#build` and `@gotipe/export-wasm#build` tasks in `turbo.json`. After `pnpm build:wasm`
or `build:export-wasm`, Turbo rebuilds and rechecks everything that depends on them once,
and engine tests do not come from a cache produced against the previous binary.

`check:pdf-regression` saves native PDFs from a fixed corpus and compares
them with the real public WASM export. The independent validator uses Poppler
(`pdfinfo`, `pdftotext`, `pdftohtml`) and Python `pypdf`: Unicode, page geometry,
pagination, marks, links, images, merged tables, and explicit errors. These tools
are needed locally. Hosted CI, E2E and release jobs share
`.github/actions/setup-pdf-validators/`: apt installs `poppler-utils`, `actions/setup-python`
selects Python 3.12, and a virtual environment under `RUNNER_TEMP` installs the pypdf 7.4.2
wheel from PyPI. The action's `requirements.txt` owns the version and SHA256 pin; pip uses
`--require-hashes --only-binary=:all:`. The environment's `bin` directory is added to
`GITHUB_PATH`, so the existing `python3` validator calls use that isolated installation.
For local checks, install Poppler and the same requirements in a Python virtual environment,
then put its `bin` directory first on `PATH`. Use Python 3.12 to match the hosted interpreter.
The current corpus needs only the base pypdf wheel, not crypto or image-extraction extras;
reassess and pin those dependencies if the validators start using such features.
The browser corpus is in `e2e/pdf-export.spec.ts` and is part of the overall suite.

## Editor UI geometry

`e2e/editor-visual-audit.spec.ts` walks the playground editors: PageEditor (Page), BlockEditor
(Block), and BlockEditor with a page header and a counter (Views). It covers the notion, docs, modern, and
minimal views, light and dark themes, and widths 320, 375, 768, 1024, and 1440. The audit document
(`e2e/helpers/visual-audit/document.ts`) contains every block: headings, nested lists and
tasks, a quote, a callout, code, a formula, a table, an image with a caption and an empty one, a file, an embed,
a toggle, columns, a divider, a right-to-left paragraph. The pointer is placed on each block, and
the check requires that:
- the handle does not cover text, a checkbox, a marker or number, a callout icon, a field, or an image, and
  sits inside the editor, the screen, and all clipping containers;
- the handle's center is on the block's first line (tolerance 2.5 px): the first line of its editable text,
  the top row of an image, the file name or embed address line, the table header row;
- in modern and minimal there is no handle; a cell has a row or column handle in its own gutter, not on the text;
- columns do not extend past each other or past their block, and the page header and counter sit in the text column;
- the bubble menu over a word at the start and at the end of a line, the slash menu at the bottom of the screen and from "+", the handle menu,
  "Turn into", and the handle tooltips are on screen; the page does not scroll sideways.

The full sweep (120 configurations) runs in Chrome, a sample of six in Firefox and WebKit; the network
outside localhost is cut off. A violation leaves a snapshot with the frames of the handle (red) and of what it
touched (blue) in `output/editor-visual-audit/<browser>/<configuration>/`, and the configuration's result is
in the adjacent JSON:

```sh
GOTIPE_E2E_CHANNEL=chrome GOTIPE_E2E_PORT=5420 pnpm exec playwright test e2e/editor-visual-audit.spec.ts
```
