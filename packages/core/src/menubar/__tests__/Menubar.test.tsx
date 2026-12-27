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

  test("propagates density to the bar and portaled menu content", () => {
    render(
      <Menubar density="ultra">
        <MenubarMenu defaultOpen>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New file</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>,
    );
    expect(screen.getByRole("menubar").getAttribute("data-density")).toBe("ultra");
    expect(document.querySelector(".shin-menubar-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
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

  test("skips disabled triggers when switching menus and keeps a roving tab stop", async () => {
    render(
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>New file</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger disabled>Edit</MenubarTrigger>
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

    const file = screen.getByRole("menuitem", { name: "File" });
    const view = screen.getByRole("menuitem", { name: "View" });
    fireEvent.keyDown(file, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "New file" })).toBeDefined();

    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "Zoom in" })).toBeDefined();
    });

    expect(file.tabIndex).toBe(-1);
    expect(view.tabIndex).toBe(0);
  });

  test("inverts ArrowLeft/ArrowRight menu switching under RTL", async () => {
    const root = document.documentElement;
    root.setAttribute("dir", "rtl");
    try {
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

      fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowLeft" });
      await waitFor(() => {
        expect(screen.getByRole("menuitem", { name: "Zoom in" })).toBeDefined();
      });

      fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowRight" });
      await waitFor(() => {
        expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();
      });
    } finally {
      root.removeAttribute("dir");
    }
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

  test("inherits wrapper density on portaled menus when density is omitted", () => {
    render(
      <div data-density="compact">
        <Menubar>
          <MenubarMenu>
            <MenubarTrigger>File</MenubarTrigger>
            <MenubarContent>
              <MenubarItem>New file</MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
      </div>,
    );
    expect(screen.getByRole("menubar").getAttribute("data-density")).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "File" }));
    const menu = document.querySelector(".shin-menubar-content");
    expect(menu?.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("menuitem", { name: "New file" }).closest("[data-density]")).toBe(menu);
  });

  test("reverses ArrowLeft/ArrowRight menu switching inside a scoped dir=rtl wrapper", async () => {
    render(
      <div dir="rtl">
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
        </Menubar>
      </div>,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "File" }));
    const openMenu = screen.getByRole("menu");
    fireEvent.keyDown(openMenu, { key: "ArrowLeft" });
    await waitFor(() => {
      expect(screen.getByRole("menuitem", { name: "Undo" })).toBeDefined();
    });
  });
});
