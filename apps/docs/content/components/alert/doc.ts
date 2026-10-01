import type { DocItem } from "../../types";

export const doc = {
  slug: "alert",
  title: "Alert",
  description: "Accessible callout notification banner with intent variants and icon alignment.",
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
      defaultValue: "'accent'",
      description:
        "Semantic intent token (success, warning, danger, primary, secondary, accent) or custom CSS color (0 KB inline styles for tokens, WCAG AA contrast in dark mode)",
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
      name: "leftSlot",
      type: "ReactNode",
      description:
        "Leading slot rendered before the alert content (used instead of a dedicated icon prop)",
    },
    {
      component: "Alert",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing slot rendered after the alert content",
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
      type: "'h2' | 'h3' | 'h4' | 'h5' | 'h6'",
      defaultValue: "'h5'",
      description: "Heading level so the title fits the surrounding document outline",
    },
    {
      component: "AlertDescription",
      name: "children",
      type: "ReactNode",
      description: "Detailed explanatory text for the alert",
    },
  ],
} satisfies DocItem;
