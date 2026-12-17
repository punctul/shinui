import type { DocItem } from "../../types";

export const doc = {
  slug: "hover-card",
  title: "HoverCard",
  description:
    "Anchored floating preview for read-only rich hover content, with hover/focus delays and a hoverable card (WCAG 1.4.13). Positioned via @floating-ui/dom; use Popover when the content needs interactive controls.",
  rsc: false,
  npmImport:
    'import { HoverCard, HoverCardTrigger, HoverCardContent } from "@punctul/core/hover-card";',
  props: [
    {
      component: "HoverCard",
      name: "delayDuration",
      type: "number",
      defaultValue: "300",
      description: "Delay before opening on hover, in ms (focus opens instantly)",
    },
    {
      component: "HoverCard",
      name: "placement",
      type: "Placement ('top' | 'top-start' | 'top-end' | 'bottom' | 'left' | 'right' | ...)",
      defaultValue: "'bottom'",
      description: "Preferred @floating-ui/dom placement with viewport collision fallbacks",
    },
    {
      component: "HoverCard",
      name: "defaultOpen / open / onOpenChange",
      type: "boolean / boolean / (open) => void",
      description: "Controlled and uncontrolled open state",
    },
    {
      component: "HoverCard",
      name: "contentId",
      type: "string",
      description: "Stable id for the floating content (used by aria-describedby)",
    },
    {
      component: "HoverCard",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description:
        "Floating positioning strategy; use `fixed` inside transformed or overflow-clipped containers",
    },
    {
      component: "HoverCardTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default trigger (typically an anchor or <Link>) — custom elements own their styling; ref, ARIA, handlers and your className are merged",
    },
    {
      component: "HoverCardContent",
      name: "sideOffset",
      type: "number",
      defaultValue: "8",
      description: "Distance between trigger and card, in px",
    },
    {
      component: "HoverCardContent",
      name: "showArrow",
      type: "boolean",
      defaultValue: "false",
      description: "Render a directional pointer arrow anchored to the trigger",
    },
  ],
} satisfies DocItem;
