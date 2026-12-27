import type { DocItem } from "../../types";

export const doc = {
  slug: "alert",
  title: "Alert",
  description:
    "Accessible callout banner with intent variants, title, description, and optional icon slots.",
  rsc: true,
  npmImport: 'import { Alert, AlertTitle, AlertDescription } from "@punctul/core/alert";',
  props: [
    {
      component: "Alert",
      name: "variant",
      type: "'soft' | 'solid' | 'outline'",
      defaultValue: "'soft'",
      description: "Visual container style (soft tint pastel, solid vibrant, or clean outline)",
    },
    {
      component: "Alert",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'info'",
      description:
        "Semantic intent token (info, success, warning, danger, primary, secondary, accent) or a custom CSS color.",
    },
    {
      component: "Alert",
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "Announce the alert as a live region. Enable for alerts inserted after page load; leave off for static callouts so they do not announce on mount.",
    },
    {
      component: "Alert",
      name: "animate",
      type: "boolean",
      defaultValue: "false",
      description: "Play opt-in slide-in entrance animation (useful for runtime alerts)",
    },
    {
      component: "Alert",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Padding and typography density scale",
    },
    {
      component: "Alert",
      name: "startSlot",
      type: "ReactNode",
      description:
        "Logical inline-start slot rendered before the alert content; preferred over the deprecated `leftSlot` alias (used instead of a dedicated icon prop)",
    },
    {
      component: "Alert",
      name: "endSlot",
      type: "ReactNode",
      description:
        "Logical inline-end slot rendered after the alert content; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "Alert",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "Alert",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
    },
    {
      component: "AlertTitle",
      name: "children",
      type: "ReactNode",
      description: "Primary alert summary title",
    },
    {
      component: "AlertTitle",
      name: "as",
      type: "'div' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      defaultValue: "'div'",
      description:
        "Element tag for the alert title; defaults to div so callouts do not break document heading order",
    },
    {
      component: "AlertDescription",
      name: "children",
      type: "ReactNode",
      description: "Detailed explanatory text for the alert",
    },
  ],
} satisfies DocItem;
