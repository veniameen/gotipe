# Starters

Projects to copy, each a complete app on the published `@gotipe/*` packages from npm. They show
the ready block editor with a welcome document; `pnpm check:examples` installs, builds and opens
them in a browser.

[Ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml)
if installation, content loading or saving gets in the way. Include the starter you used and
where you are stuck; you do not need to build the GoTipe workspace.

| Starter | Start with | Preview or deploy |
|---|---|---|
| [Next.js](nextjs) (App Router) | `npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs` | [Edit a draft](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/) or [deploy with Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fveniameen%2Fgotipe%2Ftree%2Fmain%2Fexamples%2Fnextjs&project-name=gotipe-editor&repository-name=gotipe-editor) (sign-in required) |
| [Vite and React](vite-react) | `npx degit veniameen/gotipe/examples/vite-react my-editor` | [Edit your own Markdown file](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown) or [try the welcome document](https://gotipe.com/examples/vite-react/) |

You can also download the [Vite app (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip)
([SHA-256](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip.sha256)) or
[Next.js app (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip)
([SHA-256](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-nextjs.zip.sha256)). Extract one archive. In the folder
with `package.json`, run `npm install` and then `npm run dev`. The ZIPs include the example
code and MIT notice. The commands in the table fetch the latest source from GitHub.

In the hosted file editor, choose **Open .md**, change one word and choose **Save a copy**.
Reopen the download with **Open .md**. To [do this locally](vite-react#open-a-markdown-file),
run `npm run markdown` in the installed Vite starter.

In the Next.js draft, type `1` after **Draft A** and reload the same tab. Look for **Draft A1**.
Use sample text only. [How the tab stores a draft](nextjs#keep-a-draft-across-reloads).

## Run a headless editor in SolidJS

[Try the paragraph editor](https://gotipe.com/examples/solid-notes/) or
[use its GitHub template](https://github.com/veniameen/gotipe-solid-editor-example).
The Vite project uses `@gotipe/solid` and `@gotipe/core` under MIT. Its
[renderer](https://github.com/veniameen/gotipe-solid-editor-example/blob/main/Notes.tsx) draws the text spans.
Type a letter in the middle of the bold word, undo, then try it after the period.

## Add a component to your app

The [MIT Markdown file component](markdown-file) works in a React app with your own controls.
It supplies a file ID and the whole updated source to your callback. In a project with shadcn/ui
you can install it straight from this repository.

```sh
npx shadcn@latest add veniameen/gotipe/markdown-file
```

For the ready UI, preview the [block editor](nextjs/components/editor.tsx) from this repository.

```sh
npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run
```

Check the path to `editor.tsx` in the preview. If the file is new, rerun without
`--dry-run` to install it and its dependencies. If it exists, replace `--dry-run`
with `--diff` to compare the two versions before changing your file.

The starters and the GoTipe packages they use, including the ready editor and theme,
are [free under MIT](../LICENSE-MIT).
