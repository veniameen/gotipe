"use client";

import { Editor } from "@/components/editor";
import { type Document, type GoTipeEditor, createEditor, decodeDocument } from "@gotipe/core";
import { FullPreset } from "@gotipe/core/presets";
import { useEffect, useState } from "react";

const storageKey = "gotipe:nextjs:sample:v1";

// Read once before mounting Editor. A damaged draft must never be replaced by the sample.
async function readDraft() {
  const raw = sessionStorage.getItem(storageKey);
  if (raw === null) return null;
  const draft = decodeDocument(JSON.parse(raw));
  // Decoding checks shape and IDs. Check block types against the same schema as Editor.
  const check = await createEditor({ extensions: [FullPreset], engine: "js" });
  try {
    if (!check.validate(draft)) throw new Error("Unsupported draft");
    return draft;
  } finally {
    check.destroy();
  }
}

export function DraftEditor({ initialContent }: { initialContent: Document | string }) {
  const [draft, setDraft] = useState<Document | null | "failed">();
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let active = true;
    readDraft().then(
      (saved) => {
        if (active) setDraft(saved);
      },
      () => {
        if (active) setDraft("failed");
      },
    );
    return () => {
      active = false;
    };
  }, []);

  function save(editor: GoTipeEditor) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(editor.getJSON()));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  if (draft === undefined) return null;
  if (draft === "failed") {
    return <p role="alert">Could not open the draft. Check tab storage before trying again.</p>;
  }
  return (
    <>
      {saveFailed && <p role="alert">Could not save this edit. Copy your text before reloading.</p>}
      <Editor initialContent={draft ?? initialContent} onChange={save} />
    </>
  );
}
