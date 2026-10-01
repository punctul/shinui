import type { DocItem } from "../../types";

export const doc = {
  slug: "status-indicator",
  title: "StatusIndicator",
  description:
    "Live connection and server operational health indicator dot with animated radar pulse halo.",
  rsc: true,
  npmImport: 'import { StatusIndicator } from "@punctul/core/status-indicator";',
  props: [
    {
      component: "StatusIndicator",
      name: "status",
      type: "'online' | 'offline' | 'busy' | 'away' | 'syncing' | 'danger' | 'warning'",
      defaultValue: "'online'",
      description: "Status state determining the color indicator",
    },
    {
      component: "StatusIndicator",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color override (takes precedence over status, 0 KB inline styles for tokens)",
    },
    {
      component: "StatusIndicator",
      name: "size",
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: "Dot diameter dimension scale",
    },
    {
      component: "StatusIndicator",
      name: "ping",
      type: "boolean",
      defaultValue: "false",
      description: "Animates an expanding radar ripple effect around dot",
    },
    {
      component: "StatusIndicator",
      name: "label",
      type: "string",
      description: "Optional accompanying status text label",
    },
    {
      component: "StatusIndicator",
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "Expose the indicator as a polite live region when status changes at runtime. Static dots render as role=img instead of announcing on page load.",
    },
  ],
} satisfies DocItem;
