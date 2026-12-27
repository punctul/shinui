import type { DocItem } from "../../types";

export const doc = {
  slug: "popover",
  title: "Popover",
  description:
    "Anchored floating popover primitive combining browser Top Layer with @floating-ui/dom positioning and click-outside light dismiss.",
  rsc: false,
  npmImport: 'import { Popover, PopoverTrigger, PopoverContent } from "@punctul/core/popover";',
  props: [
    {
      component: "Popover",
      name: "open",
      type: "boolean",
      description: "Controlled floating popover visibility state",
    },
    {
      component: "Popover",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled popover visibility",
    },
    {
      component: "Popover",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Event handler fired when open status changes",
    },
    {
      component: "Popover",
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom'",
      description: "Floating position relative to trigger (top, bottom, left, right, -start, -end)",
    },
    {
      component: "Popover",
      name: "strategy",
      type: "'absolute' | 'fixed'",
      defaultValue: "'absolute'",
      description: "CSS positioning strategy (@floating-ui/dom)",
    },
    {
      component: "Popover",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      description: "Density scope applied to portaled popover content and descendants",
    },
    {
      component: "PopoverTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        'Replaces the default <Button variant="outline"> trigger — pass an element (render={<Button />}) or a function receiving the merged trigger props; element form works from Server Components. Custom elements own their styling',
    },
    {
      component: "PopoverTrigger",
      name: "children",
      type: "ReactNode",
      description: "Content forwarded into the rendered trigger element",
    },
    {
      component: "PopoverContent",
      name: "offsetValue",
      type: "number",
      defaultValue: "8",
      description: "Pixel gap between trigger element and popover container",
    },
    {
      component: "PopoverContent",
      name: "forceMount",
      type: "boolean",
      defaultValue: "false",
      description: "Forces DOM mounting for animation exit orchestrations",
    },
    {
      component: "PopoverContent",
      name: "autoFocus",
      type: "boolean",
      description: "Moves focus into the popover on open (defaults to true when role is `dialog`)",
    },
    {
      component: "PopoverContent",
      name: "initialFocus",
      type: "RefObject<HTMLElement | null>",
      description: "Element focused instead of the first focusable descendant",
    },
  ],
} satisfies DocItem;
