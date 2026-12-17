import type { DocItem } from "../../types";

export const doc = {
  slug: "tooltip",
  title: "Tooltip",
  description:
    "Lightweight floating tooltip with smart screen-collision detection, configurable delay, and ARIA tooltip role.",
  rsc: false,
  npmImport: 'import { Tooltip, TooltipTrigger, TooltipContent } from "@punctul/core/tooltip";',
  props: [
    {
      component: "Tooltip",
      name: "placement",
      type: "Placement",
      defaultValue: "'top'",
      description: "Preferred floating position relative to child trigger",
    },
    {
      component: "Tooltip",
      name: "delayDuration",
      type: "number",
      defaultValue: "200",
      description: "Hover delay in milliseconds before tooltip appears",
    },
    {
      component: "Tooltip",
      name: "open",
      type: "boolean",
      description: "Controlled tooltip visibility state",
    },
    {
      component: "Tooltip",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Event handler fired when tooltip toggles",
    },
    {
      component: "Tooltip",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled open state",
    },
    {
      component: "Tooltip",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "Floating UI positioning strategy for the tooltip panel",
    },
    {
      component: "TooltipTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default hover/focus trigger element — element form works from Server Components, function form requires a Client Component. Custom elements own their styling; ref, ARIA, handlers and your className are merged",
    },
    {
      component: "TooltipTrigger",
      name: "children",
      type: "ReactNode",
      description: "Content forwarded into the rendered trigger element",
    },
    {
      component: "TooltipContent",
      name: "children",
      type: "ReactNode",
      description: "Tooltip message content rendered inside role='tooltip'",
    },
    {
      component: "TooltipContent",
      name: "sideOffset",
      type: "number",
      defaultValue: "6",
      description: "Pixel offset distance from the trigger",
    },
    {
      component: "TooltipContent",
      name: "showArrow",
      type: "boolean",
      defaultValue: "false",
      description: "Renders a decorative arrow element",
    },
  ],
} satisfies DocItem;
