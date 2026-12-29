// The rules of a documentation page (rules.mjs). node --test scripts/docs-site/rules.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  agentIndexErrors,
  agentMarkdownErrors,
  agentProjectErrors,
  browserExampleErrors,
  context7Errors,
  createSlugger,
  headingSlug,
  internalTarget,
  plainText,
  readmeDemoNames,
  readmeLinkErrors,
  splitFrontMatter,
} from "./rules.mjs";

const page = (front) => `---\n${front}\n---\n\nBody.\n`;

describe("First editor examples", () => {
  for (const path of [
    "docs-site/getting-started/quick-start.md",
    "docs-site/frameworks/react.md",
    "packages/core/README.md",
    "packages/react/README.md",
    ".agents/skills/gotipe/SKILL.md",
    ".agents/skills/gotipe/references/setup.md",
  ]) {
    it(`starts in JavaScript without writing browser storage in ${path}`, () => {
      const source = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
      const example = [...source.matchAll(/^```tsx?\b[^\n]*\n([\s\S]*?)^```$/gm)]
        .map((match) => match[1])
        .find((code) => /\b(?:useEditor|createEditor)\(/.test(code));
      assert.ok(example, "Expected an editor example");
      assert.doesNotMatch(example, /\b(?:localStorage|sessionStorage)\b/);
      assert.match(example, /\bengine:\s*["']js["']/);
    });
  }
});

describe("Context7 configuration", () => {
  it("counts Unicode code points and accepts both rule boundaries", () => {
    const rules = ["a", "𐐀".repeat(255), ...Array(48).fill("é")];
    assert.deepEqual(context7Errors(JSON.stringify({ rules, description: "x".repeat(500) })), []);
    assert.deepEqual(context7Errors('{"description":"0123456789"}'), []);
  });
  it("identifies each oversized field and its location", () => {
    const rules = ["ok", "z".repeat(256), "", null, ...Array(47).fill("x")];
    const errors = context7Errors(JSON.stringify({ rules, description: "z".repeat(501) }));
    assert.equal(errors.length, 5);
    for (const part of ["description", "50 rules", "rules[1]", "rules[2]", "rules[3]"]) {
      assert.ok(
        errors.some((message) => message.includes(part)),
        part,
      );
    }
  });
  it("rejects malformed configuration instead of skipping validation", () => {
    for (const text of ["{", "null", "[]", '{"rules":{}}', '{"description":"short"}']) {
      assert.ok(context7Errors(text).length > 0);
    }
  });
});

describe("Markdown source for agents", () => {
  it("catches HTML triggers in prose, fences and the first characters of the file", () => {
    for (const source of [
      "A menu opens on `<body>`.",
      "## Template\n\n```html\n<body class='editor'>\n```",
      "  <!DOCTYPE html>",
      "\n<html lang='en'>",
    ])
      assert.match(agentMarkdownErrors(source)[0], /GitMCP/);
  });

  it("accepts DOM references, ordinary tags and JSX in Markdown", () => {
    assert.deepEqual(agentMarkdownErrors("Use `document.body`, `<html>` and `<Editor />`."), []);
  });
});

describe("front matter", () => {
  it("reads strings, quoted strings and lists", () => {
    const { data, body, errors } = splitFrontMatter(
      page(
        'title: Tables\ndescription: "One: sentence."\npackages: ["@gotipe/core"]\nlicense: MIT',
      ),
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(data, {
      title: "Tables",
      description: "One: sentence.",
      packages: ["@gotipe/core"],
      license: "MIT",
    });
    assert.equal(body, "\nBody.\n");
  });

  it("explains bad input instead of throwing", () => {
    const quoted = splitFrontMatter(page('title: "Tables" vs "Grids"\ndescription: x'));
    assert.equal(quoted.errors.length, 2);
    assert.match(quoted.errors[0], /`title` is not one quoted string/);
    assert.equal(quoted.errors[1], "front matter has no title");
    assert.deepEqual(splitFrontMatter(page("title: T\ndescription: D\npackages: x")).errors, [
      "front matter `packages` is not a list of package names",
    ]);
    assert.match(
      splitFrontMatter(page("title: T\ndescription: D\npackages: [1]")).errors[0],
      /not a JSON list of strings/,
    );
    for (const license of ["GPL", "Commercial"])
      assert.match(
        splitFrontMatter(page(`title: T\ndescription: D\nlicense: ${license}`)).errors[0],
        /license` must be MIT/,
      );
    assert.deepEqual(splitFrontMatter(page("description: D")).errors, [
      "front matter has no title",
    ]);
    assert.deepEqual(splitFrontMatter("No front matter.").errors, ["no front matter"]);
    assert.deepEqual(splitFrontMatter(page("title: T\ndescription: Use `x`")).errors, [
      "front matter `description` holds Markdown",
    ]);
  });
});

describe("heading ids", () => {
  it("follow GitHub: lower case, punctuation dropped, spaces as hyphens", () => {
    assert.equal(headingSlug("The find bar of BlockEditor"), "the-find-bar-of-blockeditor");
    assert.equal(headingSlug("insertTable({ rows })"), "inserttable-rows-");
    assert.equal(headingSlug("Éditer la table"), "éditer-la-table");
    assert.equal(headingSlug("Über emoji 🎉"), "über-emoji-");
    assert.equal(headingSlug("Таблицы и списки"), "таблицы-и-списки");
  });

  it("number repeated headings within a page", () => {
    const slug = createSlugger();
    assert.deepEqual(
      [slug("Usage"), slug("Usage"), slug("Usage"), slug("!!!")],
      ["usage", "usage-1", "usage-2", "section"],
    );
  });

  it("read a heading's text on one line, a hard break as a space", () => {
    assert.equal(plainText([{ text: "Two\nlines" }, { text: " here" }]), "Two lines here");
    assert.equal(plainText("raw"), "raw");
    assert.equal(plainText(null), "");
  });
});

describe("internal links", () => {
  it("split a docs path into its page and anchor", () => {
    assert.deepEqual(internalTarget("/docs/concepts/commands#chain", "a/b"), {
      slug: "concepts/commands",
      anchor: "chain",
    });
    assert.deepEqual(internalTarget("/docs/concepts/commands/", "a/b"), {
      slug: "concepts/commands",
      anchor: "",
    });
    assert.deepEqual(internalTarget("#%C3%A9", "a/b"), { slug: "a/b", anchor: "é" });
  });

  it("keep a malformed anchor as written and leave other links alone", () => {
    assert.deepEqual(internalTarget("#100%", "a/b"), { slug: "a/b", anchor: "100%" });
    assert.equal(internalTarget("https://example.com/docs/x", "a/b"), null);
    assert.equal(internalTarget("mailto:a@b.c", "a/b"), null);
  });
});

describe("demos", () => {
  it("read the README's demo names", () => {
    const readme = "- **Live demo**: … Names: `tables`,\n  `ai`, `i18n`. At most one per page.";
    assert.deepEqual(readmeDemoNames(readme), ["tables", "ai", "i18n"]);
    assert.deepEqual(readmeDemoNames("No list here."), []);
  });
});

describe("links in copies of the repository README", () => {
  const blob = "https://github.com/veniameen/gotipe/blob/main/";
  const exists = (file) => file === "SUPPORT.md";

  it("accepts absolute links, a file with an anchor and a same-page fragment", () => {
    assert.deepEqual(
      readmeLinkErrors(
        [`${blob}SUPPORT.md#share-a-result`, "https://gotipe.com/llms.txt", "#examples"],
        exists,
      ),
      [],
    );
  });

  it("flags paths that a directory cannot resolve and stale GitHub file links", () => {
    for (const href of [
      "SUPPORT.md",
      "./llms.txt",
      "/docs/",
      ".agents/skills/gotipe/SKILL.md",
      `${blob}missing.md`,
      "https://",
    ]) {
      const errors = readmeLinkErrors([href], exists);
      assert.equal(errors.length, 1, href);
      assert.ok(errors[0].includes(href));
    }
  });
});

describe("repository guide for agents", () => {
  const pages = new Set(["frameworks/vue"]);

  it("distinguishes the local file mode from the ordinary editor and the exporter source", () => {
    const editor = "https://veniameen.github.io/gotipe-react-markdown-example/editor/";
    const exporter = "https://veniameen.github.io/gotipe-node-render-example/";
    const both = ["editor", "exporter"];
    assert.deepEqual(browserExampleErrors([`${editor}?markdown`, exporter], both), []);
    assert.deepEqual(browserExampleErrors([editor, exporter], both), [
      `missing browser editor link: ${editor}?markdown`,
    ]);
    assert.equal(
      browserExampleErrors(
        ["https://github.com/veniameen/gotipe-node-render-example"],
        ["exporter"],
      ).length,
      1,
    );
  });

  it("keeps the downloadable React example paired with its checksum", () => {
    const zip = "https://gotipe.com/examples/gotipe-react-markdown.zip";
    const digest = `${zip}.sha256`;
    assert.deepEqual(agentProjectErrors([zip, digest]), []);
    for (const links of [
      [zip],
      [digest],
      [zip, `${digest}?alternate`],
      [`${zip}#section`, digest],
    ]) {
      assert.equal(agentProjectErrors(links).length, 1);
    }
    assert.equal(agentProjectErrors([]).length, 2);
  });

  it("distinguishes the React autosave download from the in-memory project", () => {
    const zip =
      "https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip";
    const plain = "https://gotipe.com/examples/gotipe-react-markdown.zip";
    const pair = [zip, `${zip}.sha256`];
    assert.deepEqual(agentProjectErrors(pair, "autosave"), []);
    assert.equal(agentProjectErrors(pair, "react").length, 2);
    for (const links of [
      [zip, `${plain}.sha256`],
      [plain, pair[1]],
      [zip, `${pair[1]}?alt`],
    ]) {
      assert.equal(agentProjectErrors(links, "autosave").length, 1);
    }
    assert.equal(agentProjectErrors([plain, `${plain}.sha256`], "autosave").length, 2);
  });

  it("pairs the Vue file project with its own checksum", () => {
    const base = "https://veniameen.github.io/gotipe-vue-headless-example/";
    const zip = `${base}gotipe-vue-markdown.zip`;
    const digest = `${zip}.sha256`;
    const react = "https://gotipe.com/examples/gotipe-react-markdown.zip";
    assert.deepEqual(agentProjectErrors([zip, digest], "vue"), []);
    assert.equal(agentProjectErrors([base, digest], "vue").length, 1);
    assert.equal(agentProjectErrors([zip, `${react}.sha256`], "vue").length, 1);
    assert.equal(agentProjectErrors([react, `${react}.sha256`], "vue").length, 2);
  });

  it("requires the offline Markdown checker and its own checksum", () => {
    const base = "https://veniameen.github.io/gotipe-react-markdown-example/";
    const zip = `${base}gotipe-markdown-check.zip`;
    const other = `${base}gotipe-react-autosave.zip`;
    assert.deepEqual(agentProjectErrors([zip, `${zip}.sha256`], "plan"), []);
    assert.equal(agentProjectErrors([zip, `${other}.sha256`], "plan").length, 1);
    assert.equal(agentProjectErrors([other, `${zip}.sha256`], "plan").length, 1);
    assert.equal(agentProjectErrors([other, `${other}.sha256`], "plan").length, 2);
  });

  it("checks the Node export ZIP and its checksum independently of the React project", () => {
    const zip = "https://gotipe.com/examples/gotipe-markdown-export.zip";
    const react = "https://gotipe.com/examples/gotipe-react-markdown.zip";
    const digest = `${zip}.sha256`;
    assert.deepEqual(agentProjectErrors([zip, digest], "export"), []);
    assert.equal(agentProjectErrors([react, `${react}.sha256`], "export").length, 2);
    for (const links of [[zip], [digest], [zip, `${digest}?stale`], [`${zip}#setup`, digest]]) {
      assert.equal(agentProjectErrors(links, "export").length, 1);
    }
  });

  it("keeps local collaboration independent of the single-editor demo and its digest", () => {
    const zip = "https://gotipe.com/examples/gotipe-local-collaboration.zip";
    const single = "https://gotipe.com/examples/gotipe-react-markdown.zip";
    const digest = `${zip}.sha256`;
    assert.deepEqual(agentProjectErrors([zip, digest], "collaboration"), []);
    for (const links of [[zip], [digest], [zip, `${single}.sha256`], [single, digest]]) {
      assert.equal(agentProjectErrors(links, "collaboration").length, 1);
    }
    assert.equal(agentProjectErrors([single, `${single}.sha256`], "collaboration").length, 2);
  });

  it("requires the offline draft check and its own checksum", () => {
    const zip = "https://gotipe.com/examples/gotipe-two-drafts.zip";
    const react = "https://gotipe.com/examples/gotipe-local-collaboration.zip";
    assert.deepEqual(agentProjectErrors([zip, `${zip}.sha256`], "drafts"), []);
    for (const links of [
      [zip, `${react}.sha256`],
      [react, `${zip}.sha256`],
    ]) {
      assert.equal(agentProjectErrors(links, "drafts").length, 1);
    }
  });

  it("accepts listed source pages alongside external references", () => {
    const links = [
      "https://gotipe.com/docs/frameworks/vue.md",
      "https://gotipe.com/llms.txt",
      "https://github.com/veniameen/gotipe",
    ];
    assert.deepEqual(agentIndexErrors(links, pages), []);
  });

  it("catches an obsolete path, HTML, and a guide with no documentation", () => {
    for (const link of [
      "https://gotipe.com/docs/frameworks/unknown.md",
      "https://gotipe.com/docs/frameworks/vue/",
      "/docs/frameworks/vue.md",
      "http://gotipe.com/docs/frameworks/vue.md",
    ]) {
      const errors = agentIndexErrors(["https://gotipe.com/docs/frameworks/vue.md", link], pages);
      assert.equal(errors.length, 1);
      assert.ok(errors[0].includes(link));
    }
    assert.equal(agentIndexErrors([], pages).length, 1);
  });
});
