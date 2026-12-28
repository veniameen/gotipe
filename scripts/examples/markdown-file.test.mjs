import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { checkMarkdownInstall } from "./markdown-file.mjs";
import { registryProblems } from "./registry.mjs";

test("the Markdown item ships one client component with the example's three GoTipe packages", () => {
  const root = path.resolve(import.meta.dirname, "../..");
  assert.deepEqual(registryProblems(root), []);
  const registry = JSON.parse(readFileSync(path.join(root, "registry.json"), "utf8"));
  const item = registry.items.find(({ name }) => name === "markdown-file");
  assert.equal(item.type, "registry:component");
  assert.deepEqual(item.files, [
    { path: "examples/markdown-file/markdown-file.tsx", type: "registry:component" },
  ]);
  assert.match(readFileSync(path.join(root, item.files[0].path), "utf8"), /^"use client";/);
  assert.deepEqual(item.dependencies.sort(), ["@gotipe/core", "@gotipe/markdown", "@gotipe/react"]);
});

test("a standalone Markdown install rejects extra packages, nested UI and stray files", () => {
  const app = mkdtempSync(path.join(tmpdir(), "gotipe-markdown-host-"));
  const host = { dependencies: { next: "^16", react: "^19", "react-dom": "^19" } };
  const manifest = (more = {}) =>
    writeFileSync(
      path.join(app, "package.json"),
      JSON.stringify({
        dependencies: {
          ...host.dependencies,
          "@gotipe/core": "^0.1.6",
          "@gotipe/markdown": "^0.1.3",
          "@gotipe/react": "^0.1.5",
          ...more,
        },
      }),
    );
  const lock = (packages) =>
    writeFileSync(path.join(app, "package-lock.json"), JSON.stringify({ packages }));
  try {
    manifest();
    lock({ "node_modules/@gotipe/react": {} });
    checkMarkdownInstall(app, host);
    manifest({ "@gotipe/i18n": "^0.1.3" });
    assert.throws(() => checkMarkdownInstall(app, host), /must add exactly/);
    manifest();
    for (const name of ["theme", "block-editor", "ai-ui"]) {
      lock({ [`node_modules/other/node_modules/@gotipe/${name}`]: {} });
      assert.throws(() => checkMarkdownInstall(app, host), /unexpected UI package/);
    }
    lock({});
    mkdirSync(path.join(app, "components"));
    writeFileSync(path.join(app, "components/markdown-file.tsx"), "");
    assert.throws(() => checkMarkdownInstall(app, host), /outside the widgets alias/);
    rmSync(path.join(app, "components/markdown-file.tsx"));
    writeFileSync(path.join(app, "components/editor.tsx"), "");
    assert.throws(() => checkMarkdownInstall(app, host), /unexpected editor.tsx/);
  } finally {
    rmSync(app, { recursive: true, force: true });
  }
});
