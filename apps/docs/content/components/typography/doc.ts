import type { DocItem } from "../../types";

export const doc = {
  slug: "typography",
  title: "Typography",
  description:
    "Zero-bundle React Server Component typography suite supporting native CSS text-wrap: balance, fluid scales, line-clamping, and rich prose containers.",
  rsc: true,
  npmImport:
    'import { Heading, Text, Blockquote, InlineCode, Prose, Typography } from "@punctul/core/typography";',
  props: [
    {
      component: "Heading",
      name: "level",
      type: "1 | 2 | 3 | 4 | 5 | 6",
      defaultValue: "1",
      description: "Semantic heading level (renders <h1> to <h6>)",
    },
    {
      component: "Heading",
      name: "size",
      type: "'display' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      description: "Visual font size overriding standard level scale",
    },
    {
      component: "Heading",
      name: "balance",
      type: "boolean",
      defaultValue: "true",
      description: "Applies CSS text-wrap: balance to prevent orphan words",
    },
    {
      component: "Heading",
      name: "gradient",
      type: "boolean",
      defaultValue: "false",
      description: "Applies sleek background-clip gradient text styling",
    },
    {
      component: "Heading",
      name: "anchor",
      type: "boolean",
      defaultValue: "false",
      description:
        "Renders a hover/focus-revealed in-page anchor link before the content. Requires `id`; navigates natively via the URL hash (no clipboard island)",
    },
    {
      component: "Heading",
      name: "color",
      type: "ShinColorProp",
      description:
        "Typographic text color token (primary, secondary, accent, success, warning, danger, muted, subtle)",
    },
    {
      component: "Text",
      name: "as",
      type: "'p' | 'span' | 'div' | 'label' | 'small'",
      defaultValue: "'p'",
      description: "Semantic HTML element to render",
    },
    {
      component: "Text",
      name: "variant",
      type: "'body' | 'lead' | 'muted' | 'caption' | 'small' | 'semibold'",
      defaultValue: "'body'",
      description:
        "Text styling preset shorthand (size + line-height + weight + tone); explicit axes override it",
    },
    {
      component: "Text",
      name: "size",
      type: "'sm' | 'base' | 'md' | 'lg' | '2xl'",
      description: "Font size and paired line-height axis; overrides the variant preset",
    },
    {
      component: "Text",
      name: "tone",
      type: "'default' | 'muted' | 'subtle'",
      description: "Text color tone axis; overrides the variant preset (color still wins)",
    },
    {
      component: "Text",
      name: "weight",
      type: "'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold'",
      description: "Font weight axis; overrides the variant preset",
    },
    {
      component: "Text",
      name: "color",
      type: "ShinColorProp",
      description:
        "Typographic text color token (primary, secondary, accent, success, warning, danger, muted, subtle)",
    },
    {
      component: "Text",
      name: "truncate",
      type: "boolean",
      defaultValue: "false",
      description: "Truncates text with ellipsis on a single line",
    },
    {
      component: "Text",
      name: "clamp",
      type: "1 | 2 | 3 | 4 | 5 | 6",
      description: "Limits text display to specific number of lines via -webkit-line-clamp",
    },
    {
      component: "Text",
      name: "pretty",
      type: "boolean",
      defaultValue: "false",
      description: "Applies CSS text-wrap: pretty for balanced body typography",
    },
    {
      component: "Blockquote",
      name: "author",
      type: "string",
      description: "Attribution name of the quote author",
    },
    {
      component: "Blockquote",
      name: "cite",
      type: "string",
      description: "Source URL or citation publication",
    },
    {
      component: "Prose",
      name: "size",
      type: "'sm' | 'default' | 'lg'",
      defaultValue: "'default'",
      description: "Typographic scale for markdown body documents",
    },
    {
      component: "InlineCode",
      name: "children",
      type: "ReactNode",
      description: "Inline code text content rendered in a styled <code> element",
    },
    {
      component: "InlineCode",
      name: "color",
      type: "ShinColorProp",
      description:
        "Intent color channel token (accent, success, warning, danger, muted, ...) or any custom CSS color",
    },
  ],
} satisfies DocItem;
