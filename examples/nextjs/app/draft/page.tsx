import { DraftEditor } from "./draft-editor";

export default function DraftPage() {
  return (
    <main>
      <DraftEditor initialContent="<p>Draft A</p>" />
    </main>
  );
}
