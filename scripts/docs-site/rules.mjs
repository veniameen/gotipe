// The rules of a documentation page (docs-site/README.md) that `pnpm check:docs-site` holds the
// pages to: the front matter, heading ids as GitHub writes them, links between pages and the names
// of the live demos. Pure functions; reading the disk is the check's (scripts/check-docs-site.mjs).
// The site that renders docs-site reads the pages by the same rules.

/**
 * GitMCP's fetchUrlContent can run the entire source through an HTML converter,
 * even when a tag occurs only inside a code span in the middle of a Markdown guide.
 * Mirror its case-sensitive HTML detection here, outside the Markdown codec.
 * @param {string} source
 */
export function agentMarkdownErrors(source) {
  const start = source.trimStart();
  if (start.startsWith("<!DOCTYPE") || start.startsWith("<html") || source.includes("<body")) {
    return ["GitMCP reads this Markdown as HTML. Use document.body or name the element in prose."];
  }
  return [];
}

/**
 * Check the text limits from https://context7.com/schema/context7.json offline.
 * JSON Schema measures Unicode code points, including supplementary characters.
 * @param {string} source
 */
export function context7Errors(source) {
  let config;
  try {
    config = JSON.parse(source);
  } catch (error) {
    return [`invalid JSON: ${error.message}`];
  }
  if (!config || typeof config !== "object" || Array.isArray(config))
    return ["expected a JSON object"];
  const errors = [];
  if ("description" in config) {
    const length = typeof config.description === "string" ? [...config.description].length : 0;
    if (length < 10 || length > 500) errors.push("description must contain 10 to 500 characters");
  }
  if ("rules" in config) {
    if (!Array.isArray(config.rules)) return [...errors, "rules must be an array"];
    if (config.rules.length > 50) errors.push("expected at most 50 rules");
    config.rules.forEach((rule, index) => {
      if (typeof rule !== "string" || !rule || [...rule].length > 255)
        errors.push(`rules[${index}] must contain 1 to 255 characters`);
    });
  }
  return errors;
}

/**
 * @typedef {{ title?: string, description?: string, packages?: string[], license?: string }} FrontMatter
 */

/**
 * Splits `---` front matter off a page. The keys are `key: value` lines; a value is a bare or
 * quoted string, or a JSON array of strings. The body keeps its own bytes.
 * @param {string} source
 * @returns {{ data: FrontMatter, body: string, errors: string[] }}
 */
export function splitFrontMatter(source) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source, errors: ["no front matter"] };
  /** @type {Record<string, unknown>} */
  const data = {};
  const errors = [];
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!pair) {
      errors.push(`front matter line not understood: ${line}`);
      continue;
    }
    const [, key, raw] = pair;
    const value = raw.trim();
    if (value.startsWith("[")) {
      try {
        const list = JSON.parse(value);
        if (!Array.isArray(list) || list.some((item) => typeof item !== "string"))
          throw new Error("not a list of strings");
        data[key] = list;
      } catch {
        errors.push(`front matter \`${key}\` is not a JSON list of strings`);
      }
    } else if (/^".*"$/.test(value)) {
      try {
        data[key] = JSON.parse(value);
      } catch {
        errors.push(`front matter \`${key}\` is not one quoted string: ${value}`);
      }
    } else if (/^'.*'$/.test(value)) {
      data[key] = value.slice(1, -1);
    } else data[key] = value;
  }
  errors.push(...frontMatterErrors(data));
  return { data: /** @type {FrontMatter} */ (data), body: source.slice(match[0].length), errors };
}

/**
 * What a page's front matter must hold: a title and a one-sentence description as text, packages
 * as a list of names, license MIT when supplied.
 * @param {Record<string, unknown>} data
 * @returns {string[]}
 */
export function frontMatterErrors(data) {
  const errors = [];
  for (const key of ["title", "description"]) {
    if (data[key] === undefined || data[key] === "") errors.push(`front matter has no ${key}`);
    else if (typeof data[key] !== "string") errors.push(`front matter \`${key}\` is not text`);
  }
  if (typeof data.description === "string" && /`|\]\(|\*\*|__/.test(data.description))
    errors.push("front matter `description` holds Markdown");
  if (
    data.packages !== undefined &&
    (!Array.isArray(data.packages) || data.packages.some((name) => typeof name !== "string"))
  )
    errors.push("front matter `packages` is not a list of package names");
  if (data.license !== undefined && data.license !== "MIT")
    errors.push(`front matter \`license\` must be MIT, received ${JSON.stringify(data.license)}`);
  return errors;
}

/**
 * The id of a heading, as GitHub writes it, so `/docs/page#anchor` links in the sources stay
 * valid on GitHub too: lower case (locale-free, Cyrillic included), punctuation dropped,
 * each space a hyphen.
 * @param {string} text
 */
