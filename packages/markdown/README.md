# @gotipe/markdown

Lossless GFM Markdown ⇄ GoTipe document codec for editing Markdown files that live in Git.

- An unchanged file round-trips **byte-for-byte** with its source snapshot (BOM, front
  matter, CRLF, missing trailing newline, odd spacing, HTML, footnotes and link definitions).
- After an edit, untouched blocks retain their source bytes unless the surrounding
  structure requires a rewrite, such as indented code moved after a list. Changed blocks may
  use canonical Markdown.
- Plain JS (ESM and CommonJS builds) without runtime dependencies: GoTipe's own CommonMark/GFM
  grammar (`src/grammar`). No side effects on import, no Node-only APIs, no
  `eval`/`new Function`, no WASM (CSP note below).

Will ticking one task also change the indentation of the list?
[Check a local copy of your Markdown file](https://gotipe.com/docs/getting-started/introduction/#check-a-task-in-your-own-markdown-file)
with the offline example. It compares the saved bytes with the change you expected
and leaves the original alone. You need Node.js 22, 24 or 26.

## Install and get started

```sh
npm install @gotipe/markdown
```

Save this as `notes.mjs` and run `node notes.mjs`. The file has an underlined heading,
Windows line endings and no newline after the checkbox.

```js
import { parseMarkdown, serializeMarkdown } from "@gotipe/markdown";

const input = "Notes\r\n=====\r\n\r\n- [ ] Ship";
const { doc, snapshot } = parseMarkdown(input);
const saved = serializeMarkdown(doc, snapshot);

console.log(saved.text === input); // true
console.log(JSON.stringify(serializeMarkdown(doc).text)); // "# Notes\n\n- [ ] Ship\n"
```

The snapshot remembers how you wrote the heading. Without it the serializer writes
`# Notes`, uses LF and adds a final newline. Keep `saved.snapshot` with that file
for the next save. If you switch files, switch snapshots too.

[Edit a paragraph and compare the bytes](https://gotipe.com/docs/guides/edit-markdown-without-reformatting/),
[try two files in React](https://veniameen.github.io/gotipe-react-markdown-example/)
or read the [serialization limits](https://gotipe.com/docs/conversion/markdown/).

[Source](https://github.com/veniameen/gotipe/tree/main/packages/markdown) · [MIT license](https://github.com/veniameen/gotipe/blob/main/packages/markdown/LICENSE) · [Ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml)

## API

```ts
parseMarkdown(text: string, options?: {
  previous?: MarkdownSnapshot;   // re-parse after an external change: reuse block ids
  previousDoc?: Doc;             // same, when no snapshot is available (matches by fingerprint)
  createId?: () => string;       // default: UUID v7
}): { doc: Doc; snapshot: MarkdownSnapshot };

serializeMarkdown(doc: Doc, snapshot?: MarkdownSnapshot):
  { text: string; snapshot: MarkdownSnapshot; map: MarkdownMap };

blockToMarkdown(block: Block, eol?: string): string;   // one block, canonical Markdown
isBlockEmpty(block: Block): boolean;                    // blocks the serializer skips
fingerprint(block: Block): string;                      // id-free canonical JSON of a block

mdOffsetToText(map, mdOffset, bias?: "before" | "after"): { blockId; offset } | null;
textOffsetToMd(map, blockId, offset, bias?: "before" | "after"): number | null; // at a mark's edge: past or before its delimiters
textRangeToMd(map, from, to): { start; end } | null;   // a text range without delimiters at its edges

markdownRawNodeSpec   // GoTipe NodeSpec of the `markdownRaw` block, for defineExtension
```

`MarkdownSnapshot` is plain JSON (store it next to the open file). It holds the original text,
BOM, front matter, EOL style, and per top-level block its id, source range, fingerprint, nested
block ranges and text segments, plus the gaps between blocks and the trailing text.

`MarkdownMap.blocks` lists every block (nested too) with its range in `text`;
`MarkdownMap.segments` maps ranges of a block's flat text (concatenated span texts, or the raw
string of a code/raw block) to Markdown ranges. `exact: true` segments map char by char;
escapes (`\*`), character references (`&amp;`), soft breaks (a space of the text over a line
ending and the stripped prefix of the next line), `<br>` in cells etc. get their own non-exact
segment.

## How serialization works

For each top-level block of `doc`:

1. The snapshot has a block with the same id **and** the same fingerprint → its original source
   slice is emitted verbatim. Fingerprints ignore ids and Markdown style attrs (`marker`,
   `delimiter`, `spread`, and `breaks` of older documents) and attrs the codec does not use
   (e.g. a callout `emoji`).
2. If only task states changed in a list, the writer tries replacing the characters
   inside the affected brackets. Unchanged rows keep their indentation, uppercase
   `[X]` markers and original link spelling. The entire list must parse back to
   the intended content. Adjacent lists may still need different bullets to stay separate.
3. Otherwise the block is serialized, re-parsed and compared with the input; the first rendering
   strategy that round-trips wins (delimiters → `<url>` autolinks → `<strong>`/`<em>`/`<s>` tags).
   When a change leaves an emphasized range in the unchanged prefix or suffix, the writer
   tries its original underscores. For example, adding `Now ` to `Ask __Sam__` gives
   `Now Ask __Sam__`. Removing the space before the name gives `Ask**Sam**` because
   underscores inside a word would lose the bold mark.
   The writer also tries to keep bold or italic markers outside a single explicit link.
   For example, changing Friday to Monday in `See **[guide](guide.md)** on Friday.`
   keeps `**[guide](guide.md)**`. The current link supplies its destination and title.
   A changed label or a new word boundary can still require different syntax.
   When a selection includes the space at the edge of a link label, the writer can
   keep the space in the formatting with a character reference. Applying bold to
   all four characters in `[kit ](u)` gives `[**kit&#32;**](u)`. This works in
   Markdown readers that disable inline HTML. Selecting just `kit` gives `[**kit** ](u)`.
   In a plain paragraph, editing `five` in `[03:12] Wait five minutes.` can leave
   the timestamp exactly as written. The writer only keeps literal, standalone labels
   in an unchanged prefix or suffix. It still escapes newly typed brackets. Raw Markdown
   elsewhere can introduce reference definitions, so it disables this shortcut.
   A soft break is a space in the document, so the writer reads the block's old source from the
   snapshot again and writes a space back as the line ending it was while the words around it
   are still there (`serialization/line-breaks.ts`): an edit rewrites only the lines it touches.

Between two blocks that were adjacent in the original the original gap is kept (unless a block
changed type and the gap has no blank line); otherwise `EOL EOL`. BOM, front matter and the
leading gap are always kept; the trailing text is kept when the last block is the original last
one, otherwise the file ends with one EOL. Empty paragraphs/headings are skipped
(`isBlockEmpty`) unless they are preserved verbatim. Re-serialized blocks use the file's EOL.

Structural hazards are handled: adjacent lists that would merge get a different marker, a leading
`---` divider is written as `***` when it would be read as front matter, an indented code block
after a list is re-fenced, nested ordered lists not starting at 1 get a blank line.

## Document model

| Markdown | Block |
| --- | --- |
| paragraph | `paragraph`: a soft line break is a space, a hard one (`\` or two spaces) is `"\n"` |
| `#`…`######`, setext | `heading {level}` |
| `-`/`*`/`+` list | `bulletList {marker, spread}` → `listItem` (rich text, nested lists only) |
| `1.`/`1)` list | `orderedList {start, delimiter, spread}` → `listItem` |
| task list (`- [ ]`, `- [x]`, also bare `- [ ]`) | `todoList {marker, spread}` → `todoItem {checked}` (nested lists, sub-tasks included) |
| quote with exactly one paragraph | `blockquote` |
| `> [!NOTE]` … (GFM alerts) | `callout {type: "note"…, alert: "NOTE"…}` |
| fenced / indented code | `codeBlock {language, meta?}` (content: string) |
| `---`, `***`, `___` | `divider` |
| paragraph with only `![alt](src "caption")` | `image {src, alt, caption}` |
| paragraph with only `[name](relative/name)` | `file {url, name}` |
| GFM table | `table {align}` → `tableRow` → `tableHeader` / `tableCell` |
| HTML blocks, definitions, footnote definitions, anything else | `markdownRaw {kind}` (exact source) |

Marks: `bold`, `italic`, `strikethrough`, `code`, `link {href, title?}`, and paired simple inline
tags `<u>` → `underline`, `<mark>` → `highlight`, `<sup>`, `<sub>`, `<em>/<i>`, `<strong>/<b>`,
`<s>/<del>`. Other inline HTML, footnote references, reference links/images and inline images
are kept verbatim as text with the `mdRaw` mark. Line breaks follow CommonMark: a soft break and
a line ending inside inline code read as a space, a hard break as `"\n"`. The writer writes a
`"\n"` as a hard break (`\` + EOL, `&#10;` at the start or end of the text); in table cells and
headings `"\n"` ⇄ `<br>`. Verbatim `mdRaw` text keeps the line endings of its source.

Register the raw block and the raw mark in the editor:

```ts
import { defineExtension } from "@gotipe/core";
import { markdownRawNodeSpec } from "@gotipe/markdown";

const MarkdownRaw = defineExtension({ name: "markdownRaw", nodes: [markdownRawNodeSpec] });
const MarkdownRawMark = defineExtension({
  name: "mdRaw",
  marks: [{ name: "mdRaw", attrs: {}, rank: 90 }],
});
```

`markdownRawNodeSpec` has the type of `NodeSpec` from `@gotipe/core`. The type is repeated in
this package, because core depends on it and not the other way round.

## Known limitations

- Plain text that GFM autolinks (`https://…`, `www.…`, e-mail addresses) becomes a link when the
  file is parsed again: the GFM transform works on decoded text, escaping cannot prevent it.
- Inline code: Markdown has no line break inside code; `"\n"` is written as a line ending only
  where that is safe (otherwise a space), never in headings/cells, and reads back as a space. In table cells a backslash directly before `|` inside code cannot be
  expressed in GFM (it is written as `\\\|` and reads back with an extra backslash).
- `file` blocks round-trip only when `name` equals the decoded basename of a relative `url`;
  otherwise they read back as a paragraph with a link. Conversely a paragraph that is only such a
  link (or only an image) is read as a `file` (`image`) block.
- Lists mixing task and normal items, items with several paragraphs/code/quotes and ordered
  task lists are kept as one `markdownRaw` block. Quotes with more than one paragraph likewise.
  Nested task lists and lists under a task are parsed as nested `todoList`/lists. `<details>` blocks are split by CommonMark into HTML / paragraph / HTML
  blocks (the inner paragraphs are editable).
- Re-serialized blocks use canonical syntax (ATX headings, fenced code, `*`/`**`/`~~`,
  `| a |` tables, `<url>` or bare autolinks); list markers, delimiters, start and spread are kept.
  When emphasis cannot be expressed with delimiters (`** a**`, `x*(y)*`), HTML tags are used.
- Reference links and footnote references stay verbatim (`mdRaw`), they are not editable as links.
- Non-GFM callout types are mapped to alerts (`info` → `NOTE`, `success` → `TIP`,
  `error`/`danger` → `CAUTION`). Unknown block types: string content is written verbatim, rich
  text as a paragraph.
- Segments for named character references that decode to two code points use a heuristic.

### Strict CSP / Trusted Types

The owned parser decodes named character references with a platform-independent data
table. Import and parsing do not create DOM elements, use `innerHTML`, or evaluate code.
No third-party parser or bundler alias is required. The entity data provenance and
license are included in the package's third-party notices. An application that embeds the
parser still runs its own CSP acceptance checks.

## Development

```bash
pnpm --filter @gotipe/markdown test        # Vitest (property test: 400 seeded documents)
pnpm --filter @gotipe/markdown typecheck
pnpm --filter @gotipe/markdown build
```
