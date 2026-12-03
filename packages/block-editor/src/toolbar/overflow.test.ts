import { describe, expect, it } from "vitest";
import { type ToolUnit, barWidth, hiddenUnits, planOverflow, samePlan } from "./overflow";

const NEVER = Number.POSITIVE_INFINITY;
/** The bar of Atlas frame 34 with the widths the frame draws (px). */
const UNITS: ToolUnit[] = [
  { id: "undo", group: "history", priority: NEVER },
  { id: "redo", group: "history", priority: 7 },
  { id: "blockType", group: "blockType", priority: NEVER },
  { id: "font", group: "font", priority: 2 },
  { id: "marks", group: "marks", priority: NEVER },
  { id: "underline", group: "marks", priority: 7 },
  { id: "moreMarks", group: "marks", priority: 5 },
  { id: "align", group: "blocks", priority: 4 },
  { id: "lists", group: "blocks", priority: 6 },
  { id: "todo", group: "blocks", priority: 4 },
  { id: "insert", group: "end", priority: NEVER, end: true },
  { id: "invisibles", group: "end", priority: 1, end: true },
];
const WIDTHS = new Map(
  Object.entries({
    undo: 28,
    redo: 28,
    blockType: 96,
    font: 196,
    marks: 58,
    underline: 28,
    moreMarks: 118,
    align: 48,
    lists: 58,
    todo: 28,
    insert: 28,
    invisibles: 28,
  }),
);
const METRICS = { gap: 2, separator: 9, more: 28 };
const all = new Set(UNITS.map((unit) => unit.id));

describe("the fixed toolbar's “More”", () => {
  it("measures the bar: tools, a separator between groups, the gaps", () => {
    // 742 of tools, four separators, seventeen items (including the free space)
    expect(barWidth(UNITS, WIDTHS, all, METRICS)).toBe(742 + 4 * 9 + 16 * 2);
  });

  it("keeps the whole bar where it fits (1024)", () => {
    expect(planOverflow(UNITS, WIDTHS, 1000, METRICS)).toMatchObject({
      cramped: false,
    });
    expect(hiddenUnits(UNITS, WIDTHS, 1000, METRICS).size).toBe(0);
  });

  it("sends ¶, then the font and size to “More” first (768)", () => {
    // in the order they leave
    expect([...hiddenUnits(UNITS, WIDTHS, 744, METRICS)]).toEqual(["invisibles", "font"]);
  });

  it("keeps Insert, redo and underline on a 375 px phone", () => {
    const plan = planOverflow(UNITS, WIDTHS, 351, METRICS);
    expect([...plan.hidden].sort()).toEqual(
      ["align", "font", "invisibles", "moreMarks", "todo", "lists"].sort(),
    );
    expect(plan.cramped).toBe(false);
  });

  it("lets redo and underline leave at 320 px without moving Insert", () => {
    const plan = planOverflow(UNITS, WIDTHS, 296, METRICS);
    expect([...plan.hidden].sort()).toEqual(
      ["align", "font", "invisibles", "moreMarks", "todo", "lists", "redo", "underline"].sort(),
    );
    expect(plan.cramped).toBe(false);
  });

  it("lets units of one priority leave together and never the ones that stay", () => {
    const hidden = hiddenUnits(UNITS, WIDTHS, 100, METRICS);
    expect(hidden.has("align")).toBe(hidden.has("todo"));
    expect(["undo", "blockType", "marks", "insert"].some((id) => hidden.has(id))).toBe(false);
    expect(planOverflow(UNITS, WIDTHS, 100, METRICS).cramped).toBe(true);
  });

  it("preserves host controls even when the remaining tools need horizontal scrolling", () => {
    const units = [...UNITS, { id: "host", group: "end", priority: NEVER, end: true }];
    const widths = new Map([...WIDTHS, ["host", 80] as [string, number]]);
    const plan = planOverflow(units, widths, 200, METRICS);
    expect(["undo", "blockType", "marks", "insert", "host"].some((id) => plan.hidden.has(id))).toBe(
      false,
    );
    expect(plan.cramped).toBe(true);
  });

  it("tells equal plans apart from changed ones", () => {
    const a = planOverflow(UNITS, WIDTHS, 351, METRICS);
    expect(samePlan(a, planOverflow(UNITS, WIDTHS, 351, METRICS))).toBe(true);
    expect(samePlan(a, planOverflow(UNITS, WIDTHS, 744, METRICS))).toBe(false);
  });
});
