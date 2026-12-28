import { PageEditor, type PageEditorHandle } from "@gotipe/block-editor";
import { useEffect, useRef, useState } from "react";

const sample = `# Release plan

Ship Friday.

- [ ] Review the release notes

Open a local .md file with Ctrl+O (⌘O on Mac). Save a copy with Ctrl+S (⌘S).
`;

// Preserve an optional UTF-8 byte order mark outside the editable document.
async function readFile(file: File) {
  if (!/\.md$/i.test(file.name) || file.size > 1024 * 1024) {
    throw new Error("Choose a .md file up to 1 MiB.");
  }
  const bytes = await file.arrayBuffer();
  const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  if (text.includes("\0")) throw new Error("This file contains a NUL character.");
  const bom = text.startsWith("\uFEFF") ? "\uFEFF" : "";
  return { bom, markdown: text.slice(bom.length) };
}

function download(text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "note-copy.md";
  try {
    link.click();
  } finally {
    // Let the browser start reading before releasing this URL.
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

// Opening a note should not contact servers named in the document.
const host = { resolveAsset: () => null };

export function MarkdownFile() {
  const [file, setFile] = useState({ id: 0, bom: "", markdown: sample });
  const page = useRef<PageEditorHandle>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const picker = input.current;
    if (!picker) return;
    let request = 0;
    const open = () => {
      const current = ++request;
      // Browsers otherwise suppress change on a second selection of the same path.
      picker.value = "";
      picker.onchange = async () => {
        const selected = picker.files?.[0];
        if (!selected || current !== request) return;
        let next: Awaited<ReturnType<typeof readFile>>;
        try {
          next = await readFile(selected);
        } catch (error) {
          if (current !== request) return;
          window.alert(
            error instanceof TypeError
              ? "Choose a UTF-8 Markdown file."
              : error instanceof Error
                ? error.message
                : "Could not read the file.",
          );
          return;
        }
        if (current !== request || !page.current?.editor) return;
        // The user may have kept typing during the read.
        const draft = page.current.flush();
        if (
          draft !== file.markdown &&
          draft !== next.markdown &&
          !window.confirm("Replace your edits? Cancel to save a copy first.")
        )
          return;
        setFile({ id: file.id + 1, ...next });
      };
      picker.click();
    };

    function shortcut(event: KeyboardEvent) {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        event.defaultPrevented
      )
        return;
      const key = event.key.toLowerCase();
      const opening = key === "o" || event.code === "KeyO";
      if (!opening && key !== "s" && event.code !== "KeyS") return;
      event.preventDefault();
      if (event.repeat || event.isComposing || !page.current?.editor) return;
      if (opening) open();
      else download(file.bom + page.current.flush());
    }
    function warn(event: BeforeUnloadEvent) {
      // A download can be cancelled. Only reopening a copy confirms its contents.
      if (page.current?.editor && page.current.getMarkdown() !== file.markdown)
        event.preventDefault();
    }
    window.addEventListener("keydown", shortcut);
    window.addEventListener("beforeunload", warn);
    return () => {
      request++;
      picker.onchange = null;
      picker.value = "";
      window.removeEventListener("keydown", shortcut);
      window.removeEventListener("beforeunload", warn);
    };
  }, [file]);

  // A fresh history even if two files have the same name.
  return (
    <>
      <input hidden ref={input} type="file" accept=".md" />
      <PageEditor key={file.id} ref={page} markdown={file.markdown} host={host} locale="en" />
    </>
  );
}
