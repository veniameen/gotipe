// `pnpm check:docs-site`: the public documentation (docs-site) against its own rules
// (docs-site/README.md, scripts/docs-site/rules.mjs):
// - nav.json and the pages on disk agree; no page is listed twice;
// - front matter has a title and a one-sentence description. Any license must be MIT.
// - the GoTipe Markdown codec reads every page with no raw (markdownRaw) blocks;
// - the body starts at H2; alerts are GFM kinds; fenced code names its language;
// - `demo` blocks name a demo of the README's list, at most one per page;
// - internal links point at a listed page and, with an anchor, at one of its headings;
// - README Markdown links use absolute destinations outside the current page;
// - links from the repository guide for agents name published Markdown pages;
// - the Context7 project description and agent rules fit the published text limits.
// The site that renders these pages checks them against its renderer in its own repository.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  DEMO_LANGUAGE,
  agentIndexErrors,
  agentMarkdownErrors,
  agentProjectErrors,
  browserExampleErrors,
  context7Errors,
  createSlugger,
  internalTarget,
  plainText,
  readmeDemoNames,
  readmeLinkErrors,
  splitFrontMatter,
} from "./docs-site/rules.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const rootArg = process.argv.indexOf("--root");
const root = rootArg > 0 ? path.resolve(process.argv[rootArg + 1]) : path.join(repo, "docs-site");
const markdownEntry = path.join(repo, "packages/markdown/dist/index.js");
const ALERTS = new Set(["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"]);

const errors = [];
const fail = (slug, message) => errors.push(`docs-site/${slug}.md: ${message}`);

if (!existsSync(markdownEntry)) {
  console.error("check:docs-site needs the built codec: pnpm --filter @gotipe/markdown build");
  process.exit(1);
}
const { parseMarkdown } = await import(pathToFileURL(markdownEntry).href);

/** The demo names a page may use: the README's list. */
function demoNames() {
  const readme = readmeDemoNames(readFileSync(path.join(root, "README.md"), "utf8"));
  if (!readme.length) errors.push("docs-site/README.md: the list of demo names is not found");
  return new Set(readme);
}

/** nav.json: the sections and their pages in order. */
function readNav() {
  const nav = JSON.parse(readFileSync(path.join(root, "nav.json"), "utf8"));
  if (!Array.isArray(nav.sections)) throw new Error("nav.json: `sections` must be an array");
  return nav;
}

const readPage = (slug) => readFileSync(path.join(root, `${slug}.md`), "utf8");

function pagesOnDisk(dir = root, prefix = "") {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory())
      return pagesOnDisk(path.join(dir, entry.name), `${prefix}${entry.name}/`);
    if (!entry.name.endsWith(".md") || (!prefix && entry.name === "README.md")) return [];
    return [`${prefix}${entry.name.slice(0, -3)}`];
  });
}

function walk(blocks, visit) {
  for (const block of blocks) {
    visit(block);
    walk(block.children ?? [], visit);
  }
}

function collectLinks(block, links) {
  if (!Array.isArray(block.content)) return;
  for (const span of block.content)
    for (const mark of span.marks)
      if (mark.type === "link") links.push(String(mark.attrs?.href ?? ""));
}

// ---- nav.json and the files ----
const nav = readNav();
const listed = nav.sections.flatMap((section) => section.pages);
const seen = new Set();
for (const slug of listed) {
  if (seen.has(slug)) fail(slug, "listed twice in nav.json");
  seen.add(slug);
  if (!existsSync(path.join(root, `${slug}.md`))) fail(slug, "listed in nav.json but missing");
}
for (const slug of pagesOnDisk()) if (!seen.has(slug)) fail(slug, "not listed in nav.json");

// ---- every page: front matter, blocks, headings ----
const demos = demoNames();
const pages = new Map();
for (const slug of seen) {
  if (!existsSync(path.join(root, `${slug}.md`))) continue;
  // title, description, packages and license (frontMatterErrors)
  const source = readPage(slug);
  for (const message of agentMarkdownErrors(source)) fail(slug, message);
  const { body, errors: frontErrors } = splitFrontMatter(source);
  for (const message of frontErrors) fail(slug, message);

  const { doc } = parseMarkdown(body);
  const slugger = createSlugger();
  const anchors = new Set();
  const links = [];
  let demoCount = 0;
  walk(doc.blocks, (block) => {
    if (block.type === "markdownRaw")
      fail(
        slug,
        `raw Markdown block (${block.attrs.kind || "unknown"}): ${String(block.content).slice(0, 60).replace(/\n/g, " ")}`,
      );
    if (block.type === "heading") {
      anchors.add(slugger(plainText(block.content).trim()));
      if (block.attrs.level === 1) fail(slug, "H1 in the body: the title is the H1, start at ##");
    }
    if (block.type === "callout" && !ALERTS.has(String(block.attrs.alert ?? "")))
      fail(slug, `callout ${block.attrs.alert ?? "without an alert kind"} is not a GFM alert`);
    if (block.type === "codeBlock") {
      const language = String(block.attrs.language ?? "").trim();
      if (!language) fail(slug, `code without a language: ${String(block.content).split("\n")[0]}`);
      if (language === DEMO_LANGUAGE) {
        demoCount++;
        const name = String(block.content).trim();
        if (!demos.has(name)) fail(slug, `unknown demo \`${name}\``);
      }
    }
    collectLinks(block, links);
  });
  if (demoCount > 1) fail(slug, `${demoCount} demos: at most one per page`);
  pages.set(slug, { anchors, links });
}

