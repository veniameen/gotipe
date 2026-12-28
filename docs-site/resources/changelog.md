---
title: Changelog
description: Release notes of GoTipe, newest first, grouped by package.
---

## 0.1.9

All GoTipe packages in this release are [free under MIT](/docs/resources/licensing).
The first MIT versions of `@gotipe/block-editor`, `@gotipe/theme` and `@gotipe/ai-ui` are
**0.1.7**. Update the editor and theme together. The editor now requires
`@gotipe/theme@^0.1.7`. For an existing app, [check your lockfile](/docs/resources/licensing#check-an-existing-installation).

| Package version | Packages in the `@gotipe` scope |
|---|---|
| 0.1.7 | `core`, `react`, `vue`, `svelte`, `solid`, `block-editor`, `theme`, `ai-ui` |
| 0.1.4 | `markdown`, `i18n`, `comments`, `suggestions` |
| 0.1.3 | `ai`, `wasm`, `export` |
| 0.1.2 | `migration`, `export-wasm`, `collaboration`, `versions` |

### HTML export in Rust

- The optional HTML exporter uses [ammonia 4.2.7](https://rustsec.org/advisories/RUSTSEC-2026-0716.html)
  for sanitization. The PDF and DOCX WebAssembly build does not enable HTML.
- The v0.1.8 source tag did not publish npm packages. Its security check stopped the
  release before publication.

### React editor and theme

- Formatting toolbars stay on one row. The [fixed toolbar](/docs/ui/fixed-toolbar) uses
  a compact plus for inserts. On narrow screens, open More for the remaining commands.
- Image controls stay in a single row. On small images the row floats above or below
  the picture so you can still drag the resize handles. Escape closes the options menu
  and restores focus to its trigger.

### Markdown and migration

- With a source snapshot, toggling a task preserves the original list indentation and
  markers where possible. Edits near unchanged emphasis, links or literal labels such
  as `[03:12]` keep more of their spelling when it is safe to reuse the source.
- Tiptap and ProseMirror hard breaks retain link and formatting marks. Extra break
  fields appear in `unmapped`.

### Core, adapters and WebAssembly

- Replacing a selection with an input method preserves surrounding spaces and the first
  selected character's formatting. Nonbreaking spaces survive the committed edit.
- The [Vue adapter](/docs/frameworks/vue#install) fixes TS2707 on `EditorContent` with
  Vue 3.4 and early Vue 3.5. The Solid adapter declares its Solid 1.x dependency.
- The editor and export WebAssembly modules use `serde_json` 1.0.157. The JavaScript APIs
  and document format are unchanged.

### Examples and guides

- [Add a Markdown file component](/docs/frameworks/react#add-markdownfile-to-an-existing-app)
  with shadcn or try the [React autosave example](/docs/frameworks/react#react-markdown-editor-with-autosave).
  Both registry items respect your configured components directory.
- [Check a task in your own Markdown file](/docs/getting-started/introduction#check-a-task-in-your-own-markdown-file)
  without writing to disk or [audit a Tiptap document](/docs/guides/audit-tiptap-json-before-migration)
  before importing it.

## 0.1.7

Next.js builds an app that leaves out the optional WASM packages, with Turbopack and with
`next build --webpack`: `@gotipe/wasm` for the Rust engine and `@gotipe/export-wasm` for PDF and
DOCX. Released packages: `core` (0.1.6) and `export` (0.1.2); the others keep their versions and
peer ranges. The release is numbered 0.1.7 because 0.1.6 was the number of the previous one.

### @gotipe/core

- An app that doesn't install `@gotipe/wasm` builds in Next.js and needs no alias of
  `@gotipe/core` to `@gotipe/core/js`. Before, Next.js stopped at
  `Module not found: Can't resolve '@gotipe/wasm'`. `next build --webpack` lists the missing
  package as a warning. Without it, `engine: "auto"` runs on the JS engine and logs a warning, and
  `engine: "wasm"` rejects with `WASM_INIT_FAILED`, whose message now names `@gotipe/wasm` and
  says to install it or pass `engine: "js"`. With the package installed nothing changes.

### @gotipe/export

- An app that exports HTML, Markdown or plain text and doesn't install `@gotipe/export-wasm`
  builds in Next.js. Before, the optional import stopped the build with
  `Module not found: Can't resolve '@gotipe/export-wasm'`. `exportToPdf` and `exportToDocx` still
  reject with `EXPORTER_UNAVAILABLE` without the package; the error's `cause` now tells a package
  that could not be imported from a `.wasm` file that failed to load.

## 0.1.6

The `docs` view's outline scrolls the box the page is in, and keys pressed in a widget inside the
text stay with that widget. Released packages: `block-editor` and `ai-ui` (0.1.6) and `ai`
(0.1.2). `ai-ui` goes from 0.1.1 to 0.1.6 because it shares its version number with
`block-editor`; its peer ranges are unchanged.

### @gotipe/block-editor

- The `docs` view's outline scrolls the box the page scrolls in, such as a host's panel or a demo
  window, and leaves the page around that box where it is. Before, a link scrolled every box up to
  the page, and the heading could end up under the host's fixed header. With no such box, or one
  that cannot scroll, the page scrolls as before and keeps to the heading's `scroll-margin-top`.

### @gotipe/ai

- A key pressed in a widget inside the text, such as a host's field or a button, is left to that
  widget: Tab there no longer accepts the ghost text, and Escape there no longer dismisses it.

### @gotipe/ai-ui

- `AiGhostText`: a key pressed in a widget inside the text is left to that widget. Tab there no
  longer accepts the ghost text, and no key there dismisses it.

## 0.1.5

Placement fixes for review cards, a host's element in the page's flow, a selection's and a
bookmark's place in the Markdown file, proposals shown while they are still being written, and
more tokens. Released packages: `core` (no changes of
its own), `react`, `theme` and `block-editor` (0.1.5), `markdown`, `suggestions` and `comments`
(0.1.3). `block-editor` 0.1.5 needs `react` 0.1.5, `theme` 0.1.5, `markdown` 0.1.3 and
`suggestions` 0.1.3.

### @gotipe/react

- `afterBlock?: { blockId, node } | null` on `EditorContent` and `Editor` (type `BlockSlot`): the
  host's element in the flow after the top-level block that is or holds `blockId`
  (`.gotipe-block-slot`, a widget outside the text and the file).
- `FloatingPlacement` gains `"top-start"`.
- A block with decorations is drawn again only when its own decorations or children changed, and
  of a growing group of suggested blocks only the new and the changed ones.
- The block after a suggested table stands as after a table (`--gt-flow-block`): no line for
  screen readers stands between them any more.

### @gotipe/markdown

- `textOffsetToMd(map, blockId, offset, bias?)`: at a mark's edge, `"after"` (default, as before)
  or `"before"` its delimiters. New `textRangeToMd(map, from, to)`: a text range without
  delimiters at its edges.

### @gotipe/block-editor

- Review cards: placed by their measured height (`"above"` no longer assumes 188 px), by the
  edited row's marks rather than a whole changed list, by a new block's text line, and with
  `--gt-review-card-gap` between card and row.
- `afterBlock` on `BlockEditor` and `PageEditor`; its keys and input stay the host's.
- Keys pressed in a host's element inside the page (an inline page icon, `afterBlock`) go on to the
  host's listeners on `document` and `window`; the editor, its shortcuts and its open menus take
  none of them.
- `PageEditorHandle`: `selectionMarkdownRange()`, `bookmark(point?, bias?)` (a place that follows
  edits, splits and joins, and comes back with its text) and `markdownOffset(point, bias?)`.
- `reviewLanePointer`: the host's own arrow for the pointer lane cursor.
- The review shows proposals that are still being written (`live`): the text grows in place
  without the reveal and takes no decision until it is whole; its unfinished Markdown is shown
  as text, and the space it ends with stays; its typing caret and its cursor stand at one point,
  just after the text's last letter on its row, inside inline code's plate when the text ends in
  code. Proposals at one point stand by `order`. A lane has several cursors (`id`, `name`,
  `compact`), placed again when web fonts have loaded; the cursor of a growing proposal waits
  where its text will start and follows it,
  and a cursor's flag that has no room at the page's right edge stands left of it
  (`data-chip-side="right"` or `"left"`, physical sides).
  Only what changed is bound and drawn again, and `onStatesChange` is called only when a state
  changed, no longer on every edit of the document.
- A page title with an inline icon is named by its text alone, and its empty prompt starts after
  the icon.

### @gotipe/suggestions

- A proposed new block's text stands in its own `.gotipe-sug-block-ins-text` span.
- `ReviewProposal.live` and `order`, `ProposalState.live` (its `status` stays `"pending"` or
  `"stale"`), the class `gotipe-sug-live` on the end of a growing text, `LaneCursor.id`, `name`
  and `compact`, and an opaque `createReviewCache()` for `computeReviewDecorations` to bind only
  what changed. The ids of new blocks are the binding's own, not a contract.
- A change of behaviour in a rare case: inline insertions of several proposals at one offset
  stand by `order`, then as listed; they used to stand in the order of their ids.

### @gotipe/theme

- Tokens: `--gt-review-card-gap`, `--gt-lane-pointer-at`, `--gt-lane-pointer-outline`,
  `--gt-lane-pointer-outline-width`, `--gt-lane-pointer-tip-x`, `--gt-lane-pointer-tip-y`,
  `--gt-sug-block-ins-text-tint`, `--gt-sug-ins-radius`, `--gt-sug-block-ins-text-radius`, `--gt-table-head-min-width`, `--gt-list-item-text-inset`,
  `--gt-sug-live-caret-width`, `--gt-sug-live-caret-color`, `--gt-lane-cursor-move`, `--gt-lane-chip-gap`,
  `--gt-lane-chip-flip-x`, `--gt-lane-chip-flip-y`, `--gt-inline-code-wrap`,
  `--gt-head-after-heading`, `--gt-flag-label-size`, `--gt-flag-label-leading`,
  `--gt-table-code-radius`, `--gt-table-add-room`. Defaults keep the 0.1.4 look.
- `--gt-table-add-room`: the room under an editable table for the bar that adds a row. With none
  (`0`) the bar stands over the top of what follows only while the pointer is on the table or
  the keyboard on the bar, and otherwise takes no clicks.
- A fix of the default look: a suggested table stays a table. Its cells are square and keep their
  own fill (a head fill too) under the lane's tint; they used to be rounded and lose the fill.
- Outside the docs view, an element added to the text no longer makes the browser restyle the
  whole page (the outline's `:has()` rules ask for the view first).

## 0.1.4

Fixes for stored files and the inline page icon, two host options and more tokens. Released
packages: `core`, `react`, `theme` and `block-editor` (0.1.4).

### @gotipe/core, @gotipe/react

- `EditorHost.discardAsset` is called on every path where `saveAsset` stored a file that was not
  inserted: paste and drop through paste rules (images included), and the image and file blocks'
  upload, replace, crop and placeholder drop. A document that changed during such a save is
  `ASSET_SAVE_FAILED`, not `CLIPBOARD_FAILED`. A `src` the document shows is never given up (a host
  may return the same `src` for the same file). New export `discardSavedAsset(editor, asset)`.
- A host's `saveAsset` and `resolveAsset` are called as its methods, so a host object or class keeps
  its `this`.

### @gotipe/block-editor

- `iconPlacement: "inline"`: the host's icon stays accessible (no `aria-hidden`), and its keys and
  input no longer reach the editor; its clicks still close the editor's open menus.
- `reviewCardPlacement: "below" | "above"` (default `"below"`) and `reviewLaneCursor: "caret" |
  "pointer"` (default `"caret"`): where a review card opens on a narrow page, and a lane's cursor as
  an arrow with a name chip.
- Russian: a no-break space after «не» in the stale suggestion's text.

### @gotipe/theme

- Tokens: `--gt-media-row-label-size`, `--gt-media-row-button-size`, `--gt-media-row-button-pad`,
  `--gt-media-row-button-min-w`, `--gt-sug-del-active-fill`, `--gt-table-head-tracking`,
  `--gt-sug-replace-gap`, `--gt-list-item-inset`, `--gt-lane-pointer-size`,
  `--gt-lane-pointer-chip-x`, `--gt-lane-pointer-chip-y`, `--gt-lane-pointer-chip-radius`.
  Defaults keep the 0.1.3 look.

## 0.1.3

Hosts that embed `PageEditor` get a reliable first focus, one undo step for a group of changes,
more of the look as tokens, and three new host options. Defaults keep today's look and behavior
except where a fix says otherwise. Released packages: `core`, `react`, `i18n`, `theme` and
`block-editor` (0.1.3), `wasm` (0.1.2).

### @gotipe/core, @gotipe/wasm

- `editor.batch(fn)`: every change committed while `fn` runs is one undo step, on both engines
  and under collaboration.
- `editor.focus(position)` puts the caret in place before the `focus` event; the
  `selectionChange` of the move comes after it.

### @gotipe/block-editor

- `autoFocus` comes after the effects of the render `onReady` causes, not on a frame.
- `PageEditor` passes `EditorHost.discardAsset` on (it dropped it in 0.1.2).
- `iconPlacement: "inline"` puts the page's glyph in the title's row.
- The "/" menu: `slashMenu.renderIcon` and `renderMeta` (`slashRenderIcon`, `slashRenderMeta` on
  `BlockEditor`); `undefined` keeps the built-in icon or shortcut. The row classes are documented.
- A suggested block's card stands at its text, past its marker or checkbox.
- Inserting a block from the title and replacing an empty paragraph are one undo step.

### @gotipe/react, @gotipe/i18n

- `media.placeholder: "row"` draws an empty image or file block as one row with "Choose a file…";
  `media.captionName` shows an image's file name as a quiet hint where it has no caption, not
  written to the document.

### @gotipe/theme

- Tables: the last row's line yields to a host's cell border; tokens for the gap after a heading,
  the grid and frame, the head, the first column, the row height, inline code in a cell and
  content-sized shared columns (`--gt-table-shared-layout: auto`).
- Lists: `--gt-list-item-gap`, `--gt-flow-between-lists`.
- Suggestions: tokens for the insertion line, a new block's tint and underline and the stale look.
- The compact media row, the caption hint and the glyph in the title row: `--gt-media-row-*`,
  `--gt-caption-hint-color`, `--gt-page-icon-inline`, `--gt-page-icon-inline-gap`.

## 0.1.2

Typing in a long document is fast, and hosts that embed `PageEditor` get the props and tokens
they needed. Defaults keep today's look and behavior except where a fix says otherwise.

### Typing in long documents

A key press on a Markdown page of about 7,400 blocks went from about 415 ms to about 30 ms to the
next frame (Chromium, JS engine). The work of a key press no longer grows with the document: the
JS engine keeps what it knows of unchanged blocks, the render check reads only changed blocks,
React redraws only the blocks that changed, and the page writes its draft from kept block
fingerprints. The Markdown written is the same byte for byte. New for custom views:
`BlockViewComponent.pure`; for the writer: `serializeMarkdown(doc, snapshot, { fingerprints })`.

### @gotipe/block-editor

- `PageReviewProps.onDeleteComment(id)`: a delete button (trash icon, "Delete comment") at the end
  of the open comment card's head. `false` keeps the card; a throw is `COMMENT_ACTION_FAILED`.
- `PageEditor` handle: `flush()` sends a pending draft at once and returns the Markdown;
  `setMarkdown(text)` replaces the document even with the same text as the last `markdown`.
- `PageEditor` props: `icon` and `header` (a page head above the title), `slashMenu` (commands,
  groups and opt-in descriptions of the `/` menu), `reviewLayout` (`auto`, `inline`, `margin`)
  `narrow` (keep the wide or the host's sizes in a narrow container) and `media`
  (`{ links, inlineErrors }` for the image and file placeholders), `undoableReplace` (load an
  external text without an undo step). `BlockEditor` gets
  `slashGroups`, `slashDescriptions`, `narrow` and `media`; `SlashMenu` gets `descriptions`.
- Fixes: a host `resolveAsset` returning `null` shows the asset as unavailable instead of
  requesting its raw path; `autoFocus` comes a frame after `onReady`; `insertBlock` from the page
  title inserts under the title; an image or file placeholder is not written to the file as
  `![](<>)`; a `review` without `comments` no longer re-renders in a loop.

### @gotipe/theme

- `--gt-comment-soft` and `--gt-ai-ghost` (and the new part colours) are unset by default and fall
  back to their base colours where they are drawn, so base colours set on a container reach them; `data-gt-narrow="off"` switches off the narrow container sizes.
- New tokens: `--gt-check-fill`, `--gt-check-line`, `--gt-card-name-size`,
  `--gt-card-name-weight`, `--gt-card-button-size`, `--gt-sug-ins-bar`,
  `--gt-sug-ins-underline` (and `-style`, `-thickness`, `-offset`), `--gt-sug-changed-bar`,
  `--gt-sug-changed-bar-width`, `--gt-image-radius`, `--gt-image-ring`, `--gt-image-ring-color`,
  `--gt-caption-color`, `--gt-caption-size`, `--gt-caption-leading`, `--gt-image-empty-bg`.
- Fixes: a list after a heading or a paragraph gets the flow gap of the Atlas;
  `.gotipe-btn-secondary` has its own rule (filled when it is the only button).

### @gotipe/react, @gotipe/vue

- Table columns without a stored width share the text column instead of being 160 px wide.
- `MediaOptionsContext` and `useMediaOptions` (`@gotipe/react`): hide "By link" or the failure
  text in the image and file placeholders; failures shown only there are then reported.

### @gotipe/suggestions

- A suggested new list item stands as its own item, pending or stale.

### @gotipe/core

- A host `saveAsset` that throws is reported as `ASSET_SAVE_FAILED`, not as a clipboard error.
- `EditorHost.discardAsset`: a file `saveAsset` stored that a paste or drop then did not insert.

## 0.1.1

Every npm package now has a README on npm, with installation, a short example and links to these
docs, and a one-line description in npm search. The code is the same as in 0.1.0.

## 0.1.0

The first public release. Every npm package and every Rust crate on crates.io starts at
`0.1.0`. Licenses per package are in [Licensing](/docs/resources/licensing).

### All packages

- Archives contain only built entry points, styles and license files. Every packed export and
  every ESM and CommonJS entry is checked before release.

### @gotipe/core

- Two engines behind one API: `createEditor({ engine: "auto" | "wasm" | "js" })`. `"auto"` loads
  the WASM core and falls back to the JS engine. The `@gotipe/core/js` entry has the same API and
  no reference to `@gotipe/wasm`, which is an optional peer, for hosts with a strict CSP.
- Host integration through `EditorHost`: `saveAsset`, `resolveAsset`, `openLink` and `onError`;
  `editor.reportError`, `editor.openLink` and `toSafeHref`; the events `error`,
  `editableChange` and `decorationsChange`.
- Read-only at runtime with `setEditable` and `isEditable`. Links never navigate on their own:
  Cmd/Ctrl+click, or any click when read-only, goes through `host.openLink`.
- `setContent(doc, { preserveSelection, addToHistory })` keeps the caret and never steals focus.
- Decoration layers with `setDecorations`: inline ranges, widgets, node classes and phantom
  blocks. Widget text never counts in offsets (`createTextWalker`).
- Atomic validation of documents and transactions; Unicode-safe selection and undo on both
  engines; transaction filters and previews (`addTransactionFilter`, `previewTransaction`);
  typed document snapshots; staged command selections; an owned mounted element. Collapsed marks
  are validated against the node schema, and nested insertions respect custom `childTypes`.
- A transport-free collaboration port for the WASM engine: `enableCollaboration`,
  `getCollaborationUpdate`, `receiveCollaborationUpdate`.
- `serializeHtml`, a DOM-free document serializer. `renderToHtml` from `@gotipe/core/server`
  takes `classPrefix`, `inlineStyles` and custom block renderers. Text color and colored
  highlight marks serialize with inert CSS color validation.
- The document palette: `DOCUMENT_TEXT_COLORS`, `DOCUMENT_HIGHLIGHT_COLORS` and
  `documentColorStyle(value)`. A color mark stores the light print color, so exports keep it;
  editors render palette values through theme tokens, so marks follow light and dark.
- Input methods: a composition is committed once from the DOM, and shortcuts match the physical
  key on non-Latin layouts. A document, history or collaboration change during a composition
  interrupts it safely, reports the text as a recoverable `COMPOSITION_CONFLICT` and emits
  `compositionInterrupted`; presence decorations wait until the composition ends.
  Shift+Enter inserts a soft break in WebKit too.
- `getDOMSelection()` reads the native selection without side effects.
- Tasks can have sub-tasks: Tab nests a task under the one above it and Shift+Tab lifts it.
- Structural blocks are inserted into a parent the schema allows; table and column sizes are
  validated before a change; inserting a block from the toolbar and its slash trigger is one undo
  step; nested to-do items render in both editor views.
- A new callout has no emoji by default, in the JS and Rust schemas alike. The `agent` callout
  value is deprecated and serializes as `> [!NOTE]`.

### @gotipe/markdown

- A lossless GFM ⇄ GoTipe codec with its own parser in TypeScript and Rust. An unchanged file
  round-trips byte for byte; after an edit only the changed top-level blocks are rewritten.
- Front matter, HTML, footnotes and link definitions are kept as they are. Block IDs survive
  re-parsing, and a text ⇄ Markdown offset map supports anchors.
- Lists nested under a task and task lists nested under a list item (`- [ ] a` followed by
  `  - [ ] b`) are read and written instead of falling back to raw Markdown.

### @gotipe/react

- Decorations in `TextRenderer`; `blockViews` and `placeholder` on `Editor` and
  `EditorContent`; `GoTipeI18nProvider`; image and file blocks through the host.
- `CodeBlock`, `ToggleBlock` and `CalloutBlock` are exported for custom block views.
- Text and highlight colors render through the document palette and follow the theme.
- Tables add a column from a bar to their right and a row from a bar below, outside the
  scrolling area; a wide table fades at the edge that hides columns.
- Embeds show a card with their site and address; formulas show their TeX centered and are
  edited as text. Empty blocks say what they will become. Images and files show load errors,
  offer upload and a link on empty blocks, and format file sizes for the locale.

### @gotipe/vue, @gotipe/svelte, @gotipe/solid

- An editor that finishes initializing after its component is torn down is disposed.
- `@gotipe/vue` exposes a reactive document renderer.

### @gotipe/block-editor

- `PageEditor`: a page backed by a Markdown file, with blocks, the "/" menu, tables with column
  types and model suggestions with lane cursors. Markdown goes in and out through
  `@gotipe/markdown`, and untouched blocks keep their bytes. `ReviewLayer`, `ReviewBar`,
  `LaneAvatars` and `ReviewApi` accept or reject one or all suggestions, show comments with
  replies, detect stale suggestions and reveal text in up to 1.5 s, honoring
  `prefers-reduced-motion`.
- `PageEditor` is `BlockEditor` with a Markdown session: it shares the bubble, slash menu, block
  handle and menus, takes `view` (`notion` by default, `docs`, `modern`, `minimal`) and
  `blockViews`, and shows no toast of its own when the host handles `onError`. The file's leading
  `# heading` is the page title (`.gotipe-page-title`); raw Markdown blocks are `.gotipe-raw`.
  Strings are English by default; pass `locale="ru"` for Russian.
- `BlockEditor` takes `view`, `header` (`PageHead`), `blockViews`, `slashCommands`, `ariaLabel`,
  `errorToast` and `highlight`. An empty page offers quick blocks (`starters`), a null `editor`
  shows a skeleton, and reported errors appear as a toast. `EditorSkeleton`, `EditorErrorToast`
  and `EditorStarters` are exported.
- Every table header has a column menu (type, add a row or column, remove the column;
  `TableColumnButton`), and the row under the pointer has a handle to add a row above or below or
  delete it (`TableRowButton`, `insertRow`, `deleteRow`).
- On a wide page, review cards sit in the margin level with their text
  (`data-review-layout="margin"`); a narrow page opens one card by the text. The `docs` view shows
  a sticky outline of the page's headings.
- Toolbar tooltips show their keys and menus show the keys of block types. ⌘J opens the model's
  command bar and ⌘K the link field.
- Code highlighting is optional: `@gotipe/block-editor/shiki` loads Shiki lazily with its
  JavaScript regex engine and provides `gotipeCodeTheme`, `codeLanguages` and
  `codeLanguageAliases`; or pass your own highlighter to `CodeBlockView`.
- `SlashMenu` takes `groups`, `renderIcon`, `renderMeta` and `labels`; the menu shows group
  labels, icons and the Markdown shortcut of each block.
- Block dragging works with touch and pen (long press, edge scrolling, cancel, one-step undo);
  Alt-drag moves a whole list; a drop line shows where the block lands.
- The bubble, menus, link field and color row share one overlay surface and icon set. The color
  picker offers the document palette.

### @gotipe/theme

- One source of design tokens: a system font stack (no web fonts), radii by role, and light and
  dark palettes.
- Views are token sets over the same markup: `notion` on `:root` and `[data-gt-view]`;
  `[data-gt-view="docs" | "modern" | "minimal"]` change only what makes them different. Narrow
  containers (640 and 359 px) adjust the tokens through `@container`.
- `base.css` draws the document of every view; `theme.css` adds blocks, menus, panels, review
  marks and states. `page.css` loads both, and there is no separate page theme. `tokens.css`
  imports the generated palette and views. Menus share one overlay surface.
- Token groups for the page and text flow (`--gt-page-width`, `--gt-page-pad-*`, `--gt-body-*`,
  `--gt-h1…h4-*`, `--gt-flow-*`, `--gt-indent`), interface sizes (`--gt-ui-*`, `--gt-menu-*`,
  `--gt-handle-*`), tables (`--gt-table-add`, `--gt-table-add-gap`, `--gt-table-fade`,
  `--gt-row-handle-room`), the outline (`--gt-outline-*`), review (`--gt-remote-selection-opacity`,
  `--gt-spin-duration`) and `--gt-icon-small`. Older names remain as aliases.
- `--gt-*` values a host sets on a container reach the content in both themes.
- The list bullet lets the pointer through, so a click beside an empty bullet item in Firefox
  puts the caret in that item.

### @gotipe/i18n

- `createI18n({ locale, locales })` with an English fallback; its `plural()` method and
  `pluralCategory()` follow Russian plural rules.
- Built-in `en` and `ru` strings for the page, "/" menu, tables, review, placeholders, bubble,
  links, colors, menus, block handle, the model's bar, suggestions, page head and editor states,
  including `table.rowMenu`, `table.addRowAbove` and `table.addRowBelow`.

### @gotipe/comments, @gotipe/suggestions, @gotipe/versions

- Persistent comment anchors and replies.
- Anchored suggestions (`before + quote + after`, exactly one match) with `applyAnchoredEdits`,
  `computeReviewDecorations` (binds suggestions and comments to the document and detects stale
  ones) and `revealDecorations`.
- Suggestion inverse snapshots, tracked editing and atomic review actions.
- Working comment, review and version history interfaces in `PageEditor`, with explicit host
  persistence.

### @gotipe/export

- `exportToHtml`, `exportToMarkdown`, `exportToPlainText`, `exportToPdf` and `exportToDocx`. PDF
  and DOCX come from the optional `@gotipe/export-wasm`, loaded on first use.
- The HTML options `classPrefix` and `includeStyles` apply the same block classes and styles as
  server rendering. Options a format does not support throw instead of being ignored.

### @gotipe/export-wasm

- PDF with GoTipe's own layout and renderer on maintained PDF, shaping and font-subsetting
  libraries, with bundled Unicode fonts and their license notices.
- A4, Letter and Legal pages, validated margins and font sizes, headers and footers, Unicode
  text, inline formatting, links, images, nested lists and merged table cells. Long text and code
  wrap, oversized table rows continue on the next page, and content that cannot be represented
  fails instead of being dropped.
- Heading bookmarks, a tagged structure in reading order, image alternative text, table and list
  semantics and XMP metadata. Word selection and emoji variation sequences stay accurate, and
  copied text is the logical Unicode text.
- DOCX with GoTipe's own OOXML renderer and a maintained ZIP codec: Unicode, relationships, marks,
  images and metadata. Invalid XML characters are rejected.
- GoTipe Cloud runs the same renderer natively; a fixed corpus checks both against each other.

### @gotipe/migration

- Unsupported subtrees are preserved with warnings (`preservedNodes`) instead of being
  discarded. Tiptap camelCase nodes, nested and check lists, Lexical links and text flags, Slate
  attributes and custom mappings, strict validation, stable source IDs and an optional
  `createId` factory.

### @gotipe/sdk

- Aligned with GoTipe Cloud's authentication, resource envelopes, pagination and errors.
