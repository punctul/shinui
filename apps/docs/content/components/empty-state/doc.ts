import type { DocItem } from "../../types";

export const doc = {
  slug: "empty-state",
  title: "EmptyState",
  description:
    "Clean, professional zero-state placeholder for empty lists, search queries, and zero-record data tables.",
  rsc: true,
  npmImport: 'import { EmptyState } from "@punctul/core/empty-state";',
  props: [
    {
      component: "EmptyState",
      name: "variant",
      type: "'default' | 'dashed' | 'minimal'",
      defaultValue: "'default'",
      description: "Border and container presentation variant",
    },
    {
      component: "EmptyStateIcon",
      name: "children",
      type: "ReactNode",
      description: "Large illustrated or SVG icon slot",
    },
    {
      component: "EmptyStateTitle",
      name: "children",
      type: "ReactNode",
      description: "Primary empty state headline",
    },
    {
      component: "EmptyStateTitle",
      name: "as",
      type: "'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      defaultValue: "'h3'",
      description: "Heading level so the title fits the surrounding document outline",
    },
    {
      component: "EmptyStateDescription",
      name: "children",
      type: "ReactNode",
      description: "Helpful explanatory text guiding user on next action",
    },
    {
      component: "EmptyStateActions",
      name: "children",
      type: "ReactNode",
      description: "CTA button or action slot",
    },
    {
      component: "EmptyStateRoot",
      name: "…native props",
      type: "ComponentProps<'div'>",
      description: "Underlying root element, also exposed as EmptyState.Root",
    },
  ],
} satisfies DocItem;
