<p align="center">
  <a href="https://gotipe.com"><img src=".github/assets/gotipe-logo-256.webp" width="112" height="112" alt="GoTipe logo"></a>
</p>

<h1 align="center">GoTipe</h1>

<p align="center">
  A block editor for apps that store Markdown.<br>
  Edit together. Keep the Markdown diff focused.<br>
  <a href="https://github.com/veniameen/gotipe/blob/main/LICENSE">MIT licensed</a> · Free for personal and commercial use, including the React UI.
</p>

<p align="center">
  <a href="https://gotipe.com">Website</a> ·
  <a href="https://gotipe.com/docs/">Docs</a> ·
  <a href="https://crates.io/search?q=gotipe">Crates</a> ·
  <a href="https://github.com/veniameen/gotipe/releases">Releases</a>
</p>

[Try GoTipe with your own Markdown file](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown). No installation or account required.
Choose **Open .md**, change a word in a heading and select **Save a copy**.
Reopen the download. Did anything else change?
For the built-in sample, tick **Review the release notes** in **Release plan**.

[Check your saved copy](#edit-your-own-markdown-file) ·
[Try the web demo](https://gotipe.com/?utm_source=github&utm_medium=referral&utm_campaign=readme_markdown_demo#try-markdown) ·
[Watch a 16-second demo](#how-gotipe-preserves-markdown) ·
[Edit together](#edit-together-in-react) ·
[Add GoTipe to React](#get-started)

## Edit your own Markdown file

1. In the [React editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown),
   choose **Open .md** and select a trusted UTF-8 `.md` file up to 1 MiB.
2. Change a word in a heading or tick a task. Scroll back to the top and
   choose **Save a copy** to download `note-copy.md`.
3. Wait for the download to finish. Choose **Open .md** again and select the newest copy.
   If you see **Replace your edits?**, choose **Cancel** to keep your draft.
   The file you picked differs from the text in the editor. Check which copy you opened.
4. Compare the saved copy with the original. Did anything else change, such as a date
   in the YAML header?

Working near the end of a long file? **Ctrl+S** saves a copy without scrolling.
**Ctrl+O** opens the file picker. On Mac, use **⌘S** and **⌘O**.
The optional feedback link sits next to the file buttons at the top.

**How did it go?** [Choose one answer in Google Forms](https://docs.google.com/forms/d/e/1FAIpQLSd_CdryJMyw_1_iylJK2gUJvXXh-iW1sQ2OmncSuA1cu9CBGg/viewform).
No sign-in, email address or file required.

For a public reply, [comment on GitHub](https://github.com/veniameen/gotipe/issues/2)
or [Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n4qpw3dhqk2i).
A sentence is enough. Say whether you used a sample or your own file and what worked
or where you stopped. Both sites require sign-in for public replies. Omit file names,
paths, document text and credentials.

**Follow the [32-second demo](https://veniameen.github.io/gotipe-react-markdown-example/one-byte.mp4).**
The video uses a separate file. Save [release.md](https://veniameen.github.io/gotipe-react-markdown-example/release.md)
to your device and select it with **Open .md**. Both tasks say **Check the links**.
Tick the one under **Mobile**. In the saved copy, one byte changes on line 14
and the **Website** task stays unchecked.

[Run the React starter locally](#pageeditor) · [Check an agent’s edit](#check-an-agents-edit)

**Offline** · To see the byte count and line number, download the single-file editor.

1. [Open the download page](https://veniameen.github.io/gotipe-vue-headless-example/#offline).
   Click **Download the offline Markdown editor (one HTML file)**.
   You can disconnect now.
2. Open the downloaded `Open.html` in a desktop browser. Under **Edit a Markdown copy**,
   choose a trusted UTF-8 `.md` file up to 1 MiB. It opens as `plan.md`.
   Your original stays on disk.
3. Tick one task or change one word. Press **Ctrl+S** (**⌘S** on Mac) to save a
   separate copy. Keep the tab open.
4. Use the same file picker to select the copy you just saved (`plan-copy.md`).
   **Copy matches** means it matches the draft at download. For a checkbox,
   look for **One byte changed** and check the line number against the task
   you meant to tick. For a word edit, check the whole line.

To open another file, reload the tab. Reloading discards unsaved edits.

[HTML checksum](https://veniameen.github.io/gotipe-vue-headless-example/Open.html.sha256) ·
[Vue source ZIP with the same editor](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip) ·
[ZIP checksum](https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip.sha256)

## Edit together in React

[Try collaborative editing in React](https://gotipe.com/examples/react-collaboration/).
Two editors share a note in one tab. As Alice, type a space and `at six` after `doors open`.
As Bob, type `Main` and a space at the start. Click back in Alice’s editor and press
**Ctrl+Z** (**⌘Z** on Mac). Both editors should now read `Main doors open`.
[Run the MIT example locally](https://gotipe.com/docs/collaboration/provider/#sync-two-react-editors-without-a-server).

## Try a sample in your browser

[Open the web demo](https://gotipe.com/?utm_source=github&utm_medium=referral&utm_campaign=readme_plan_yaml#try-markdown).
Tick **Cut the release note** in **Document** and watch `[ ]` become `[x]` in **Markdown**.
On a phone, switch between the **Document** and **Markdown** tabs to see both views.

To try a sentence, wait for **Synced**, then replace the text in
**Markdown** with a short, non-sensitive sentence. Change a word in **Document**.
Look for **1 rewritten**, then undo to get back to **0**. Redo and copy the Markdown
to keep the edit.

**Try a four-line plan.** In **Markdown**, select all the sample text and paste this plan.

```md
Ship Friday.

- [ ] Read the [guide](./guide.md)
- [ ] Check **0042**
```

In **Document**, change `Friday` to `Monday`. Look for **1 rewritten**.
Check **Markdown** again. The link, both checkboxes and the stars around
`0042` should still be there. Undo in **Document** to get back to zero.

## Check an agent’s edit

[Try two proposed edits in LiveCodes](https://livecodes.io/?config=https%3A%2F%2Fveniameen.github.io%2Fgotipe-react-markdown-example%2Fagent-edit.json).
An agent wants to mark **Mobile** ready. Mobile is blocked, so the only task
that still says `queued` belongs to **Web**. Compare the two results in Console.
Change `const mobile = "blocked"` to `const mobile = "queued"`. Which edit
now changes only Mobile? Use sample text only. LiveCodes loads GoTipe from
esm.sh and runs the example without an AI service.

[Check the diff with Node.js](#check-your-file-offline) if an agent edited a copy of your plan.
If the file changed on disk while you were editing, keep all three versions.
Compare your draft and the latest copy from disk with the original.

- **The agent changed only the YAML header.** Use `--latest` with the Markdown checker
  below to replay your edit on the new header.
- **Each copy changed a different paragraph.** [Check both edits offline](https://gotipe.com/docs/collaboration/overview/#merge-two-markdown-drafts-offline)
  with `--merge` and Node.js 24. Each edit must fit in one plain, single-line paragraph.

If the agent changed both the header and the body, review the differences locally.

[Ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Markdown%20file%20check)
if you need to preserve something specific, such as a YAML title.
The issue is public. Describe the edit without sharing the document.

## Check your file offline

[Download the Markdown checker (ZIP)](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip)
and verify its [SHA-256 checksum](https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip.sha256).
Extract the ZIP into a fresh folder. You can disconnect now.

**In a desktop browser**, open `Open.html` from the extracted folder.
Choose `samples/LAUNCH.md` and tick **Cut the release note** in `plan.md`.
Press **Ctrl+S** (**⌘S** on Mac). Use the same file picker to select the
downloaded `plan-copy.md`. Look for **Only line 10 changed** and **One byte changed**.

Reload the tab to open your own trusted UTF-8 `.md` file up to 1 MiB.
Reloading discards unsaved edits. Tick a task, save under a new name and
check the reported line against the task you meant to tick.

**With Node.js 22, 24 or 26**, open a terminal in `gotipe-markdown-check`.
[Check one word](#check-one-word) in your file or try the same checkbox.

```sh
node scripts/check-plan.mjs samples/LAUNCH.md --toggle 10
```

Look for three `PASS` lines. GoTipe saves the Markdown in memory, ticks the box
and reopens the result. It checks every byte against the expected edit.
The file on disk stays unchanged.

For the four-line plan from the React guide, run

```sh
node scripts/check-plan.mjs samples/CHECKLIST.md --toggle 4
```

**Your own checklist.** Replace the quoted path with a local copy of your plan.

```sh
node scripts/check-plan.mjs "../PLAN.md" --task-lines
```

The list shows candidate lines without task text. Find the label in your editor.
For a task on line 4, replace `--task-lines` with `--check 4` to tick it or
`--uncheck 4` to clear it. These checks run in memory. An already checked task
returns `SKIP` for `--check`. Use `--toggle` only to reverse the current state.

**Did the agent tick the right task?** Adding a heading can move a different task
to line 4. Check the label in the original, then compare it with the agent’s copy.

`node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --check 4 --summary`

Replace both paths and the line number locally. If the agent ticked another box,
the checker returns `SKIP`.

For a nested checklist, try `node scripts/check-plan.mjs samples/SUBTASKS.md --toggle 5`.

### Check one word

Make a copy of the file. Change one plain word in a paragraph,
for example `Friday` to `Monday`. Keep the line endings. Replace the first path
with the original and the second with your edited copy.

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --one-word --summary
```

If the first line says `Ship Friday with Sam.`, changing only the name also
passes. To check the deadline, write `1 Friday Monday` in a separate local
`CHANGE.txt` before the edit. The number is the original line, counting blank
lines and YAML. The old word must appear exactly once on that line.

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --word-plan "../CHANGE.txt" --summary
```

Look for `PASS planned word`. A draft that only changes Sam to Jo now gets
`SKIP edit`. [Try the included files](https://github.com/veniameen/gotipe-react-markdown-example#check-one-word-in-your-draft).
Review the diff before accepting the change.

**Did the edit survive a rebuild?** The paragraph still says `Monday`, but the
generator moved the YAML timestamp forward by one second. The draft passes.
Adding `--saved` flags the extra change in the rebuilt file.
[Try both checks on the same three files](https://veniameen.github.io/gotipe-react-markdown-example/#check-a-rebuild).

**New YAML on disk?** Keep the original header in your draft. Use the latest
copy from disk as the third file. Only its YAML header may differ from the original.

```sh
node scripts/check-plan.mjs "../PLAN.md" --expect "../EDITED.md" --latest "../LATEST.md" --summary
```

Check the meaning, too. If you wrote “Confirm the meeting” and the agent moved
it to 17:00, is that the time you meant?

**Only have one file?** To try a paragraph, replace the path below. The checker
inserts `Reviewed ` at the start of a plain paragraph in memory.

```sh
node scripts/check-plan.mjs "../PLAN.md"
```

The first `PASS` only checks the unchanged file. Read the next line, too.

- **Three `PASS` lines** mean the edit matched byte for byte, even after reopening.
- **`REVIEW`** means the editor declined the edit or the saved bytes differed
  from what you expected. Keep the original. If the checker reports a difference,
  rerun without `--summary` to find the first affected line. With
  `@gotipe/markdown` 0.1.4, `--toggle 2` on `samples/INDENTED.md` preserves
  both bullets’ indentation. A list with a reference link such as `[Ship][ref]`
  and a separate `[ref]: guide.md` definition can still change indentation.
- **`SKIP`** means the edit is unverified. If the checker suggests a line,
  confirm it’s the one you meant before trying again.

[Comment on the Markdown thread](https://github.com/veniameen/gotipe/issues/2)
or [ask for help with a file check](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Markdown%20file%20check).
Was it a sample or your own file? What survived reopening? Both routes are public.
Leave out document text, file names, paths and credentials.

## How GoTipe preserves Markdown

[![Check and uncheck a task: its Markdown marker changes while the other lines stay intact](.github/assets/markdown-edit-demo.gif)](https://gotipe.com/?utm_source=github&utm_medium=referral&utm_campaign=readme_markdown_demo#try-markdown)

[Watch the 16-second recording](https://github.com/veniameen/gotipe/raw/refs/heads/main/.github/assets/markdown-edit-demo.mp4)
or [run the byte check](https://gotipe.com/docs/guides/edit-markdown-without-reformatting/?utm_source=github&utm_medium=referral&utm_campaign=readme_markdown_guide).
The second example changes `queued` to `ready` in a release note and checks every other byte.

Edit a paragraph without reformatting the rest of your Markdown file. When you save with a source
snapshot, GoTipe reuses the original bytes of unchanged blocks wherever the surrounding Markdown
allows it. For example, moving indented code next to a list can require a code fence.
`PageEditor` manages the snapshot for you. Headless integrations keep it alongside the
document and use it when saving. [How Markdown preservation works](https://gotipe.com/docs/conversion/markdown/).

Choose the integration that fits your app.

- **Ready-made React UI** — use `PageEditor` or `BlockEditor` with `@gotipe/theme` for the
  toolbar, slash menu and document styles.
- **Headless packages** — build your own interface with the editor core and an adapter for
  React, Vue, Svelte or Solid.

Both options are [MIT licensed](https://github.com/veniameen/gotipe/blob/main/LICENSE).

[**Try the React starter**](https://gotipe.com/examples/vite-react/).
Type a few words in a paragraph, then undo the edit. Did the original text come back?
[Report the result on GitHub](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=React%20starter%20undo)
or [reply on Bluesky](https://bsky.app/profile/veniameen.bsky.social/post/3n3hh7umzmk2t).
Both replies are public. Leave out your document text.

**Use your own Markdown file locally.** [Download the Vite and React starter](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip)
([SHA-256](https://veniameen.github.io/gotipe-react-markdown-example/starters/gotipe-vite-react.zip.sha256)) or [get the source](https://github.com/veniameen/gotipe/tree/main/examples/vite-react#open-a-markdown-file).
Extract the ZIP, open `gotipe-vite-react` and run `npm install` followed by `npm run markdown`.
Change one word, save a copy and reopen it to check the edit.

[Try autosave in Next.js](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/).
Type `1` after **Draft A** and reload the same tab. Look for **Draft A1**.
Use sample text only. [How the starter restores a draft](https://gotipe.com/docs/frameworks/nextjs/).

[Edit two Markdown files in React](https://veniameen.github.io/gotipe-react-markdown-example/) in your browser.
Add one digit to each note and check the saved strings for the original YAML titles
and line endings. [Try the same edit with tab autosave](https://veniameen.github.io/gotipe-react-markdown-example/?autosave=tab)
and reload to see which digits survive. [Run the MIT example locally](https://github.com/veniameen/gotipe-react-markdown-example)
or [see how each file keeps its own snapshot](https://gotipe.com/docs/frameworks/react/#switch-markdown-files-without-losing-front-matter).

[Try the MIT Vue example](https://veniameen.github.io/gotipe-vue-headless-example/),
[edit the toolbar in StackBlitz](https://veniameen.github.io/gotipe-vue-headless-example/stackblitz/)
or [run it locally](https://github.com/veniameen/gotipe-vue-headless-example).
It demonstrates Bold, Undo/Redo and creation-error handling with application-owned styles.
For an existing file, [edit a Markdown plan in Vue](https://github.com/veniameen/gotipe-vue-headless-example#edit-an-existing-markdown-file-in-vue).
Change a deadline, switch notes and check the YAML header when you return.

[Edit a bold word in Svelte 5](https://veniameen.github.io/gotipe-svelte-store-example/typing.html).
Type `x` after **Sv** in **Svelte**, then undo. The whole word should still be bold.
[Watch the store update](https://veniameen.github.io/gotipe-svelte-store-example/)
or [run both MIT examples locally](https://github.com/veniameen/gotipe-svelte-store-example).

Edit a paragraph and undo your change in the [MIT Solid example](https://gotipe.com/examples/solid-notes/).
[Use the SolidJS editor template](https://github.com/veniameen/gotipe-solid-editor-example)
to run the same `Notes.tsx` component in Vite. Try typing inside the bold word and after the period.

**Export a proposal to Word and PDF**

[Open your Markdown file in the browser](https://veniameen.github.io/gotipe-node-render-example/).
Choose **Open file** or paste a draft. For a logo, place `![Logo](./logo.png)` on its
own line and choose **Add PNG logo**. Once the page loads you can go offline.
Choose **Create both files** to download an A4 PDF and an editable Word document.

To try the [sample proposal](https://gotipe.com/docs/conversion/overview/#try-the-proposal-in-your-browser),
change the site visit fee from EUR 240 to EUR 250 and check the first row in both files.
For a script, [export the Markdown and a local logo with Node.js](https://gotipe.com/docs/conversion/overview/#use-your-own-logo).

If a reviewer changes a fee in Word, the PDF still shows the old price.
Apply the agreed change to a Markdown copy and export again. Check the fee in both
new files and keep the first pair.

Did both files show the revised fee and logo? [Comment on the existing thread](https://github.com/veniameen/gotipe/issues/2)
or [ask for export help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml&title=Local%20proposal%20export).
Say whether you used the sample or your own draft. Replies are public. Omit files, client details and prices.

[Watch the sample price change in a React editor (14 seconds)](https://gotipe.com/examples/editor-export.mp4).
The app adds [PDF and Word buttons](https://gotipe.com/docs/conversion/overview/#export-pdf-and-docx-from-a-react-editor)
above the table.

[Convert a Markdown file to PDF and editable Word in Node.js](https://gotipe.com/docs/conversion/overview/#convert-markdown-to-pdf-and-docx-in-nodejs).
Change one digit in the sample note. Check that it appears in both new files and the first pair stays intact.

[Check how a long code block fits in a PDF](https://github.com/veniameen/gotipe-node-render-example#long-code-blocks-in-markdown-to-pdf-export).
Compare a 203-character string with the Markdown source, then check the two rows at the page break.

[Render saved GoTipe JSON to HTML and plain text in Node.js](https://github.com/veniameen/gotipe-node-render-example).
The MIT example uses `@gotipe/core/server`. On Node.js 24, run `node render-file.mjs document.json`
after installing the example's dependencies.

[Check a link after moving from Draft.js to Tiptap](https://github.com/veniameen/gotipe-draftjs-migration-example#when-a-link-crosses-a-line-break).
A street address spans two lines. Check whether both words and the line break still
point to the same URL after import. The offline example runs on Node.js 24.

[Merge two offline edits in Rust](https://github.com/veniameen/gotipe-collaboration-restore-example/tree/main/rust).
Two peers type into the same paragraph. Deliver an update twice and check that each word appears once.

[Run the MIT collaboration restore example](https://github.com/veniameen/gotipe-collaboration-restore-example).
Two headless WASM peers merge edits after one saves its state to a Node file and reopens
under a new peer ID. Saving is explicit application code; no browser or cloud account is required.

Stuck on installation, migration or saving? [Ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
One sentence about your task is enough. You can ask before installing GoTipe.
[Other ways to get help](https://github.com/veniameen/gotipe/blob/main/SUPPORT.md) include
private security reports and example results.

If GoTipe would be useful in your project, star the repository to keep it handy.

## Get started

Already using React and shadcn/ui? For a Markdown file with your own controls, add the
[MIT component](https://github.com/veniameen/gotipe/tree/main/examples/markdown-file#add-the-component). It sends your app the edited text through `onSave(fileId, text)`.

```sh
npx shadcn@latest add veniameen/gotipe/markdown-file
```

The CLI reads [the component](https://github.com/veniameen/gotipe/blob/main/examples/markdown-file/markdown-file.tsx)
directly from GitHub.
Append `--dry-run` to see the destination and dependencies before installing.
To check the first save, open an empty file and type `1`. The second argument
to `onSave` should be `"1\n"`. Undo should restore `""`. If only existing notes
save, [check how your copy opens an empty file](https://github.com/veniameen/gotipe/tree/main/examples/markdown-file#the-first-word-doesnt-save).

To [enable registry search in your coding agent](https://gotipe.com/docs/getting-started/installation/#find-the-editor-with-shadcn-mcp),
check the project's `components.json`.

For the ready-made editor with a toolbar and slash menu, preview the
[React component](https://github.com/veniameen/gotipe/blob/main/examples/nextjs/components/editor.tsx)
directly from GitHub.

```sh
npx shadcn@4.24.1 add veniameen/gotipe/block-editor --dry-run
```

If `editor.tsx` would be new, repeat without `--dry-run` to install the component
and its packages. If your app already has that file, replace `--dry-run` with
`--diff` to review the changes. Keep your local edits.
For headless packages or manual installation, follow the
[installation guide](https://gotipe.com/docs/getting-started/installation/) and
[quick start](https://gotipe.com/docs/getting-started/quick-start/).

<details>
<summary>Start a new Next.js or Vite app</summary>

Choose one starter and run its commands.

**Next.js (App Router)**

```sh
npx create-next-app@latest my-editor --example https://github.com/veniameen/gotipe/tree/main/examples/nextjs
cd my-editor
npm run dev
```

**Vite and React**

```sh
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run dev
```

Open the local URL printed by the dev server. The [starters](https://github.com/veniameen/gotipe/tree/main/examples) use the
ready-made React editor and the published packages.

</details>

## PageEditor

[Try the hosted editor](https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown) with **Open .md** and **Save a copy**.
To run the keyboard-driven Vite starter locally, start in an empty parent directory and run

```sh
npx degit veniameen/gotipe/examples/vite-react my-editor
cd my-editor
npm install
npm run markdown
```

Open a trusted UTF-8 `.md` file up to 1 MiB with **Ctrl+O** (**⌘O** on Mac).
Change a word and press **Ctrl+S** (**⌘S** on Mac). Reopen the downloaded
`note-copy.md` and check the change. [See the file handler](https://github.com/veniameen/gotipe/blob/main/examples/vite-react/src/markdown-file.tsx).

For an in-memory document, keep the current Markdown in React state.

```tsx
import { useState } from 'react';
import { PageEditor } from '@gotipe/block-editor';
import '@gotipe/theme/base.css';
import '@gotipe/theme/theme.css';

export function Document() {
  const [markdown, setMarkdown] = useState('# Document\n\nStart writing.\n');
  return <PageEditor markdown={markdown} onChange={setMarkdown} locale="en" />;
}
```

PageEditor renders with a shared view: `view` is `notion` (the default), `docs`, `modern` or
`minimal`. Your app saves the document. Read `ref.current.flush()` for the latest Markdown.
For images and attachments, provide `host.saveAsset` and `host.resolveAsset`. Without a host, small
files are embedded in the document as data URLs; callbacks and limits are described in the
[media contract](https://github.com/veniameen/gotipe/blob/main/docs/development/assets.md).
Use `getJSON()` for the full rich-document structure; Markdown preserves the syntax and semantics of
the supported Markdown constructs, not arbitrary JSON.

## AI coding agents

The [GoTipe skill](https://github.com/veniameen/gotipe/blob/main/.agents/skills/gotipe/SKILL.md)
helps your agent set up the editor and check a saved file. Choose one installer.

**VS Code desktop**

[Open the GoTipe plugin installer](https://vscode.dev/redirect?url=vscode%3A%2F%2Fchat-plugin%2Finstall%3Fsource%3Dveniameen%252Fgotipe-skills%26plugin%3Dgotipe).
Review the [plugin and its source](https://github.com/veniameen/gotipe-skills#vs-code)
before you confirm. This route needs Copilot Agent Host and plugin support.
If you already installed the skill in your project, keep that copy.

Try asking why a GoTipe save changed a table after ticking a task. In
[these two Markdown files](https://github.com/veniameen/gotipe-react-markdown-example#check-a-table-after-a-task-edit),
a misplaced backslash moves part of a service name into the owner column.
Both files still have 118 bytes.

**GitHub CLI (tested with 2.107.0)**

Preview the [standalone copy](https://github.com/veniameen/gotipe-skills) and its references.
The commands use the repository name directly. You can skip the skill search.

```sh
gh skill preview veniameen/gotipe-skills gotipe
```

To install for Codex in this project, run

```sh
gh skill install veniameen/gotipe-skills gotipe --agent codex --scope project
```

For GitHub Copilot or Cursor, replace `codex` with `github-copilot` or `cursor`. All three
use `.agents/skills/gotipe` at project scope, so a single installation is enough.
For a [fixed revision](https://github.com/veniameen/gotipe-skills#try-it-in-an-existing-project),
use `--pin` with the full commit SHA from the skill repository.

[Try a Markdown edit with your agent](https://gotipe.com/docs/getting-started/installation/#install-the-gotipe-skill-for-codex-github-copilot-or-cursor).
The check looks for a one-word change and compares all 41 saved bytes.
For a [proposal in PDF and Word](https://github.com/veniameen/gotipe-skills#check-a-markdown-export-in-nodejs),
ask your agent to verify the revised fee in both files.

**Node.js (22.20 or newer)**

```sh
npx skills@1.10.0 add veniameen/gotipe --skill gotipe
```

In Claude Code: `/plugin marketplace add veniameen/gotipe`, then `/plugin install gotipe@gotipe`.
Tools that discover skills by domain can read the [GoTipe skill index](https://gotipe.com/.well-known/agent-skills/index.json).

The [repository guide for agents](https://github.com/veniameen/gotipe/blob/main/llms.txt)
includes a runnable Markdown check and links for choosing an adapter, migrating from Tiptap
and restoring offline edits. For the complete list of pages, see the
[documentation index](https://gotipe.com/llms.txt). Each page is available as Markdown at the same address with `.md` instead of the trailing slash.

## Engine and collaboration

GoTipe owns its TypeScript and Rust/WASM engines, Markdown codec, transactions, history and CRDT.
It does not use Tiptap or ProseMirror. The same document and transaction contracts serve the
headless adapters and ready-made UI.

`engine: 'js'` works without WASM and suits a strict CSP. `engine: 'wasm'` enables Rust and
collaboration; `'auto'` tries WASM and falls back to JS when the module is unavailable. Schema and
document errors are never masked by switching engines.

GoTipe Cloud is the source of the backend you deploy yourself: API, WebSocket, PostgreSQL,
background exports and AI adapters. There is no hosted GoTipe Cloud. Your application owns saving,
permissions and its page structure.

See [release notes](https://github.com/veniameen/gotipe/releases) for version changes
and the [test matrix](https://github.com/veniameen/gotipe/blob/main/docs/development/testing.md) for required checks.

## Local setup

You need Node.js, the pnpm version from `packageManager`, Rust with `wasm32-unknown-unknown`,
wasm-pack and Binaryen (`wasm-opt`). Building the full workspace includes a separate PDF/DOCX WASM:

```sh
pnpm install --frozen-lockfile
pnpm build:wasm
pnpm build:export-wasm
pnpm build
pnpm --filter @gotipe/playground exec vite --host 127.0.0.1 --port 5173
```

Local address: `http://127.0.0.1:5173/`. PageEditor opens by default; the other examples are
available from the menu. The PDF/DOCX exporter loads only when you run the corresponding export and
is not part of the main editor WASM.

## Stack

Rust + WASM (Core) · TypeScript + pnpm + Turborepo (Packages) · Go + Chi (Cloud API) · PostgreSQL · Valkey · Playwright (E2E)

## Documentation

- [Development rules and SOLID](https://github.com/veniameen/gotipe/blob/main/AGENTS.md), [code map](https://github.com/veniameen/gotipe/blob/main/docs/development/code-map.md)
- [Dependencies](https://github.com/veniameen/gotipe/blob/main/docs/development/dependencies.md), [checks](https://github.com/veniameen/gotipe/blob/main/docs/development/testing.md)
- [Browser synchronization](https://github.com/veniameen/gotipe/blob/main/docs/development/browser-collaboration.md)
- [Cloud API and operational contracts](https://github.com/veniameen/gotipe/blob/main/docs/development/cloud-contract.md)
- [WASM budget](https://github.com/veniameen/gotipe/blob/main/docs/development/wasm-budget.md)

Documents `00`–`20` describe the original design and requirements. An idea appearing there does not
confirm that it is implemented; check status against the release plan, the public API and the
current tests.

## License

GoTipe is [MIT licensed](https://github.com/veniameen/gotipe/blob/main/LICENSE).
You can ship it in a paid product or a closed-source app without a GoTipe license fee, seat
limit or revenue threshold. Include the copyright and permission notice with copies or
substantial portions of the software.

**Upgrading an existing project?** The first MIT versions of `@gotipe/block-editor`,
`@gotipe/theme` and `@gotipe/ai-ui` are **0.1.7**. Earlier versions retain their original
licenses. [Check the versions and license in your app](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md#check-an-existing-installation).

Third-party dependencies, fonts and compiler assets retain their own
[licenses and notices](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md#third-party-notices).
