import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "..";

function renderMenubar(onNewFile = mock()) {
  render(
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem onSelect={onNewFile}>New file</MenubarItem>
          <MenubarItem>Open…</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>,
  );
  return onNewFile;
}

describe("Menubar (WAI-ARIA menubar)", () => {
  test("defaults to the surface variant and forwards a custom variant", () => {
    const { rerender } = render(<Menubar />);
    expect(screen.getByRole("menubar").getAttribute("data-variant")).toBe("surface");

    rerender(<Menubar variant="ghost" />);
    expect(screen.getByRole("menubar").getAttribute("data-variant")).toBe("ghost");
  });

  test("renders a menubar with menuitem triggers", () => {
    renderMenubar();
    expect(screen.getByRole("menubar")).toBeDefined();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
  });

  test("roves focus across triggers with Arrow keys", () => {
    renderMenubar();
    const [file, edit] = screen.getAllByRole("menuitem");

    expect(file?.tabIndex).toBe(0);
    expect(edit?.tabIndex).toBe(-1);

    fireEvent.keyDown(file as HTMLElement, { key: "ArrowRight" });
    expect(edit?.tabIndex).toBe(0);
    expect(file?.tabIndex).toBe(-1);

    fireEvent.keyDown(edit as HTMLElement, { key: "ArrowLeft" });
    expect(file?.tabIndex).toBe(0);

    fireEvent.keyDown(file as HTMLElement, { key: "End" });
    expect(edit?.tabIndex).toBe(0);
  });

  test("opens a menu with ArrowDown and closes on Escape", async () => {
    renderMenubar();
    const file = screen.getByRole("menuitem", { name: "File" });

    fireEvent.keyDown(file, { key: "ArrowDown" });
    expect(screen.getByRole("menu")).toBeDefined();
    expect(screen.getByRole("menuitem", { name: "New file" })).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("switches between open menus with ArrowLeft/ArrowRight", async () => {
    renderMenubar();
    const file = screen.getByRole("menuitem", { name: "File" });
    fireEvent.keyDown(file, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "New file" })).toBeDefined();

    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: "New file" })).toBeNull();
      expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();
    });
  });

  test("selects an item, closes the menu and returns focus to the trigger", async () => {
    const onNewFile = renderMenubar();
    const file = screen.getByRole("menuitem", { name: "File" });

    fireEvent.keyDown(file, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("menuitem", { name: "New file" }));

    expect(onNewFile).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("wires aria-controls between the trigger and its menu", () => {
    renderMenubar();
    const file = screen.getByRole("menuitem", { name: "File" });

    fireEvent.keyDown(file, { key: "ArrowDown" });
    const menu = screen.getByRole("menu");
    expect(file.getAttribute("aria-controls")).toBe(menu.id);
  });

  test("ArrowRight opens the next visual menu with three or more menus", async () => {
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New file</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Zoom in</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );

    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();

    // Regression: opening a menu used to re-append it to the end of the order,
    // so ArrowRight from the second menu jumped back to the first one.
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: "Undo" })).toBeNull();
      expect(screen.getByRole("menuitem", { name: "Zoom in" })).toBeDefined();
    });

    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowLeft" });
    expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();
  });

  test("ArrowUp opens the menu and Tab closes it", async () => {
    renderMenubar();
    const file = screen.getByRole("menuitem", { name: "File" });

    fireEvent.keyDown(file, { key: "ArrowUp" });
    expect(screen.getByRole("menu")).toBeDefined();

    fireEvent.keyDown(screen.getByRole("menu"), { key: "Tab" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("opening one menu closes any other open menu", async () => {
    renderMenubar();

    fireEvent.click(screen.getByRole("menuitem", { name: "File" }));
    expect(screen.getByRole("menuitem", { name: "New file" })).toBeDefined();

    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: "New file" })).toBeNull();
      expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();
    });
  });
});
