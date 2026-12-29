# Packages and licensing

See the [installation guide](https://gotipe.com/docs/getting-started/installation.md)
for peers and the [v0.1.9 licensing guide](https://github.com/veniameen/gotipe/blob/v0.1.9/docs-site/resources/licensing.md)
for the MIT transition. If a catalog shows older terms, check the installed package's
`package.json` and `LICENSE` together. The repository tag and individual package
versions can differ.

## Published packages

Every package is scoped under `@gotipe/`. There is no unscoped `gotipe` package. Never
install a name that is not in this table.

| Package | License | Peer dependencies | What it gives you |
| --- | --- | --- | --- |
| `@gotipe/core` | MIT | `@gotipe/wasm` (optional) | `createEditor`, commands, extensions, presets (`/presets`), extensions (`/extensions`), JS-only entry (`/js`), server rendering (`/server`), menu helpers (`/menus`) |
| `@gotipe/wasm` | MIT | none | The Rust engine as WebAssembly; needed for collaboration |
| `@gotipe/markdown` | MIT | none | `parseMarkdown`, `serializeMarkdown` |
| `@gotipe/react` | MIT | `@gotipe/core`, `react` ≥ 18, `react-dom` ≥ 18 | `useEditor`, `useEditorStatus`, `useEditorState`, `Editor`, `EditorContent`, `BubbleMenu`, `FloatingMenu`; media editing in `/media` |
| `@gotipe/vue` | MIT | `@gotipe/core`, `vue` ≥ 3.4 ([TypeScript guidance for 0.1.2](setup.md#headless-vue)) | `useEditor`, `useEditorStatus`, `useEditorState`, `EditorContent` |
| `@gotipe/svelte` | MIT | `@gotipe/core`, `svelte` ≥ 5 | `createEditorState` store; no renderer |
| `@gotipe/solid` | MIT | `@gotipe/core`, `solid-js@^1.8.0` | `useEditor`, `useEditorStatus`, `useEditorState`; no renderer |
| `@gotipe/i18n` | MIT | none | Interface strings; English and Russian built in |
| `@gotipe/collaboration` | MIT | `@gotipe/core` | `LocalCollaborationBridge` for peers on one page or `CollaborationProvider` for GoTipe Cloud |
| `@gotipe/comments` | MIT | `@gotipe/core` | `CommentsManager` |
| `@gotipe/suggestions` | MIT | `@gotipe/core` | `SuggestionsManager`, anchored edits |
| `@gotipe/versions` | MIT | `@gotipe/core` | `VersionsManager`, `compareDocuments` |
| `@gotipe/ai` | MIT | `@gotipe/core` | AI extensions over your `AiProvider` |
| `@gotipe/export` | MIT | `@gotipe/core`; `@gotipe/export-wasm` (optional) | HTML, Markdown, text, PDF and DOCX export |
| `@gotipe/export-wasm` | MIT | none | The PDF and DOCX module for `@gotipe/export` |
| `@gotipe/migration` | MIT | `@gotipe/core` | Converters from other editors' JSON documents |
| `@gotipe/sdk` | MIT | none | HTTP client for GoTipe Cloud (`GoTipeClient`) |
| `@gotipe/block-editor` | MIT | `@gotipe/core`, `@gotipe/react`, `@gotipe/theme` ^0.1.7, `@gotipe/i18n`, `@gotipe/markdown`, `@gotipe/suggestions`, `@gotipe/versions`, `react` ≥ 18, `react-dom` ≥ 18; `shiki` ^1.22 (optional) | `BlockEditor`, `PageEditor`, `PageHead`, menus, review UI; Shiki adapter in `/shiki`; both style sheets in `/styles` |
| `@gotipe/theme` | MIT | `@gotipe/core` | `base.css`, `theme.css`, `page.css`, `tokens.css`, theme API |
| `@gotipe/ai-ui` | MIT | `@gotipe/ai`, `@gotipe/core`, `@gotipe/react`, `react` ≥ 18, `react-dom` ≥ 18 | React components for AI commands and ghost text |

Not published: `@gotipe/block-editor-vue` is private in this release. Do not install it or
suggest it; Vue has the headless `@gotipe/vue` only.

A package's own `package.json` is the final word on its peers: when the installed version
differs from this table, follow `node_modules/@gotipe/<name>/package.json`.

## Licensing

All GoTipe packages in this release use the MIT License. This includes the ready UI,
the theme, the AI controls, the Rust crates and the self-hosted Cloud server. Choose
between the ready and headless editors based on the controls and styles the app needs.
The host supplies any AI provider and infrastructure. Their own charges may apply.

The first MIT versions of `@gotipe/block-editor`, `@gotipe/theme` and `@gotipe/ai-ui`
are 0.1.7. The [release guide](https://github.com/veniameen/gotipe/blob/v0.1.9/docs-site/resources/licensing.md)
records the switch. Earlier releases shipped under different terms. Check the lockfile and the
license shipped with the installed version. To inspect an exact version on npm,
run `npm view @gotipe/block-editor@0.1.7 license`, substituting the package and
version you need. Preserve the MIT copyright notice and license text when distributing
copies or substantial portions of GoTipe, along with the applicable third-party notices.
