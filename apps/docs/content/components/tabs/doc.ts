import type { DocItem } from "../../types";

export const doc = {
  slug: "tabs",
  title: "Tabs",
  description:
    "Accessible navigation tabs with horizontal/vertical roving keyboard focus, automatic panel switching, and smooth active indicator.",
  rsc: false,
  npmImport: 'import { Tabs, TabsList, TabsTrigger, TabsContent } from "@punctul/core/tabs";',
  props: [
    {
      component: "Tabs",
      name: "value",
      type: "string",
      description: "Controlled active tab key",
    },
    {
      component: "Tabs",
      name: "defaultValue",
      type: "string",
      description:
        "Initial active tab key in uncontrolled mode; when omitted, the first TabsTrigger is selected automatically",
    },
    {
      component: "Tabs",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback fired when active tab changes",
    },
    {
      component: "Tabs",
      name: "variant",
      type: "'soft' | 'line' | 'outline'",
      defaultValue: "'soft'",
      description:
        "Visual indicator and track style (soft filled track, underline, or outline track)",
    },
    {
      component: "Tabs",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Tab button size and padding scale",
    },
    {
      component: "Tabs",
      name: "orientation",
      type: "'horizontal' | 'vertical'",
      defaultValue: "'horizontal'",
      description: "Tabs layout axis and roving arrow key navigation",
    },
    {
      component: "Tabs",
      name: "activationMode",
      type: "'automatic' | 'manual'",
      defaultValue: "'automatic'",
      description:
        "Whether focusing a tab via arrow keys activates its panel immediately ('automatic') or requires pressing Enter/Space ('manual')",
    },
    {
      component: "Tabs",
      name: "color",
      type: "ShinColorProp",
      defaultValue: "'primary'",
      description:
        "Semantic intent token (primary, accent, success, etc.) or custom CSS color for active tab indicator (0 KB inline styles for tokens)",
    },
    {
      component: "TabsList",
      name: "children",
      type: "ReactNode",
      description: "Container for TabsTrigger buttons (role='tablist')",
    },
    {
      component: "TabsTrigger",
      name: "value",
      type: "string",
      required: true,
      description: "Unique value key identifying this tab",
    },
    {
      component: "TabsTrigger",
      name: "color",
      type: "ShinColorProp",
      description: "Optional custom color override for this specific tab trigger",
    },
    {
      component: "TabsTrigger",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables tab selection",
    },
    {
      component: "TabsTrigger",
      name: "leftSlot",
      type: "ReactNode",
      description: "Leading slot before the tab label",
    },
    {
      component: "TabsTrigger",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing slot after the tab label",
    },
    {
      component: "TabsContent",
      name: "value",
      type: "string",
      required: true,
      description: "Matching value key determining panel visibility",
    },
    {
      component: "TabsContent",
      name: "forceMount",
      type: "boolean",
      defaultValue: "false",
      description: "Keeps the panel mounted while inactive (hidden instead of unmounted)",
    },
  ],
} satisfies DocItem;
