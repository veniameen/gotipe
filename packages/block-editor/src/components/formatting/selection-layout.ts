import { type RefObject, useLayoutEffect, useState } from "react";

export const PRIMARY_MARKS = ["bold", "italic", "underline"] as const;
export type SelectionTool = (typeof PRIMARY_MARKS)[number] | "link";
const TOOLS: readonly SelectionTool[] = [...PRIMARY_MARKS, "link"];
const REMOVAL: readonly SelectionTool[] = ["link", "italic", "underline", "bold"];

/** Measures the stable row, not its floating left coordinate or an expanded menu. */
export function useSelectionLayout(root: RefObject<HTMLDivElement | null>, improve: boolean) {
  const [hidden, setHidden] = useState<ReadonlySet<SelectionTool>>(new Set());
  useLayoutEffect(() => {
    const row = root.current;
    if (!row) return;
    const measure = () => {
      const style = getComputedStyle(row);
      const gap = Number.parseFloat(style.columnGap) || 0;
      const space = row.querySelector<HTMLElement>(".gotipe-selection-space");
      const spacer = space ? Number.parseFloat(getComputedStyle(space).minWidth) || 0 : 0;
      const tool = row.querySelector<HTMLElement>('button[aria-haspopup="menu"]')?.offsetWidth ?? 0;
      const type = row.querySelector<HTMLElement>(".gotipe-block-type-trigger")?.offsetWidth ?? 0;
      const separator = row.querySelector<HTMLElement>(".gotipe-bubble-menu-separator");
      const separatorStyle = separator ? getComputedStyle(separator) : null;
      const divider = separator
        ? separator.offsetWidth +
          (Number.parseFloat(separatorStyle?.marginLeft ?? "0") || 0) +
          (Number.parseFloat(separatorStyle?.marginRight ?? "0") || 0)
        : 0;
      if (!row.clientWidth || !tool || !type) return;
      const next = new Set<SelectionTool>();
      // An open Link field owns an unfinished URL and focus. Keep that instance in
      // its current surface while resizing; other controls can still leave the row.
      const link = row.querySelector<HTMLButtonElement>('button[data-mark="link"]');
      const openLink = link?.getAttribute("aria-expanded") === "true";
      if (openLink && link?.closest(".gotipe-block-more-menu")) next.add("link");
      const needed = () => {
        const count = TOOLS.length - next.size;
        // Type, separator, marks/link, spacer and More; AI is one square tool.
        const items = count + 4 + Number(improve);
        return type + divider + spacer + tool * (count + 1 + Number(improve)) + gap * (items - 1);
      };
      for (const id of REMOVAL) {
        if (needed() <= row.clientWidth) break;
        if (id === "link" && openLink) continue;
        next.add(id);
      }
      setHidden((previous) =>
        previous.size === next.size && [...previous].every((id) => next.has(id)) ? previous : next,
      );
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(row);
    for (const element of row.querySelectorAll(
      '.gotipe-block-type-trigger, .gotipe-selection-space, button[aria-haspopup="menu"]',
    ))
      observer?.observe(element);
    const menus = new MutationObserver(measure);
    menus.observe(row, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    window.addEventListener("resize", measure);
    return () => {
      observer?.disconnect();
      menus.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [root, improve]);
  return hidden;
}
