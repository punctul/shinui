import type { DocItem } from "../../types";

export const doc = {
  slug: "card",
  title: "Card",
  description:
    "Pure Server Component surface container with multiple visual variants (default, elevated, glass, interactive) and density scales.",
  rsc: true,
  npmImport:
    'import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@punctul/core/card";',
  props: [
    {
      component: "Card",
      name: "variant",
      type: "'default' | 'elevated' | 'glass' | 'interactive'",
      defaultValue: "'default'",
      description: "Border, shadow, and hover interaction variant",
    },
    {
      component: "Card",
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description: "Enable interactive hover/press feedback orthogonally on any card variant",
    },
    {
      component: "Card",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Internal padding scale",
    },
    {
      component: "Card",
      name: "as",
      type: "ElementType",
      defaultValue: "'div'",
      description: "HTML element to render as (e.g. 'article', 'section', 'a')",
    },
    {
      component: "CardHeader",
      name: "children",
      type: "ReactNode",
      description: "Container slot for title and subtitle",
    },
    {
      component: "CardTitle",
      name: "children",
      type: "ReactNode",
      description: "Primary card heading",
    },
    {
      component: "CardTitle",
      name: "as",
      type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      defaultValue: "'h3'",
      description: "Heading element rendered by the card title",
    },
    {
      component: "CardDescription",
      name: "children",
      type: "ReactNode",
      description: "Secondary muted subtitle text",
    },
    {
      component: "CardContent",
      name: "children",
      type: "ReactNode",
      description: "Main body area of card",
    },
    {
      component: "CardFooter",
      name: "children",
      type: "ReactNode",
      description: "Bottom action slot for buttons and meta links",
    },
  ],
} satisfies DocItem;
