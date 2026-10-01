import type { DocItem } from "../../types";

export const doc = {
  slug: "dropdown-menu",
  title: "Dropdown Menu",
  description:
    "Accessible contextual dropdown menu combining floating placement with keyboard roving focus navigation.",
  rsc: false,
  npmImport:
    'import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@punctul/core/dropdown-menu";',
  props: [
    {
      component: "DropdownMenu",
      name: "open",
      type: "boolean",
      description: "Controlled open state of the dropdown menu",
    },
    {
      component: "DropdownMenu",
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: "Initial uncontrolled open state",
    },
    {
      component: "DropdownMenu",
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: "Callback fired when dropdown menu toggles",
    },
    {
      component: "DropdownMenu",
      name: "placement",
      type: "Placement",
      defaultValue: "'bottom-start'",
      description: "Floating placement alignment relative to trigger",
    },
    {
      component: "DropdownMenuTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        'Replaces the default <Button variant="outline"> trigger — accepts an element or a function receiving the merged menu trigger props. Custom elements own their styling',
    },
    {
      component: "DropdownMenuTrigger",
      name: "children",
      type: "ReactNode",
      description: "Content forwarded into the rendered trigger element",
    },
    {
      component: "DropdownMenuContent",
      name: "offsetValue",
      type: "number",
      defaultValue: "8",
      description: "Pixel offset distance between trigger button and menu panel",
    },
    {
      component: "DropdownMenuItem",
      name: "onSelect",
      type: "() => void",
      description: "Callback invoked when menu item is clicked or selected with Enter/Space",
    },
    {
      component: "DropdownMenuItem",
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "Disables item interaction and bypasses roving keyboard focus",
    },
    {
      component: "DropdownMenuItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Leading icon or shortcut decorator",
    },
    {
      component: "DropdownMenuItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Trailing accelerator text (e.g. ⌘K) or badge",
    },
    {
      component: "DropdownMenuItem",
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: "Whether selecting the item closes the owning menu; set false to keep it open",
    },
    {
      component: "DropdownMenuSeparator",
      name: "className",
      type: "string",
      description: "CSS class override appended to the rendered <hr> divider",
    },
    {
      component: "DropdownMenuLabel",
      name: "children",
      type: "ReactNode",
      description: "Non-interactive section heading label",
    },
  ],
} satisfies DocItem;
