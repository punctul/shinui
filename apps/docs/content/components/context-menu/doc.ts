import type { DocItem } from "../../types";

export const doc = {
  slug: "context-menu",
  title: "ContextMenu",
  description:
    "Right-click or Menu-key / Shift+F10 context menu anchored to the pointer or trigger via a floating-ui virtual element. Shares roving focus and item behavior with DropdownMenu and Menubar.",
  rsc: false,
  npmImport:
    'import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem } from "@punctul/core/context-menu";',
  props: [
    {
      component: "ContextMenu",
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      description: "Controlled and uncontrolled open state",
    },
    {
      component: "ContextMenu",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      description: "Density scope for portaled menu items and labels",
    },
    {
      component: "ContextMenuTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default wrapper — custom elements own their styling; context-menu (right-click), keyboard handlers, data-state, tabIndex and your className are merged",
    },
    {
      component: "ContextMenuContent",
      name: "…native props",
      type: "ComponentProps<'div'>",
      description:
        "Positioned at the pointer (or focused element) with flip/shift collision handling",
    },
    {
      component: "ContextMenuItem",
      name: "onSelect / disabled",
      type: "() => void / boolean",
      description: "Menu entry with slot layout and close-on-select",
    },
    {
      component: "ContextMenuItem",
      name: "startSlot",
      type: "ReactNode",
      description: "Logical inline-start slot; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "ContextMenuItem",
      name: "endSlot",
      type: "ReactNode",
      description: "Logical inline-end slot; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "ContextMenuItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "ContextMenuItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
    },
    {
      component: "ContextMenuItem",
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: "Close the menu after selection (set false to keep it open)",
    },
    {
      component: "ContextMenuLabel",
      name: "children",
      type: "ReactNode",
      description: 'Non-interactive group label exposed with role="presentation"',
    },
    {
      component: "ContextMenuCheckboxItem",
      name: "checked / defaultChecked / onCheckedChange",
      type: "boolean | 'indeterminate' / boolean / (checked: boolean) => void",
      description:
        "Checkable menuitemcheckbox entry with indeterminate support; stays open on select by default",
    },
    {
      component: "ContextMenuRadioGroup",
      name: "value / defaultValue / onValueChange",
      type: "string / string / (value: string) => void",
      description: "Groups ContextMenuRadioItem entries for mutually exclusive selection",
    },
    {
      component: "ContextMenuRadioItem",
      name: "value",
      type: "string",
      required: true,
      description: "Choice value rendered as role=menuitemradio inside ContextMenuRadioGroup",
    },
  ],
} satisfies DocItem;
