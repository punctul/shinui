import type { DocItem } from "../../types";

export const doc = {
  slug: "visually-hidden",
  title: "VisuallyHidden",
  description:
    "Server-rendered sr-only text for live regions, icon labels, and auxiliary content that should stay in the accessibility tree only.",
  rsc: true,
  npmImport: 'import { VisuallyHidden } from "@punctul/core/visually-hidden";',
  props: [
    {
      component: "VisuallyHidden",
      name: "as",
      type: "ElementType",
      defaultValue: "'span'",
      description: "Polymorphic element to render",
    },
    {
      component: "VisuallyHidden",
      name: "live",
      type: "'polite' | 'assertive'",
      description: "Turns the element into a live region with the given politeness",
    },
    {
      component: "VisuallyHidden",
      name: "atomic",
      type: "boolean",
      defaultValue: "false",
      description: "Announces the whole region instead of only the changed text",
    },
  ],
} satisfies DocItem;
