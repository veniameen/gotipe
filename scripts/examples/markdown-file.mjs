import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const REQUIRED = ["@gotipe/core", "@gotipe/markdown", "@gotipe/react"];

/** Compare the shadcn install to the stripped host, including nested packages in npm's lock. */
export function checkMarkdownInstall(project, host) {
  const read = (file) => JSON.parse(readFileSync(path.join(project, file), "utf8"));
  const installed = read("package.json");
  assert.deepEqual(
    Object.keys(installed.dependencies).sort(),
    [...Object.keys(host.dependencies), ...REQUIRED].sort(),
    "markdown-file must add exactly core, Markdown and React",
  );
  assert.equal(
    existsSync(path.join(project, "components/editor.tsx")),
    false,
    "unexpected editor.tsx",
  );
  assert.equal(
    existsSync(path.join(project, "components/markdown-file.tsx")),
    false,
    "unexpected markdown-file.tsx outside the widgets alias",
  );
  for (const location of Object.keys(read("package-lock.json").packages)) {
    assert.doesNotMatch(
      location,
      /(?:^|\/)node_modules\/@gotipe\/(?:block-editor|theme|ai-ui)$/,
      `unexpected commercial package at ${location}`,
    );
  }
}

export const note = "---\r\ntitle: Alpha\r\n---\r\n\r\n__Keep this__\r\n\r\nDraft A\r\n";

export const header = "---\r\ntitle: Empty\r\n---\r\n\r\n";

export const reminder = "__Send__ Friday. \r\n";
export const tasks = "*   [X] __Publish__  \r\n*   [ ] __Publish__  \r\n";

/** JSON escapes CRLF so browser text normalization cannot hide a change on save. */
export const markdownPage = `"use client";

import { useState } from "react";
import { MarkdownFile } from "@/widgets/markdown-file";

export default function Home() {
  const [files, setFiles] = useState({
    "a.md": ${JSON.stringify(note)},
    "blank.md": "",
    "header.md": ${JSON.stringify(header)},
    "reminder.md": ${JSON.stringify(reminder)},
    "tasks.md": ${JSON.stringify(tasks)},
  });
  const [active, setActive] = useState<keyof typeof files>("a.md");
  const [writes, setWrites] = useState(0);
  return (
    <main>
      <button type="button" onClick={() => setActive("a.md")}>Note</button>
      <button type="button" onClick={() => setActive("blank.md")}>Blank</button>
      <button type="button" onClick={() => setActive("header.md")}>Header</button>
      <button type="button" onClick={() => setActive("reminder.md")}>Reminder</button>
      <button type="button" onClick={() => setActive("tasks.md")}>Tasks</button>
      <MarkdownFile
        fileId={active}
        source={files[active]}
        onSave={(id, text) => {
          setFiles((previous) => ({ ...previous, [id]: text }));
          setWrites((count) => count + 1);
        }}
      />
      <pre data-saved data-writes={writes}>{JSON.stringify(files)}</pre>
    </main>
  );
}
`;
