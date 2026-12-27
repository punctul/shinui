import type { DocItem } from "../../types";

export const doc = {
  slug: "card",
  title: "Card",
  description:
    "Surface container with image media, header and footer action slots, variants (default, elevated, glass, interactive), density scales, and a horizontal media layout.",
  rsc: true,
  npmImport:
    'import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardImage, CardTitle } from "@punctul/core/card";',
  props: [
    {
      component: "Card",
      name: "variant",
      type: "'default' | 'elevated' | 'glass'",
      defaultValue: "'default'",
      description:
        "Border and shadow surface variant; elevated lifts onto --shin-surface-elevated with --shin-elevation-2",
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
      component: "Card",
      name: "orientation",
      type: "'vertical' | 'horizontal'",
      defaultValue: "'vertical'",
      description:
        "Horizontal places the image left of the content; collapses to vertical below 40rem",
    },
    {
      component: "CardImage",
      name: "src",
      type: "string",
      description: "Image URL rendered full-bleed at the top (or left) of the card",
    },
    {
      component: "CardImage",
      name: "alt",
      type: "string",
      description:
        "Accessibility text alternative; when href is set it also names the link, so do not leave it empty",
    },
    {
      component: "CardImage",
      name: "ratio",
      type: "'video' | 'square' | 'auto'",
      defaultValue: "'video'",
      description: "Media frame aspect ratio; auto keeps the image's intrinsic ratio",
    },
    {
      component: "CardImage",
      name: "href",
      type: "string",
      description: "Wraps the image in a link; pair it with a title link to the same destination",
    },
    {
      component: "CardHeader",
      name: "children",
      type: "ReactNode",
      description: "Container slot for the title, description, and optional CardAction",
    },
    {
      component: "CardAction",
      name: "children",
      type: "ReactNode",
      description: "Top-right header slot for a badge, icon button, or menu trigger",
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
      name: "align",
      type: "'start' | 'end' | 'between'",
      defaultValue: "'start'",
      description: "Footer action placement: start, end, or spread between both edges",
    },
    {
      component: "CardFooter",
      name: "children",
      type: "ReactNode",
      description: "Bottom action slot for buttons and meta links",
    },
  ],
} satisfies DocItem;
