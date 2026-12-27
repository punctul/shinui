import type { DocItem } from "../../types";

export const doc = {
  slug: "menubar",
  title: "Menubar",
  description:
    'Horizontal role="menubar" with roving focus between triggers, ArrowDown to open, and ArrowLeft/Right to switch between open menus — WAI-ARIA APG menubar behavior.',
  rsc: false,
  npmImport:
    'import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem } from "@punctul/core/menubar";',
  props: [
    {
      component: "Menubar",
      name: "variant",
      type: "'surface' | 'outline' | 'ghost' | 'glass'",
      defaultValue: "'surface'",
      description:
        "Bar surface treatment; ghost removes outer padding and chrome for embedding in a toolbar",
    },
    {
      component: "Menubar",
      name: "density",
      type: '"compact" | "default" | "ultra"',
      description: "Density scope for the bar and its portaled menus",
    },
    {
      component: "MenubarMenu",
      name: "placement",
      type: "Placement",
      defaultValue: '"bottom-start"',
      description: "Preferred placement for the anchored menu",
    },
    {
      component: "MenubarMenu",
      name: "open / defaultOpen / onOpenChange",
      type: "boolean / boolean / (open: boolean) => void",
      description: "Controlled and uncontrolled menu state per item",
    },
    {
      component: "MenubarTrigger",
      name: "render",
      type: "ReactElement | (props) => ReactElement",
      description:
        'Replaces the default <Button variant="ghost"> trigger; custom elements own their styling',
    },
    {
      component: "MenubarItem",
      name: "onSelect / disabled",
      type: "() => void / boolean",
      description: "Menu entry with slot layout and close-on-select",
    },
    {
      component: "MenubarItem",
      name: "startSlot",
      type: "ReactNode",
      description: "Logical inline-start slot; preferred over the deprecated `leftSlot` alias",
    },
    {
      component: "MenubarItem",
      name: "endSlot",
      type: "ReactNode",
      description: "Logical inline-end slot; preferred over the deprecated `rightSlot` alias",
    },
    {
      component: "MenubarItem",
      name: "leftSlot",
      type: "ReactNode",
      description: "Deprecated alias for `startSlot`; `startSlot` takes precedence",
    },
    {
      component: "MenubarItem",
      name: "rightSlot",
      type: "ReactNode",
      description: "Deprecated alias for `endSlot`; `endSlot` takes precedence",
    },
    {
      component: "MenubarItem",
      name: "closeOnSelect",
      type: "boolean",
      defaultValue: "true",
      description: "Close the menu after selection (set false to keep it open)",
    },
    {
      component: "MenubarLabel",
      name: "children",
      type: "ReactNode",
      description: "Non-interactive menu label for grouping items",
    },
  ],
} satisfies DocItem;
