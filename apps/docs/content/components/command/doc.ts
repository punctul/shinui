import type { DocItem } from "../../types";

export const doc = {
  slug: "command",
  title: "Command (Cmd+K)",
  description:
    "High-speed spotlight command palette with instant fuzzy search, keyboard roving focus, and native HTML5 <dialog> modal synchronization. Search text is indexed recursively from element props.children, so children rendered purely internally by custom components (text not exposed via props) cannot be matched — provide `value` and/or `keywords` on such items.",
  rsc: false,
  npmImport:
    'import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut } from "@punctul/core/command";',
  props: [
    {
      component: "Command",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "List density scale",
    },
    {
      component: "Command",
      name: "filter",
      type: "(text: string, search: string, keywords?: string[]) => boolean",
      description: "Custom scoring filter function for fuzzy item matching",
    },
    {
      component: "Command",
      name: "value",
      type: "string",
      description: "Controlled selected item value",
    },
    {
      component: "Command",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback fired when selected value changes",
    },
    {
      component: "CommandDialog",
      name: "open",
      type: "boolean",
      description: "Controlled modal dialog open state",
    },
    {
      component: "CommandDialog",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial open state",
    },
    {
      component: "CommandDialog",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired when palette opens or closes",
    },
    {
      component: "CommandDialog",
      name: "hotkey",
      type: "string",
      defaultValue: "'mod+k'",
      description: "Global keyboard shortcut triggering palette (e.g. 'mod+k')",
    },
    {
      component: "CommandDialog",
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: "Automatically dismisses modal after an item is selected",
    },
    {
      component: "CommandInput",
      name: "placeholder",
      type: "string",
      defaultValue: "'Type a command or search...'",
      description: "Placeholder text for search input",
    },
    {
      component: "CommandInput",
      name: "onValueChange",
      type: "(search: string) => void",
      description: "Callback fired on search query text change",
    },
    {
      component: "CommandGroup",
      name: "heading",
      type: "ReactNode",
      description: "Section heading title",
    },
    {
      component: "CommandItem",
      name: "value",
      type: "string",
      description:
        "Item identifier used for search matching and selection; falls back to the text extracted from children (element props only — text rendered internally by custom components is invisible to the indexer, so pass `value`/`keywords` there)",
    },
    {
      component: "CommandItem",
      name: "keywords",
      type: "string[]",
      description:
        "Additional hidden search keywords (also the fallback search text for items whose label is rendered internally)",
    },
    {
      component: "CommandItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables item from selection",
    },
    {
      component: "CommandItem",
      name: "onSelect",
      type: "() => void",
      description: "Action callback invoked when item is chosen",
    },
    {
      component: "CommandShortcut",
      name: "children",
      type: "ReactNode",
      description: "Right-aligned keyboard shortcut keycap indicator",
    },
    {
      component: "CommandSeparator",
      name: "…native props",
      type: "ComponentProps<'hr'>",
      description: "Non-interactive divider between command groups/items",
    },
  ],
} satisfies DocItem;
