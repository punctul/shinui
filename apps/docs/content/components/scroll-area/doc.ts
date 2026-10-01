import type { DocItem } from "../../types";

export const doc = {
  slug: "scroll-area",
  title: "ScrollArea",
  description:
    "Zero-JS scrollable viewport with token-themed native scrollbars, contained overscroll, a stable gutter and keyboard access (WCAG 2.1.1).",
  rsc: true,
  npmImport: 'import { ScrollArea } from "@punctul/core/scroll-area";',
  props: [
    {
      component: "ScrollArea",
      name: "orientation",
      type: '"vertical" | "horizontal" | "both"',
      defaultValue: '"vertical"',
      description: "Scroll axes exposed by the viewport",
    },
    {
      component: "ScrollArea",
      name: "viewportRef",
      type: "RefObject<HTMLDivElement | null>",
      description: "External ref to the scrollable element",
    },
  ],
} satisfies DocItem;
