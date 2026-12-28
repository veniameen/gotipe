---
title: Licensing
description: Use GoTipe under MIT in personal and commercial projects, check an npm version and keep the required notices.
license: MIT
---

GoTipe is free to use under the [MIT License](https://github.com/veniameen/gotipe/blob/main/LICENSE-MIT).
You can ship the full React editor, its themes and the AI controls in a closed-source
product without paying GoTipe or registering for a license key.

## Packages

The same license covers all GoTipe packages in this release.

| Package | License |
|---|---|
| `@gotipe/core`, `@gotipe/wasm`, `@gotipe/markdown` | MIT |
| `@gotipe/react`, `@gotipe/vue`, `@gotipe/svelte`, `@gotipe/solid`, `@gotipe/i18n` | MIT |
| `@gotipe/collaboration`, `@gotipe/comments`, `@gotipe/suggestions`, `@gotipe/versions` | MIT |
| `@gotipe/ai`, `@gotipe/export`, `@gotipe/export-wasm`, `@gotipe/migration`, `@gotipe/sdk` | MIT |
| `@gotipe/block-editor` | MIT |
| `@gotipe/block-editor-vue` (not published yet) | MIT |
| `@gotipe/ai-ui` | MIT |
| `@gotipe/theme` | MIT |

GoTipe's Rust crates and the self-hosted GoTipe Cloud server are MIT too. You provide
your own infrastructure and any [AI provider](/docs/ai/provider) you choose. Those
services can have their own charges.

## MIT

The MIT License lets you use, copy, modify, merge, publish, distribute, sublicense and
sell the software. Include the copyright notice and the license text with copies or
substantial portions of it. The software comes without warranty. Each published GoTipe
npm package in this release includes the full text in `LICENSE`.

## Check an existing installation

The first MIT versions of `@gotipe/block-editor`, `@gotipe/theme` and `@gotipe/ai-ui`
are **0.1.7**. Earlier versions shipped under different terms. Check the versions in
your lockfile before redistributing an existing app. These commands list the installed
versions and show the license of the editor installed at the top level of an npm project.

```sh
npm ls @gotipe/block-editor @gotipe/theme @gotipe/ai-ui
node -p "require('./node_modules/@gotipe/block-editor/package.json').license"
```

Look for `MIT`. If an older package lists a different license, update the package and
its [peer dependencies](/docs/getting-started/installation), then check the new lockfile
and the license shipped with that version. Each release keeps its own notices.

If you need help identifying which package adds a control,
[ask for integration help on GitHub](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include only the import and package versions. The issue is public.

## Third-party notices

Some GoTipe packages include third-party material with separate terms. Check each
package’s `THIRD_PARTY_NOTICES.md` and `licenses/` folder.

- `@gotipe/markdown`: the HTML named character table, from CPython (Python license).
- `@gotipe/wasm`: the same table, Unicode range data from the Rust regex project (MIT) and
  the notices of the Rust libraries in its WebAssembly binary.
- `@gotipe/export-wasm`: the Rust libraries in its WebAssembly binary and the bundled
  fonts: Libertinus Serif and Noto Emoji (SIL OFL 1.1), New Computer Modern (GUST Font
  License), DejaVu Sans Mono (Bitstream Vera and DejaVu licenses).

Keep these files when you redistribute the packages.

The notices for the Go dependencies of GoTipe Cloud are in `apps/cloud/licenses`.

## Related

- [Installation](/docs/getting-started/installation) · [Introduction](/docs/getting-started/introduction)
- [Theming](/docs/ui/theming) · [React](/docs/frameworks/react) · [Cloud](/docs/cloud/overview)