export function headingSlug(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

/** Unique heading ids within one page: the second "Usage" becomes `usage-1`. */
export function createSlugger() {
  /** @type {Map<string, number>} */
  const seen = new Map();
  return (/** @type {string} */ text) => {
    const base = headingSlug(text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

/** The fence language of a live demo. */
export const DEMO_LANGUAGE = "demo";

/**
 * The demo names listed in docs-site/README.md («Names: `block-editor`, …»): the names a page's
 * `demo` block may use.
 * @param {string} readme
 * @returns {string[]}
 */
export function readmeDemoNames(readme) {
  const flat = readme.replace(/\s+/g, " ");
  const list = /Names: (.*?)\. At most one per page/.exec(flat);
  if (!list) return [];
  return [...list[1].matchAll(/`([a-z0-9-]+)`/g)].map((match) => match[1]);
}

/**
 * An internal docs link (`/docs/page` or `/docs/page#anchor`, or `#anchor` on the same page),
 * split into its page slug and anchor; null for any other link.
 * @param {string} href
 * @param {string} currentSlug
 * @returns {{ slug: string, anchor: string } | null}
 */
export function internalTarget(href, currentSlug) {
  if (href.startsWith("#")) return { slug: currentSlug, anchor: decodeAnchor(href.slice(1)) };
  const match = /^\/docs\/([^#?]*?)\/?(?:#(.*))?$/.exec(href);
  if (!match) return null;
  return { slug: match[1], anchor: match[2] ? decodeAnchor(match[2]) : "" };
}

/** A percent-encoded anchor as text; a malformed one (`#100%`) stays as written. */
function decodeAnchor(/** @type {string} */ anchor) {
  try {
    return decodeURIComponent(anchor);
  } catch {
    return anchor;
  }
}

/**
 * The text of a block's content on one line, a hard break ("\n") read as a space: for anchors.
 * @param {unknown} content rich text spans, raw text or null
 * @returns {string}
 */
export function plainText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content.map((span) => String(span.text).replace(/\n/g, " ")).join("");
}

/** Directories can mirror the README without a base URL for repository files. */
export function readmeLinkErrors(links, fileExists) {
  const errors = [];
  const prefix = "/veniameen/gotipe/blob/main/";
  for (const href of links) {
    if (href.startsWith("#")) continue;
    const url = URL.parse(href);
    if (!href.startsWith("https://") || !url) {
      errors.push(`expected an absolute HTTPS link for README mirrors: ${href}`);
      continue;
    }
    const { origin, pathname } = url;
    if (origin === "https://github.com" && pathname.startsWith(prefix)) {
      const file = pathname.slice(prefix.length);
      if (!fileExists(file)) errors.push(`missing file linked from the README: ${href}`);
    }
  }
  return errors;
}

const browserExamples = {
  editor: "https://veniameen.github.io/gotipe-react-markdown-example/editor/?markdown",
  exporter: "https://veniameen.github.io/gotipe-node-render-example/",
};

/** The starter's default view has no local file commands. Keep the query string. */
export function browserExampleErrors(links, examples) {
  return examples
    .filter((name) => !links.includes(browserExamples[name]))
    .map((name) => `missing browser ${name} link: ${browserExamples[name]}`);
}

const agentProjects = {
  vue: "https://veniameen.github.io/gotipe-vue-headless-example/gotipe-vue-markdown.zip",
  react: "https://gotipe.com/examples/gotipe-react-markdown.zip",
  autosave: "https://veniameen.github.io/gotipe-react-markdown-example/gotipe-react-autosave.zip",
  plan: "https://veniameen.github.io/gotipe-react-markdown-example/gotipe-markdown-check.zip",
  export: "https://gotipe.com/examples/gotipe-markdown-export.zip",
  collaboration: "https://gotipe.com/examples/gotipe-local-collaboration.zip",
  drafts: "https://gotipe.com/examples/gotipe-two-drafts.zip",
};

/** Agents can receive a copy of the docs with its code fences stripped. */
export function agentProjectErrors(links, example = "react") {
  const project = agentProjects[example];
  return [project, `${project}.sha256`]
    .filter((href) => !links.includes(href))
    .map((href) => `missing ${example} project link: ${href}`);
}

/** The root llms.txt is read away from the site. Its docs links need absolute Markdown URLs. */
export function agentIndexErrors(links, pages) {
  const errors = [];
  let found = false;
  for (const href of links) {
    if (!href.startsWith("https://")) {
      errors.push(`expected an absolute HTTPS link: ${href}`);
      continue;
    }
    const prefix = "https://gotipe.com/docs/";
    if (!href.startsWith(prefix)) continue;
    if (!href.endsWith(".md") || !pages.has(href.slice(prefix.length, -3))) {
      errors.push(`expected a listed Markdown page: ${href}`);
      continue;
    }
    found = true;
  }
  if (!found) errors.push("no links to documentation pages");
  return errors;
}
