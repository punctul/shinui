import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "..";

describe("DropdownMenu", () => {
  test("opens menu, displays labels and triggers onSelect on item click", () => {
    const handleSelect = mock();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Menu Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onSelect={handleSelect}>Edit Profile</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled>Delete Account</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Menu Options" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");

    // Open menu
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    const editItem = screen.getByRole("menuitem", { name: "Edit Profile" });
    expect(editItem).toBeDefined();

    // Click item
    fireEvent.click(editItem);
    expect(handleSelect).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  test("propagates density to the portaled menu content", () => {
    render(
      <DropdownMenu density="compact" defaultOpen>
        <DropdownMenuTrigger>Density</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    expect(document.querySelector(".shin-dropdown-menu")?.getAttribute("data-density")).toBe(
      "compact",
    );
  });

  test("inherits wrapper density into menu content and items when prop is omitted", () => {
    render(
      <div data-density="compact">
        <DropdownMenu>
          <DropdownMenuTrigger>Scoped</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Scoped item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Scoped" }));
    const menu = document.querySelector(".shin-dropdown-menu");
    expect(menu?.getAttribute("data-density")).toBe("compact");
    expect(screen.getByRole("menuitem", { name: "Scoped item" }).closest("[data-density]")).toBe(
      menu,
    );
  });

  test("omits inherited density outside a wrapper and lets explicit density win", () => {
    const { unmount } = render(
      <DropdownMenu>
        <DropdownMenuTrigger>Plain</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Plain item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Plain" }));
    expect(document.querySelector(".shin-dropdown-menu")?.getAttribute("data-density")).toBeNull();
    unmount();

    render(
      <div data-density="compact">
        <DropdownMenu density="ultra">
          <DropdownMenuTrigger>Override</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Override item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Override" }));
    expect(document.querySelector(".shin-dropdown-menu")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  test("does not trigger onSelect for disabled items", () => {
    const handleSelect = mock();
    render(
      <DropdownMenu defaultOpen={true}>
        <DropdownMenuTrigger>Trigger</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled onSelect={handleSelect}>
            Disabled Item
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const disabledItem = screen.getByRole("menuitem", {
      name: "Disabled Item",
    });
    expect(disabledItem.hasAttribute("disabled")).toBe(true);

    fireEvent.click(disabledItem);
    expect(handleSelect).not.toHaveBeenCalled();
  });

  test("renders leftSlot and rightSlot on DropdownMenuItem", () => {
    render(
      <DropdownMenu defaultOpen={true}>
        <DropdownMenuTrigger>Trigger</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            leftSlot={<span data-testid="item-icon">⚙️</span>}
            rightSlot={<span data-testid="item-shortcut">⌘S</span>}
          >
            Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(screen.getByTestId("item-icon")).toBeDefined();
    expect(screen.getByTestId("item-shortcut")).toBeDefined();
    const item = screen.getByRole("menuitem");
    expect(item.querySelector(".shin-menu-item-slot-left")).not.toBeNull();
    expect(item.querySelector(".shin-menu-item-slot-right")).not.toBeNull();
  });

  test("supports startSlot/endSlot on DropdownMenuItem with precedence over leftSlot/rightSlot", () => {
    render(
      <DropdownMenu defaultOpen={true}>
        <DropdownMenuTrigger>Trigger</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            startSlot={<span data-testid="menu-start">S</span>}
            endSlot={<span data-testid="menu-end">E</span>}
            leftSlot={<span data-testid="menu-legacy-left">L</span>}
            rightSlot={<span data-testid="menu-legacy-right">R</span>}
          >
            Settings
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(screen.getByTestId("menu-start")).toBeDefined();
    expect(screen.getByTestId("menu-end")).toBeDefined();
    expect(screen.queryByTestId("menu-legacy-left")).toBeNull();
    expect(screen.queryByTestId("menu-legacy-right")).toBeNull();
    const item = screen.getByRole("menuitem");
    expect(item.querySelector(".shin-menu-item-slot-left")).not.toBeNull();
    expect(item.querySelector(".shin-menu-item-slot-right")).not.toBeNull();
  });

  test("render (element form) uses an arbitrary element as the trigger", () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger render={<button type="button" data-testid="menu-trigger" />}>
          Menu Options
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    const trigger = screen.getByTestId("menu-trigger");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.textContent).toBe("Menu Options");

    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menuitem", { name: "Edit" })).toBeDefined();
  });

  test("render (function form) receives the merged menu trigger props", () => {
    render(
      <DropdownMenu>
        <DropdownMenuTrigger
          render={(props) => (
            <button type="button" data-testid="menu-trigger" onClick={props.onClick}>
              {props.children}
            </button>
          )}
        >
          Fn Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    fireEvent.click(screen.getByTestId("menu-trigger"));
    expect(screen.getByRole("menuitem", { name: "Item" })).toBeDefined();
  });

  test("forwards a consumer ref to the trigger element while keeping anchoring", () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <DropdownMenu>
        <DropdownMenuTrigger ref={ref}>Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );

    expect(ref.current).toBe(screen.getByRole("button", { name: "Menu" }));
  });
});
