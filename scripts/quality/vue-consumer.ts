// Compiled against packed declarations with the workspace Vue and its oldest supported peer.
import type { GoTipeEditor } from "@gotipe/core";
import {
  EditorContent,
  type VueBlockViews,
  type VueEditorSource,
  type VueMath,
  type VuePlaceholder,
} from "@gotipe/vue";
import { h, shallowRef } from "vue";

type Props = InstanceType<typeof EditorContent>["$props"];
type Expected = {
  editor?: VueEditorSource;
  blockViews?: VueBlockViews;
  ariaLabel?: string;
  hostLayers?: string[];
  placeholder?: VuePlaceholder;
  math?: VueMath;
};

// Keep all six options optional and reject widened types, including an untyped component.
type Matches<T, U> = 0 extends 1 & T ? false : [T, U] extends [U, T] ? true : false;
type Check<T extends Record<keyof Expected, true>> = T;
export type CheckedProps = Check<{
  [K in keyof Required<Expected>]: Matches<Props[K], Expected[K]>;
}>;
export const defaults: Props = {};
export function render(editor: GoTipeEditor) {
  return [
    h(EditorContent, { editor }),
    h(EditorContent, { editor: shallowRef<GoTipeEditor | null>(null), ariaLabel: "Note" }),
  ];
}
