import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../combobox";
import { Command, CommandItem, CommandList } from "../command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "../context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "../menubar";
import { Modal, ModalClose, ModalContent, ModalTrigger } from "../modal";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../select";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";

type Prevent = { preventDefault: () => void };
const prevent = (event: Prevent) => event.preventDefault();

describe("consumer handlers run first and can prevent the built-in behavior", () => {
  it("keeps triggers closed on a prevented click", () => {
    render(
      <>
        <Select>
          <SelectTrigger onClick={prevent}>select</SelectTrigger>
        </Select>
        <Combobox>
          <ComboboxTrigger onClick={prevent}>combobox</ComboboxTrigger>
        </Combobox>
        <Popover>
          <PopoverTrigger onClick={prevent}>popover</PopoverTrigger>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger onClick={prevent}>dropdown</DropdownMenuTrigger>
        </DropdownMenu>
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger onClick={prevent}>menubar</MenubarTrigger>
          </MenubarMenu>
        </Menubar>
        <Modal>
          <ModalTrigger onClick={prevent}>modal</ModalTrigger>
        </Modal>
      </>,
    );
    for (const name of ["select", "combobox", "popover", "dropdown", "menubar", "modal"]) {
      const trigger = screen.getByText(name).closest("button")!;
      fireEvent.click(trigger);
      expect([name, trigger.getAttribute("aria-expanded")]).toEqual([name, "false"]);
    }
  });

  it("keeps triggers closed on a prevented key", () => {
    render(
      <>
        <Select>
          <SelectTrigger onKeyDown={prevent}>select</SelectTrigger>
        </Select>
        <Combobox>
          <ComboboxTrigger onKeyDown={prevent}>combobox</ComboboxTrigger>
        </Combobox>
        <DropdownMenu>
          <DropdownMenuTrigger onKeyDown={prevent}>dropdown</DropdownMenuTrigger>
        </DropdownMenu>
      </>,
    );
    for (const name of ["select", "combobox", "dropdown"]) {
      const trigger = screen.getByText(name).closest("button")!;
      fireEvent.keyDown(trigger, { key: "ArrowDown" });
      expect([name, trigger.getAttribute("aria-expanded")]).toEqual([name, "false"]);
    }
  });

  it("does not select an option on a prevented click", () => {
    const changes: unknown[] = [];
    render(
      <>
        <Select defaultOpen onValueChange={(value) => changes.push(value)}>
          <SelectTrigger />
          <SelectContent>
            <SelectItem value="a" onClick={prevent}>
              select option
            </SelectItem>
          </SelectContent>
        </Select>
        <Combobox defaultOpen onValueChange={(value) => changes.push(value)}>
          <ComboboxTrigger />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxItem value="a" onClick={prevent}>
                combobox option
              </ComboboxItem>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </>,
    );
    fireEvent.click(screen.getByText("select option"));
    fireEvent.click(screen.getByText("combobox option"));
    expect(changes).toEqual([]);
  });

  it("keeps the menu open and skips onSelect on a prevented item click", () => {
    let selected = 0;
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>menu</DropdownMenuTrigger>
        <DropdownMenuContent aria-label="Actions">
          <DropdownMenuItem onClick={prevent} onSelect={() => selected++}>
            item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    fireEvent.click(screen.getByText("item"));
    expect(selected).toBe(0);
    expect(screen.getByText("menu").closest("button")!.getAttribute("aria-expanded")).toBe("true");
  });

  it("does not open the context menu when the consumer prevents it", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger onContextMenu={prevent}>area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>item</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText("area"));
    expect(screen.queryByText("item")).toBeNull();
  });

  it("keeps the modal open on a prevented close click", () => {
    render(
      <Modal defaultOpen>
        <ModalTrigger>open</ModalTrigger>
        <ModalContent aria-label="Dialog">
          <ModalClose onClick={prevent}>close</ModalClose>
        </ModalContent>
      </Modal>,
    );
    fireEvent.click(screen.getByText("close"));
    expect(screen.getByText("open").closest("button")!.getAttribute("aria-expanded")).toBe("true");
  });

  it("calls the consumer before state changes", () => {
    const order: string[] = [];
    render(
      <Popover onOpenChange={() => order.push("open")}>
        <PopoverTrigger onClick={() => order.push("consumer")}>popover</PopoverTrigger>
        <PopoverContent aria-label="Panel">content</PopoverContent>
      </Popover>,
    );
    fireEvent.click(screen.getByText("popover"));
    expect(order).toEqual(["consumer", "open"]);
  });

  it("keeps the menubar panel open on a prevented Tab or ArrowRight", () => {
    render(
      <Menubar>
        <MenubarMenu defaultOpen>
          <MenubarTrigger>file</MenubarTrigger>
          <MenubarContent aria-label="File" onKeyDown={prevent}>
            <MenubarItem>new</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>edit</MenubarTrigger>
          <MenubarContent aria-label="Edit">
            <MenubarItem>cut</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "Tab" });
    expect(screen.getByText("file").closest("button")!.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(menu, { key: "ArrowRight" });
    expect(screen.getByText("file").closest("button")!.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("edit").closest("button")!.getAttribute("aria-expanded")).toBe("false");
  });

  it("cancels CommandItem selection and Tooltip hover open when prevented", () => {
    const onSelect = mock();
    render(
      <>
        <Command>
          <CommandList>
            <CommandItem onSelect={onSelect} onClick={prevent}>
              item
            </CommandItem>
          </CommandList>
        </Command>
        <Tooltip delayDuration={0}>
          <TooltipTrigger onPointerEnter={prevent}>hover</TooltipTrigger>
          <TooltipContent>tip</TooltipContent>
        </Tooltip>
      </>,
    );
    fireEvent.click(screen.getByRole("option", { name: "item" }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.pointerEnter(screen.getByText("hover"), { pointerType: "mouse" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
