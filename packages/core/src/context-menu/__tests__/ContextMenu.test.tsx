import { describe, expect, mock, spyOn, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "..";

function renderContextMenu(onSelect = mock()) {
  render(
    <div>
      <div data-testid="outside">Outside</div>
      <ContextMenu>
        <ContextMenuTrigger data-testid="area">Right-click area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>Copy</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem>Paste</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>,
  );
  return onSelect;
}

describe("ContextMenu (Pointer & Keyboard Invocation)", () => {
  test("opens at the pointer position on contextmenu", () => {
    renderContextMenu();
    const area = screen.getByTestId("area");
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.contextMenu(area, { clientX: 120, clientY: 240 });

    const menu = screen.getByRole("menu");
    expect(menu.getAttribute("data-state")).toBe("open");
    expect(menu.className).toContain("shin-floating-panel");
    expect(screen.getByRole("menuitem", { name: "Copy" })).toBeDefined();
    expect(screen.getByRole("menuitem", { name: "Paste" })).toBeDefined();
  });

  test("propagates density to the portaled menu content", () => {
    render(
      <ContextMenu density="default">
        <ContextMenuTrigger data-testid="density-area">Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByTestId("density-area"), { clientX: 10, clientY: 20 });
    expect(screen.getByRole("menu").getAttribute("data-density")).toBe("default");
  });

  test("render element owns its styling without the removed trigger class", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger
          className="caller"
          render={<div data-testid="custom-area" className="own" />}
        >
          Right-click area
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    const area = screen.getByTestId("custom-area");
    expect(area.className).toContain("own");
    expect(area.className).not.toContain("shin-context-menu-trigger");
    expect(area.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);

    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    expect(screen.getByRole("menu")).toBeDefined();
  });

  test("opens from the keyboard (ContextMenu key and Shift+F10)", async () => {
    renderContextMenu();
    const area = screen.getByTestId("area");

    fireEvent.keyDown(area, { key: "ContextMenu" });
    expect(screen.getByRole("menu")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    fireEvent.keyDown(area, { key: "F10", shiftKey: true });
    expect(screen.getByRole("menu")).toBeDefined();
  });

  test("closes on Escape and on outside pointer press", async () => {
    renderContextMenu();
    const area = screen.getByTestId("area");

    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    expect(screen.getByRole("menu")).toBeDefined();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    expect(screen.getByRole("menu")).toBeDefined();

    fireEvent.pointerDown(screen.getByTestId("outside"));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("selects items with the mouse and closes the menu", async () => {
    const onSelect = renderContextMenu();

    fireEvent.contextMenu(screen.getByTestId("area"), {
      clientX: 5,
      clientY: 5,
    });
    fireEvent.click(screen.getByRole("menuitem", { name: "Copy" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("applies roving tabindex to items", () => {
    renderContextMenu();
    fireEvent.contextMenu(screen.getByTestId("area"), {
      clientX: 5,
      clientY: 5,
    });

    const items = screen.getAllByRole("menuitem");
    expect(items[0]?.tabIndex).toBe(0);
    expect(items[1]?.tabIndex).toBe(-1);
  });

  test("restores focus to the invocation target after Escape and after selection", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="focus-area" tabIndex={0}>
          Right-click area
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    const area = screen.getByTestId("focus-area");
    area.focus();

    fireEvent.contextMenu(area, { clientX: 5, clientY: 5 });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.activeElement).toBe(area);

    fireEvent.contextMenu(area, { clientX: 5, clientY: 5 });
    fireEvent.click(screen.getByRole("menuitem", { name: "Copy" }));
    expect(document.activeElement).toBe(area);
  });

  test("focuses the first item without scrolling the page on open", () => {
    const focusSpy = spyOn(window.HTMLElement.prototype, "focus");
    try {
      renderContextMenu();
      fireEvent.contextMenu(screen.getByTestId("area"), {
        clientX: 5,
        clientY: 5,
      });

      // The portalled menu is not positioned before floating-ui resolves, so
      // focus must not scroll the page towards its pre-position location.
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    } finally {
      focusSpy.mockRestore();
    }
  });

  test("keeps arrow navigation working after an item unmounts while open", () => {
    function Harness() {
      const [showMiddle, setShowMiddle] = useState(true);
      return (
        <ContextMenu>
          <ContextMenuTrigger data-testid="unmount-area">area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>First</ContextMenuItem>
            {showMiddle && (
              <ContextMenuItem closeOnSelect={false} onClick={() => setShowMiddle(false)}>
                Hide middle
              </ContextMenuItem>
            )}
            <ContextMenuItem>Third</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      );
    }

    render(<Harness />);
    fireEvent.contextMenu(screen.getByTestId("unmount-area"), {
      clientX: 5,
      clientY: 5,
    });
    fireEvent.click(screen.getByRole("menuitem", { name: "Hide middle" }));
    expect(screen.queryByRole("menuitem", { name: "Hide middle" })).toBeNull();

    // Regression: items used to keep a stale captured index after unmount,
    // which killed roving focus until the menu was reopened.
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Third" }), {
      key: "ArrowUp",
    });
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "First" }));
  });

  test("does not hijack Enter, Space, or left-click on the trigger surface", () => {
    renderContextMenu();
    const area = screen.getByTestId("area");

    expect(area.getAttribute("role")).toBeNull();
    expect(area.getAttribute("tabindex")).toBe("0");

    fireEvent.keyDown(area, { key: "Enter" });
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.keyDown(area, { key: " " });
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(area);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("does not hijack clicks on nested controls", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="area-with-button">
          <button type="button" data-testid="inner-action">
            Inner action
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );

    fireEvent.click(screen.getByTestId("inner-action"));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("trigger is keyboard-focusable and opens with Shift+F10", () => {
    renderContextMenu();
    const trigger = screen.getByTestId("area");

    // A bare <div> would otherwise be unreachable by keyboard.
    expect(trigger.getAttribute("tabindex")).toBe("0");

    trigger.focus();
    fireEvent.keyDown(trigger, { key: "F10", shiftKey: true });
    expect(screen.getByRole("menu")).toBeDefined();
  });

  test("inherits wrapper density for portaled menu content when omitted", () => {
    const { unmount } = render(
      <div data-density="compact">
        <ContextMenu>
          <ContextMenuTrigger data-testid="scoped-area">Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );
    fireEvent.contextMenu(screen.getByTestId("scoped-area"), { clientX: 10, clientY: 20 });
    const menu = screen.getByRole("menu");
    expect(menu.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("menuitem", { name: "Copy" }).closest("[data-density]")).toBe(menu);
    unmount();

    const outside = render(
      <ContextMenu>
        <ContextMenuTrigger data-testid="plain-area">Area</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByTestId("plain-area"), { clientX: 10, clientY: 20 });
    expect(screen.getByRole("menu").getAttribute("data-density")).toBeNull();
    outside.unmount();

    render(
      <div data-density="compact">
        <ContextMenu density="ultra">
          <ContextMenuTrigger data-testid="override-area">Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );
    fireEvent.contextMenu(screen.getByTestId("override-area"), { clientX: 10, clientY: 20 });
    expect(screen.getByRole("menu").getAttribute("data-density")).toBe("ultra");
  });

  test("left-clicking the trigger area and right-clicking outside both dismiss an open menu", async () => {
    renderContextMenu();
    const area = screen.getByTestId("area");
    const outside = screen.getByTestId("outside");

    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    expect(screen.getByRole("menu")).toBeDefined();
    fireEvent.pointerDown(area, { button: 0 });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
    expect(screen.getByRole("menu")).toBeDefined();
    fireEvent.pointerDown(outside, { button: 2 });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  test("inherits ancestor density when mounted with defaultOpen", () => {
    render(
      <div data-density="compact">
        <ContextMenu defaultOpen>
          <ContextMenuTrigger data-testid="default-open-area">Area</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Copy</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>,
    );
    expect(screen.getByRole("menu").getAttribute("data-density")).toBe("compact");
  });
});
