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
      component: "ContextMenuTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        "Replaces the default wrapper — custom elements own their styling; context-menu (right-click), keyboard handlers, data-state, tabIndex and your className are merged",
    },
    {
      component: "ContextMenuContent",
      name: "-",
      type: "ComponentProps<'div'>",
      description:
        "Positioned at the pointer (or focused element) with flip/shift collision handling",
    },
    {
      component: "ContextMenuItem",
      name: "onSelect / disabled / leftSlot / rightSlot",
      type: "() => void / boolean / ReactNode / ReactNode",
      description: "Menu entry with slot layout and close-on-select",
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
  ],
} satisfies DocItem;
