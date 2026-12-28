import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Editor } from "./editor";
import { MarkdownFile } from "./markdown-file";
import "./styles.css";

const openMarkdown = new URLSearchParams(location.search).has("markdown");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main>{openMarkdown ? <MarkdownFile /> : <Editor />}</main>
  </StrictMode>,
);