// ---- links between pages ----
for (const [slug, { links }] of pages) {
  for (const href of links) {
    const target = internalTarget(href, slug);
    if (!target) {
      if (/^\/docs(?:\/|$)/.test(href) || /^\.{0,2}\/.*\.md(?:#|$)/.test(href))
        fail(slug, `link ${href} is not a /docs/<page> path`);
      continue;
    }
    const page = pages.get(target.slug);
    if (!page) fail(slug, `link ${href}: no page ${target.slug} in nav.json`);
    else if (target.anchor && !page.anchors.has(target.anchor))
      fail(slug, `link ${href}: no heading #${target.anchor} on ${target.slug}`);
  }
}

function repositoryLinks(name) {
  const source = readFileSync(path.join(repo, name), "utf8");
  if (name === "llms.txt")
    for (const message of agentMarkdownErrors(source)) errors.push(`${name}: ${message}`);
  const { doc } = parseMarkdown(source);
  const links = [];
  walk(doc.blocks, (block) => collectLinks(block, links));
  return links;
}

// A standalone --root fixture contains only docs-site, without the repository files.
if (rootArg < 0) {
  const fileExists = (file) => statSync(path.join(repo, file), { throwIfNoEntry: false })?.isFile();
  const readme = repositoryLinks("README.md");
  for (const message of readmeLinkErrors(readme, fileExists)) errors.push(`README.md: ${message}`);
  const config = readFileSync(path.join(repo, "context7.json"), "utf8");
  for (const message of context7Errors(config)) errors.push(`context7.json: ${message}`);
  const index = repositoryLinks("llms.txt");
  for (const message of agentIndexErrors(index, pages)) errors.push(`llms.txt: ${message}`);
  const skill = ".agents/skills/gotipe/SKILL.md";
  const skillLinks = repositoryLinks(skill);
  const both = ["editor", "exporter"];
  for (const [name, links, examples] of [
    ["README.md", readme, both],
    ["llms.txt", index, both],
    [skill, skillLinks, both],
    [
      "getting-started/introduction",
      pages.get("getting-started/introduction")?.links ?? [],
      ["editor"],
    ],
    ["frameworks/react", pages.get("frameworks/react")?.links ?? [], ["editor"]],
    ["conversion/overview", pages.get("conversion/overview")?.links ?? [], ["exporter"]],
  ]) {
    for (const message of browserExampleErrors(links, examples)) errors.push(`${name}: ${message}`);
  }
  for (const [name, links, projects] of [
    ["README.md", readme, ["plan"]],
    ["packages/vue/README.md", repositoryLinks("packages/vue/README.md"), ["vue"]],
    ["frameworks/vue", pages.get("frameworks/vue")?.links ?? [], ["vue"]],
    ["llms.txt", index, ["react", "vue", "autosave", "plan", "export", "collaboration", "drafts"]],
    [skill, skillLinks, ["react", "vue", "autosave", "plan", "export", "collaboration", "drafts"]],
    [
      "getting-started/installation",
      pages.get("getting-started/installation")?.links ?? [],
      ["plan"],
    ],
    ["frameworks/react", pages.get("frameworks/react")?.links ?? [], ["react", "autosave", "plan"]],
    ["collaboration/overview", pages.get("collaboration/overview")?.links ?? [], ["drafts"]],
    ["collaboration/provider", pages.get("collaboration/provider")?.links ?? [], ["collaboration"]],
    ["conversion/overview", pages.get("conversion/overview")?.links ?? [], ["export"]],
    ["conversion/server", pages.get("conversion/server")?.links ?? [], ["export"]],
  ]) {
    for (const project of projects)
      for (const message of agentProjectErrors(links, project)) errors.push(`${name}: ${message}`);
  }
}

if (errors.length) {
  console.error(`check:docs-site: ${errors.length} problem(s)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(
  `check:docs-site: ${pages.size} pages in ${nav.sections.length} sections, ${demos.size} demos — ok`,
);
