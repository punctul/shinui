import type { DocItem } from "../../types";

export const doc = {
  slug: "resizable",
  title: "SplitPanes",
  description:
    "Two-pane resizable split with a draggable, keyboard-accessible separator (WAI-ARIA separator pattern). Pointer drags move the selected pane directly on the compositor.",
  rsc: false,
  npmImport: 'import { SplitPanes } from "@punctul/core/resizable";',
  props: [
    {
      component: "SplitPanes",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: "Direction of the split (panes side by side or stacked)",
    },
    {
      component: "SplitPanes",
      name: "resizePane",
      type: "'first' | 'second'",
      defaultValue: "'first'",
      description: "Which pane the separator resizes",
    },
    {
      component: "SplitPanes",
      name: "stackBelow",
      type: "'sm' | 'md' | 'lg'",
      description: "Stack panes vertically below this breakpoint via pure CSS without remounting",
    },
    {
      component: "SplitPanes",
      name: "defaultSize",
      type: "number",
      defaultValue: "340",
      description: "Initial resized-pane size in px",
    },
    {
      component: "SplitPanes",
      name: "size / onSizeChange",
      type: "number / (size: number) => void",
      description: "Controlled size and live change callback",
    },
    {
      component: "SplitPanes",
      name: "minSize",
      type: "number",
      defaultValue: "120",
      description: "Lower clamp for the resized pane in px",
    },
    {
      component: "SplitPanes",
      name: "maxSize",
      type: "number",
      description: "Upper clamp; defaults to the container minus handle and minSize",
    },
    {
      component: "SplitPanes",
      name: "onResize / onResizeStart",
      type: "(size: number) => void / () => void",
      description: "Committed size on drag end/keyboard move, and drag start",
    },
    {
      component: "SplitPanes",
      name: "handleLabel",
      type: "string",
      defaultValue: "'Resize panes'",
      description: "Accessible name for the draggable separator",
    },
    {
      component: "SplitPanes",
      name: "first / second",
      type: "ReactNode",
      required: true,
      description: "Pane contents; the resizePane pane is the sized one",
    },
  ],
} satisfies DocItem;
