---
title: Installation
description: Install GoTipe for React, Vue, Svelte or SolidJS. Try a working example, check peer dependencies and set up styles or WASM.
packages: ["@gotipe/core", "@gotipe/react", "@gotipe/vue", "@gotipe/svelte", "@gotipe/solid", "@gotipe/block-editor", "@gotipe/theme", "@gotipe/wasm"]
---

GoTipe ships as a set of packages. Install the ones for your setup, import the styles if
you use the ready UI, and configure the bundler only if you want the WASM engine.
If you use a coding agent, you can [install the GoTipe skill](#install-the-gotipe-skill-for-codex-github-copilot-or-cursor) in the same project.

## Pick your packages

### Install the React packages

For the ready UI, install `BlockEditor` and `PageEditor` from the same package.
The editor, theme and all other GoTipe packages are [free under MIT](/docs/resources/licensing).
[Try the React starter](https://gotipe.com/examples/vite-react/) and undo a change in the first paragraph.

```sh
npm install @gotipe/block-editor @gotipe/core @gotipe/react @gotipe/theme @gotipe/i18n @gotipe/markdown @gotipe/suggestions @gotipe/versions react react-dom
```

For your own React interface, install the MIT core and adapter.
The [two-note demo](https://veniameen.github.io/gotipe-react-markdown-example/)
also uses [`@gotipe/markdown`](/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter)
to save each file with its original front matter.

```sh
npm install @gotipe/core @gotipe/react react react-dom
```

### Install the Vue 3 adapter

The MIT adapter renders the document. Your app supplies the toolbar.
[Select a word and click Bold](https://veniameen.github.io/gotipe-vue-headless-example/).
The selected word should stay highlighted.

```sh
npm install @gotipe/core @gotipe/vue vue@^3.5.2
```

The adapter supports Vue 3.4 in strict TypeScript from `@gotipe/vue@0.1.7`.
If your lockfile still has `@gotipe/vue@0.1.2` and `vue-tsc` reports TS2707,
see the [Vue upgrade instructions](/docs/frameworks/vue/#install).

### Install the Svelte 5 adapter

The MIT adapter gives you a store. Your app renders the blocks.
In the [Svelte store demo](https://veniameen.github.io/gotipe-svelte-store-example/),
add a paragraph in the first view, remove that view and add another in the second.
The second view should show three paragraphs.
[See how both views share one editor](/docs/frameworks/svelte-solid/#share-one-svelte-store-between-two-views).

```sh
npm install @gotipe/core @gotipe/svelte svelte
```

### Install the SolidJS adapter

Use Solid 1.x for the adapter's `onMount` hook. The MIT adapter manages the editor's
lifecycle and state. Your app renders the blocks.

```sh
npm install @gotipe/core @gotipe/solid "solid-js@^1.8.0"
```

In the [SolidJS demo](https://gotipe.com/examples/solid-notes/), type a letter inside
the bold word and undo the edit. The original word should still be bold.
[Run the same component in Vite](/docs/frameworks/svelte-solid/#run-a-solidjs-editor-in-vite-and-test-undo).

### Install the core for Node.js

For a headless editor using the JS engine in Node, install the core.

```sh
npm install @gotipe/core
```

### Optional Rust engine

Add `@gotipe/wasm` when you want the Rust engine, for example for
[collaboration](/docs/collaboration/overview):

```sh
npm install @gotipe/wasm
```

Without it, the app builds with every bundler, Next.js included, and the editor runs on the JS
engine; see [JS-only builds](#js-only-builds).

GoTipe packages include their TypeScript declarations. Most publish ES modules and CommonJS.
`@gotipe/wasm` and `@gotipe/export-wasm` are ES modules only. The entries of a
package share one copy of its code in both formats, so an error raised through
`@gotipe/core/js` or `@gotipe/core/server` is an `instanceof GoTipeError` from `@gotipe/core`.

## React with TypeScript

Check the app's development dependencies first. A React TypeScript starter usually includes
the React declarations. In a new React project without them, run

```sh
npm install -D typescript @types/react @types/react-dom
```

In an existing app, match the major versions of the two type packages to React and React DOM.
If TypeScript reports TS7016 for React or cannot find the React namespace, check that these
declarations are visible to the app's TypeScript project.

For the ready UI, use the two [CSS imports](#styles) with their `.css` extensions.
If Vite builds the app but TypeScript reports TS2882 on those imports, check whether
`vite/client` is in the app's `compilerOptions.types`. If it is missing, you can add this
line to `src/vite-env.d.ts` in the files included by the app's TypeScript configuration.

```ts title="src/vite-env.d.ts"
/// <reference types="vite/client" />
```

Vite's CSS declarations match `*.css`. The shortcut `@gotipe/block-editor/styles` has no
`.css` extension, so it can still trigger TS2882. Keep the two explicit imports and run
both the TypeScript check and the app build.

## Peer dependencies

| Package | Peer dependencies |
|---|---|
| `@gotipe/core` | `@gotipe/wasm` (optional) |
| `@gotipe/react` | `@gotipe/core`, `react` ≥ 18, `react-dom` ≥ 18 |
| `@gotipe/vue` | `@gotipe/core`, `vue` ≥ 3.4 |
| `@gotipe/svelte` | `@gotipe/core`, `svelte` ≥ 5 |
| `@gotipe/solid` | `@gotipe/core`, `solid-js@^1.8.0` (Solid 1.x) |
| `@gotipe/block-editor` | `@gotipe/core`, `@gotipe/react`, `@gotipe/theme` ^0.1.7, `@gotipe/i18n`, `@gotipe/markdown`, `@gotipe/suggestions`, `@gotipe/versions`, `react` ≥ 18, `react-dom` ≥ 18; `shiki` ^1.22 (optional, code highlighting) |
| `@gotipe/ai-ui` | `@gotipe/ai`, `@gotipe/core`, `@gotipe/react`, `react` ≥ 18, `react-dom` ≥ 18 |
| `@gotipe/export` | `@gotipe/core`; `@gotipe/export-wasm` (optional, PDF and DOCX) |
| `@gotipe/ai`, `@gotipe/collaboration`, `@gotipe/comments`, `@gotipe/suggestions`, `@gotipe/versions`, `@gotipe/migration`, `@gotipe/theme` | `@gotipe/core` |
| `@gotipe/i18n`, `@gotipe/markdown`, `@gotipe/sdk`, `@gotipe/wasm`, `@gotipe/export-wasm` | none |

## Styles

The ready UI draws with two style sheets from `@gotipe/theme`. Import both once, before
your own CSS:

```ts title="main.ts"
import "@gotipe/theme/base.css";
import "@gotipe/theme/theme.css";
```

| File | Contents |
|---|---|
| `@gotipe/theme/base.css` | The document: text, headings, lists, tables, code, in every view |
| `@gotipe/theme/theme.css` | Menus, panels, review cards, loading and error states |
| `@gotipe/theme/tokens.css` | Only the `--gt-*` design tokens |
| `@gotipe/theme/page.css` | Both files above in one import, kept for older imports |

The headless adapters ship no CSS. `EditorContent` renders semantic HTML (`p`, `h1`–`h6`,
`ul`, `ol`, `table`, `pre`) inside `.gotipe-content`, with `data-block-id` and
`data-block-type` on every block, so you can style it yourself.

> [!NOTE]
> To reuse the theme’s colours and sizes in your own controls, import `@gotipe/theme/tokens.css`.
> See [theming](/docs/ui/theming) for how to override them.

## The WASM engine

`createEditor` from `@gotipe/core` with `engine: "auto"` (the default) or `"wasm"`
imports `@gotipe/wasm` on demand. The module finds its binary with
`new URL("gotipe_wasm_bg.wasm", import.meta.url)` and fetches it, so your bundler must
emit `gotipe_wasm_bg.wasm` as an asset next to the loader.

Vite does this in production builds. In the dev server, exclude the package from
dependency pre-bundling so the URL still points at the real file:

```ts title="vite.config.ts"
import { defineConfig } from "vite";

export default defineConfig({
  optimizeDeps: {
    exclude: ["@gotipe/wasm"],
  },
});
```

Other things to check:

- Serve `.wasm` files as `application/wasm`. With another type the loader falls back to a
  slower instantiation and logs a warning.
- Under a Content Security Policy the WASM engine needs `'wasm-unsafe-eval'` in
  `script-src`, and `connect-src` must allow the binary's URL. The JS engine needs neither.
  See [security](/docs/resources/security).
- If your bundler can't emit the asset, load the binary yourself; see
  [Engines](/docs/getting-started/engines#loading-the-binary-yourself).

## JS-only builds

`@gotipe/core/js` has the same API as `@gotipe/core` with the JS engine only. Nothing in it
references `@gotipe/wasm`, so the bundle contains no WebAssembly and the editor runs under
`script-src 'self'`. `PageEditor` always uses this entry.

Adapters such as `@gotipe/react` import `@gotipe/core`. To keep WASM out of the whole
bundle, alias the exact specifier; subpaths such as `@gotipe/core/presets` stay as they are:

```ts title="vite.config.ts"
import { defineConfig } from "vite";

export default defineConfig({
  resolve: {
    alias: [{ find: /^@gotipe\/core$/, replacement: "@gotipe/core/js" }],
  },
});
```

In Next.js, set the alias for Turbopack, its default bundler, and for webpack
(`next build --webpack`):

```ts title="next.config.ts"
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    resolveAlias: { "@gotipe/core": "@gotipe/core/js" },
  },
  webpack(config) {
    config.resolve.alias = { ...config.resolve.alias, "@gotipe/core$": "@gotipe/core/js" };
    return config;
  },
};

export default nextConfig;
```

Without `@gotipe/wasm` installed and without the alias, `engine: "auto"` falls back to the
JS engine and logs a warning; pass `engine: "js"` to skip the attempt. The app still builds:
the core imports `@gotipe/wasm` inside a `try` block, which webpack and Turbopack treat as an
optional import, and Vite, esbuild and Rolldown build it too. `next build --webpack` lists the
missing package as a warning; the alias removes it.

With `@gotipe/core` 0.1.5 or older, Next.js stops at
`Module not found: Can't resolve '@gotipe/wasm'`. Update the core, install `@gotipe/wasm`
or set the alias.

## Node

The core runs in Node for server rendering, scripts and tests. `@gotipe/core/server` and
`@gotipe/core/js` use the JS engine and need no DOM. `createEditor` from `@gotipe/core`
runs the Rust engine in Node too: the `node` export condition of `@gotipe/wasm` reads the
binary from the installed package, so `engine: "auto"` and `engine: "wasm"` need no loader
of your own. See [loading the binary](/docs/getting-started/engines#loading-the-binary).

For a Markdown file, parse the text with `@gotipe/markdown` and load the resulting
document into the editor. To [write a PDF and a DOCX in Node](/docs/conversion/overview#convert-markdown-to-pdf-and-docx-in-nodejs),
add `@gotipe/export` and `@gotipe/export-wasm` as well. HTML import uses the browser's
`DOMParser` and throws `PARSE_ERROR` without it. See [content formats](/docs/concepts/content-formats).

## Install the GoTipe skill for Codex, GitHub Copilot or Cursor

A coding agent can use the [GoTipe skill](https://github.com/veniameen/gotipe-skills)
to pick the packages for your framework, check their licenses and test how your
app saves Markdown. Installing the skill adds instructions to your project.
It leaves your app's dependencies alone.

From the root of a project you trust, preview the instructions and the linked
references with [GitHub CLI](https://cli.github.com/manual/gh_skill_preview).
The examples use version 2.107.0. You can give the CLI the repository name
directly even when a skill search returns no results.

```sh
gh skill preview veniameen/gotipe-skills gotipe
```

For Codex, install the skill in this project.

```sh
gh skill install veniameen/gotipe-skills gotipe --agent codex --scope project
```

For GitHub Copilot or Cursor, replace `codex` with `github-copilot` or `cursor`.
These three targets share `.agents/skills/gotipe`. Install once. To keep a fixed
revision, follow the [instructions for pinning a commit](https://github.com/veniameen/gotipe-skills#try-it-in-an-existing-project).

### Check a Markdown edit with your agent

Try this prompt in a scratch project with Node.js 24.

```text
Use the gotipe skill and @gotipe/markdown@0.1.3 to test a Markdown save in Node.
Start with the JavaScript string "*   Test the résumé\r\n\r\nStatus: queued.\r\n".
Parse it and keep the source snapshot. Change queued to ready in the parsed
paragraph. Serialize the revised document with the snapshot. Compare the UTF-8
bytes with the original string after that one replacement. Show the first
difference if the bytes disagree.
```

The saved note should be 41 bytes long. Check the three spaces after the asterisk,
both accents and all three CRLF line endings. A byte count alone can miss a change.
[See how the byte check works](/docs/guides/edit-markdown-without-reformatting)
or [get help with installation](#if-installation-fails).

### Keep a private file out of the chat

Ask for a command you can run in your own terminal.

```text
Use the gotipe skill. How can I check whether toggling a task on line 5
changes anything else after I reopen my Markdown file? Give me the offline
command with a placeholder path. Don't open my file or run the command.
```

[Download the Node.js checker](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
Extract it into a fresh folder. From `gotipe-markdown-check`, use Node.js 22, 24 or 26.
You can disconnect now. The checker needs no npm install.

```sh
node scripts/check-plan.mjs "../My plan.md" --toggle 5 --summary
```

Replace the path and `5` locally. Count lines from 1, including the YAML header
and blank lines. Choose a task or subtask that fits on one line.
The checker toggles it in memory and leaves the file untouched.

Look for three passes. The first checks the original save, the second checks that
only the marker changed, and the third checks the bytes after reopening.
If `SKIP edit` follows `PASS open and save`, the task change is untested.
For nearby task lines, run again locally without `--summary`.

Check the label on that line in the latest file. If an agent added a heading,
line 5 could now point to a different task and still pass. To check the task
you meant, make a fresh copy and toggle just its box in the copy.

```sh
node scripts/check-plan.mjs "../My plan.md" --expect "../Edited plan.md" --summary
```

Replace both paths locally. The checker replays the difference in memory.
Neither file changes. Keep both files out of the chat.

[Ask for help or share a result](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Markdown%20task%20check).
Did the intended task change after reopening? One sentence about your result is enough.
The issue is public. Omit file names, paths, document text and terminal output.

## Starter projects

Both starters use published GoTipe packages. [Download the Vite and React project (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip)
or [the Next.js App Router project (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip). Extract one archive,
open the folder containing `package.json` and run `npm install`, then `npm run dev`.
Change the welcome text in `src/editor.tsx` for Vite or `components/editor.tsx` for Next.js
and reload the page. The starter, UI and theme all use the [MIT License](/docs/resources/licensing).

In the Vite project, run `npm run markdown` instead of `npm run dev` to open your own file.
Press Ctrl+O (⌘O on Mac), change a word and save a copy with Ctrl+S (⌘S on Mac).
Reopen the copy to check the edit.

In the Next.js project, [open `/draft` to try autosave](/docs/frameworks/nextjs).
The welcome editor at `/` still resets on reload.

For a React Markdown editor without the ready UI, use the separate
[MIT Vite project](/docs/frameworks/react#run-a-react-markdown-editor-in-vite).
Edit two notes and check the front matter and line endings in the saved strings.

To get the ready UI from the command line, choose one of the following.

**Next.js (App Router)**

```sh
npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs
cd my-editor
npm run dev
```

**Vite and React**

Open the [live Vite and React starter](https://gotipe.com/examples/vite-react/) to edit a line
and undo the change in your browser without installing anything. For a local copy, run:

```sh
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run dev
```

Open the local URL printed by the dev server. Type `/` on an empty line in the
editor to open the block menu.

### Preview a shadcn component

In an existing React TypeScript project with shadcn/ui, inspect the ready
editor on GitHub and preview where the CLI would write `editor.tsx`.
The destination depends on `aliases.components` in `components.json`.

```sh
npx shadcn@4.24.1 view veniameen/gotipe/block-editor
npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run
```

For a new file, repeat the second command without `--dry-run` to install the
packages and add the component. If the file exists, substitute `--diff` for
`--dry-run` and merge the changes locally. Import the named export `Editor`
from the path shown by the CLI. Use `onChange(editor)` to read `editor.getMarkdown()`.

The [website registry](https://gotipe.com/r/registry.json) also lists
`@gotipe/block-editor`. If a cached description differs, check the version
in your lockfile and the [license in that package](/docs/resources/licensing#check-an-existing-installation).

The starters and the component are in
[examples](https://github.com/veniameen/gotipe/tree/main/examples) of the repository.

For a React app with its own controls, use the [MIT Markdown file component](/docs/frameworks/react#add-markdownfile-to-an-existing-app).
It gives your app `onSave(fileId, text)` and keeps the original Markdown snapshot while you edit.

```sh
npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --dry-run
```

Expect `markdown-file.tsx` under the configured components directory. If the
destination is free, remove `--dry-run` to install. If you already have that
file, use `--diff` to review the changes first.

## Find the editor with shadcn MCP

Ask your agent to call `view_items_in_registries` with
`items: ["veniameen/gotipe/markdown-file"]`. This GitHub path works even when
`@gotipe/markdown-file` returns `NOT_CONFIGURED`. The shadcn 4.24.1 MCP server
lists the dependencies and file count without showing the TSX. To read the
source and preview its destination, run these commands in your initialized
shadcn/ui project.

```sh
npx shadcn@4.24.1 view veniameen/gotipe/markdown-file
npx shadcn@4.24.1 add veniameen/gotipe/markdown-file --dry-run
```

The CLI's `view` command returns the source in `files[0].content` of the item.
If you already use [the website registry](https://gotipe.com/r/markdown-file.json),
compare that field in both versions. Identical MCP details can hide differences
in how the editor opens a blank file and handles undo. If the versions differ, use
the GitHub version. Install just one copy. The GitHub install leaves registry
settings alone.

To enable search without installing a component, merge the following entry into
`components.json`. Keep your other registries, aliases and style settings.

```json
{
  "registries": {
    "@gotipe": "https://gotipe.com/r/{name}.json"
  }
}
```

Start the [shadcn MCP server](https://ui.shadcn.com/docs/mcp) in the project directory.
Ask your coding assistant to inspect the component before installing it.

> List the project's registries. Search @gotipe for “block editor” and show the files,
> dependencies and license for @gotipe/block-editor. Don't install anything.

`get_project_registries` should include `@gotipe`. The search returns `block-editor`
as a `registry:component`. The item has one file and uses the
[ready React UI](/docs/ui/block-editor). You can inspect the
[component source](https://gotipe.com/r/block-editor.json) before running the add
command above. In `onChange`, call `editor.getMarkdown()` to read the current document.

For the headless alternative, ask the agent to inspect `@gotipe/markdown-file` with
`view_items_in_registries`. Confirm the item name and its three dependencies against
[the registry entry](https://gotipe.com/r/markdown-file.json). A search can return
both editor components. Use the shadcn CLI for registry names and npm for package names.

If the server reports an unknown registry, check which project directory it opened and
restart it after saving `components.json`. The catalog URL ends in `registry.json`,
but the configuration needs the literal `{name}.json` so it can also load the item.

## If installation fails

Check the [peer dependencies](#peer-dependencies) against the versions in your app. If you still
get an error, [ask for installation help on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the install command, the package manager version and the first error line.
The issue is public. Remove private registry URLs, tokens and local paths.

## Next steps

- [Quick start](/docs/getting-started/quick-start)
- [Engines](/docs/getting-started/engines)
- [Security and CSP](/docs/resources/security)
