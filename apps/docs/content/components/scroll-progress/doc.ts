import type { DocItem } from "../../types";

export const doc = {
  slug: "scroll-progress",
  title: "ScrollProgress",
  description:
    "Reading-progress bar driven by the useScroll sensor. The fill animates on the compositor via a scaleX transform — no layout work per frame.",
  rsc: false,
  npmImport: 'import { ScrollProgress } from "@punctul/core/scroll-progress";',
  props: [
    {
      component: "ScrollProgress",
      name: "height",
      type: "number",
      defaultValue: "2",
      description: "Bar thickness in pixels",
    },
    {
      component: "ScrollProgress",
      name: "targetRef",
      type: "RefObject<HTMLElement | null>",
      description: "Scroll container to track; defaults to the document",
    },
    {
      component: "ScrollProgress",
      name: "position",
      type: "'fixed' | 'absolute'",
      defaultValue: "'fixed'",
      description: "Pin to the viewport, or position inside a preview container",
    },
    {
      component: "ScrollProgress",
      name: "label",
      type: "string",
      defaultValue: "'Reading progress'",
      description: "Accessible name for the progressbar",
    },
    {
      component: "ScrollProgress",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description: "Intent Channel color token or custom CSS color for the indicator bar",
    },
    {
      component: "ScrollProgress",
      name: "mode",
      type: "'js' | 'css'",
      defaultValue: "'js'",
      description:
        "js updates aria-valuenow and supports custom containers; css uses animation-timeline: scroll(root) as a decorative zero-JS bar",
    },
  ],
} satisfies DocItem;
