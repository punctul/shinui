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
      component: "DropdownMenu",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      description: "Density scope for portaled menu items and labels",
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
      name: "startSlot",
      type: "ReactNode",
      description:
        "Logical inline-start icon or shortcut decorator; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "DropdownMenuItem",
      name: "endSlot",
      type: "ReactNode",
      description:
        "Logical inline-end accelerator text (e.g. ⌘K) or badge; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "DropdownMenuItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "DropdownMenuItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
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
      name: "…native props",
      type: "ComponentProps<'hr'>",
      description: "Native divider attributes forwarded to the rendered <hr> element",
    },
    {
      component: "DropdownMenuLabel",
      name: "children",
      type: "ReactNode",
      description: "Non-interactive section heading label",
    },
    {
      component: "DropdownMenuCheckboxItem",
      name: "checked / defaultChecked / onCheckedChange",
      type: "boolean | 'indeterminate' / boolean / (checked: boolean) => void",
      description:
        "Checkable menuitemcheckbox entry with indeterminate support; stays open on select by default",
    },
    {
      component: "DropdownMenuRadioGroup",
      name: "value / defaultValue / onValueChange",
      type: "string / string / (value: string) => void",
      description: "Groups DropdownMenuRadioItem entries for mutually exclusive selection",
    },
    {
      component: "DropdownMenuRadioItem",
      name: "value",
      type: "string",
      required: true,
      description: "Choice value rendered as role=menuitemradio inside DropdownMenuRadioGroup",
    },
  ],
} satisfies DocItem;
