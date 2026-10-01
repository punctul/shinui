import type { DocItem } from "../../types";

export const doc = {
  slug: "use-scroll",
  title: "useScroll",
  description:
    "Tracks scroll coordinates (x, y), scroll direction, and scrolling status with frame-aligned requestAnimationFrame throttling.",
  rsc: false,
  npmImport: 'import { useScroll } from "@punctul/primitives/sensors";',
  props: [
    {
      name: "targetRef",
      type: "RefObject<HTMLElement | null>",
      defaultValue: "window",
      description: "Target scrollable container ref (defaults to window)",
    },
  ],
  returnType: "ScrollPosition",
  returns: [
    {
      name: "x",
      type: "number",
      description: "Horizontal scroll offset in pixels",
    },
    {
      name: "y",
      type: "number",
      description: "Vertical scroll offset in pixels",
    },
    {
      name: "direction",
      type: "'up' | 'down' | 'left' | 'right' | 'idle'",
      description: "Current scroll travel direction",
    },
    {
      name: "isScrolling",
      type: "boolean",
      description:
        "True while scrolling is in progress; resets to false (direction 'idle') after 150ms of inactivity",
    },
  ],
} satisfies DocItem;
