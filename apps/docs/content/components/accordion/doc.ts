import type { DocItem } from "../../types";

export const doc = {
  slug: "accordion",
  title: "Accordion",
  description:
    "Pure HTML5 <details name='...'> accordion with CSS Grid 0fr -> 1fr smooth height animation and 0 KB JavaScript client footprint.",
  rsc: true,
  npmImport:
    'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@punctul/core/accordion";',
  props: [
    {
      component: "Accordion",
      name: "name",
      type: "string",
      defaultValue: "'shin-accordion'",
      description: "Native HTML details group name enabling single-item exclusivity",
    },
    {
      component: "Accordion",
      name: "type",
      type: "'single' | 'multiple'",
      defaultValue: "'single'",
      description: "Whether only one panel or multiple panels can expand simultaneously",
    },
    {
      component: "Accordion",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and typography density scale",
    },
    {
      component: "AccordionItem",
      name: "name",
      type: "string",
      description: "Override details group name for this individual accordion item",
    },
    {
      component: "AccordionItem",
      name: "open",
      type: "boolean",
      defaultValue: "false",
      description: "Initial expanded state using native HTML details attribute",
    },
    {
      component: "AccordionItem",
      name: "value",
      type: "string",
      description: "Optional item identifier forwarded to the underlying <details> element",
    },
    {
      component: "AccordionTrigger",
      name: "hideChevron",
      type: "boolean",
      defaultValue: "false",
      description: "Hides the automatic rotating chevron indicator icon",
    },
    {
      component: "AccordionContent",
      name: "children",
      type: "ReactNode",
      description: "Collapsible panel content smoothly animated via CSS Grid 0fr -> 1fr",
    },
  ],
} satisfies DocItem;
