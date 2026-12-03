import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from "react";
import { NO_OVERFLOW, type OverflowPlan, type ToolUnit, planOverflow, samePlan } from "./overflow";

const px = (value: string, fallback: number) => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : fallback;
};

/** Stable identity of an owned control group in the row or its overflow menu. */
export const UNIT_ATTRIBUTE = "data-gotipe-unit";

/** Expanded menu rows are wider than their toolbar controls. Measure an inert DOM copy of
 * those owned controls in the normal toolbar presentation, without mounting React twice or
 * retaining stale widths after a locale, font or theme change. Host controls never leave the
 * main row and are measured directly; they are not cloned. */
function readWidths(owner: HTMLElement, widths: Map<string, number>) {
  const probe = owner.ownerDocument.createElement("div");
  probe.className = "gotipe-fixed-toolbar-measure";
  probe.inert = true;
  probe.setAttribute("aria-hidden", "true");
  const copies: [string, HTMLElement][] = [];
  for (const element of owner.querySelectorAll<HTMLElement>(`[${UNIT_ATTRIBUTE}]`)) {
    const id = element.getAttribute(UNIT_ATTRIBUTE);
    if (!id) continue;
    if (!element.closest(".gotipe-fixed-toolbar-panel")) {
      widths.set(id, element.getBoundingClientRect().width);
      continue;
    }
    const source = element.querySelector<HTMLElement>("[data-gotipe-unit-measure]") ?? element;
    const copy = source.cloneNode(true) as HTMLElement;
    copy.className = "gotipe-fixed-toolbar-unit";
    copy.setAttribute(UNIT_ATTRIBUTE, id);
    for (const popup of copy.querySelectorAll("[data-gotipe-formatting-popup], .gotipe-tip"))
      popup.remove();
    for (const item of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
      item.removeAttribute("id");
      item.removeAttribute("role");
      item.removeAttribute("aria-describedby");
      item.removeAttribute("aria-controls");
    }
    probe.append(copy);
    copies.push([id, copy]);
  }
  const separator = owner.ownerDocument.createElement("hr");
  separator.className = "gotipe-fixed-toolbar-sep";
  const more = owner.ownerDocument.createElement("button");
  more.className = "gotipe-format-tool gotipe-fixed-toolbar-more";
  probe.append(separator, more);
  owner.append(probe);
  try {
    for (const [id, copy] of copies) widths.set(id, copy.getBoundingClientRect().width);
    const style = getComputedStyle(separator);
    return {
      separator:
        separator.getBoundingClientRect().width +
        px(style.marginLeft, 0) +
        px(style.marginRight, 0),
      more: more.getBoundingClientRect().width,
    };
  } finally {
    probe.remove();
  }
}

/**
 * Plans what leaves the bar for “More” from the bar's own width and its units' widths, before
 * paint, and again whenever the bar or a unit changes size (a longer font name, a narrower
 * container). The gap uses computed style; separator and More sizes are measured elements,
 * so host tokens expressed in rem or calc() resolve before capacity is planned.
 */
export function useOverflowPlan(
  units: readonly ToolUnit[],
  root: RefObject<HTMLElement | null>,
  track: RefObject<HTMLElement | null>,
): OverflowPlan {
  const [plan, setPlan] = useState<OverflowPlan>(NO_OVERFLOW);
  const widths = useRef(new Map<string, number>());
  const latest = useRef(units);
  latest.current = units;
  const measure = useCallback(() => {
    const line = track.current;
    const owner = root.current;
    if (!line || !owner) return;
    const measured = readWidths(owner, widths.current);
    const style = getComputedStyle(line);
    const available = line.clientWidth - px(style.paddingLeft, 0) - px(style.paddingRight, 0);
    const metrics = {
      gap: px(style.columnGap, 2),
      ...measured,
    };
    const next =
      available > 0
        ? planOverflow(latest.current, widths.current, available, metrics)
        : NO_OVERFLOW;
    setPlan((previous) => (samePlan(previous, next) ? previous : next));
  }, [root, track]);
  // Each render may move units between the bar and “More”: measure and observe them again.
  useLayoutEffect(() => {
    measure();
    const owner = root.current;
    const line = track.current;
    if (!owner || !line || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(line);
    for (const element of owner.querySelectorAll<HTMLElement>(`[${UNIT_ATTRIBUTE}]`))
      observer.observe(element);
    for (const element of owner.querySelectorAll<HTMLElement>("[data-gotipe-unit-measure]"))
      observer.observe(element);
    return () => observer.disconnect();
  });
  return plan;
}
