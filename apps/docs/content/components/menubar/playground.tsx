"use client";

import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@punctul/core/menubar";
import { definePlayground } from "@/components/playground/define-playground";

interface MenubarPlaygroundProps {
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  disabledItem: boolean;
}

export const Playground = definePlayground<MenubarPlaygroundProps>({
  component: "Menubar",
  controls: {
    placement: {
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
      description: "Dropdown menu placement relative to each trigger",
    },
    disabledItem: {
      default: false,
      description: "Disable the Export menu item",
    },
  },
  snippet: (values) =>
    `<Menubar>
  <MenubarMenu placement="${values.placement}">
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New File</MenubarItem>
      <MenubarItem>Open Recent</MenubarItem>
      <MenubarSeparator />
      <MenubarItem${values.disabledItem ? " disabled" : ""}>Export...</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu placement="${values.placement}">
    <MenubarTrigger>Edit</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>Undo</MenubarItem>
      <MenubarItem>Redo</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`,
  render: (values) => {
    return (
      <Menubar>
        <MenubarMenu placement={values.placement}>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New File</MenubarItem>
            <MenubarItem>Open…</MenubarItem>
            <MenubarSeparator />
            <MenubarItem disabled={values.disabledItem}>Export</MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu placement={values.placement}>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
            <MenubarItem>Redo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>

        <MenubarMenu placement={values.placement}>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Zoom in</MenubarItem>
            <MenubarItem>Zoom out</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  },
});
