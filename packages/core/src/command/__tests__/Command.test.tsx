import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "../index";

describe("<Command /> Component", () => {
  it("uses a custom accessible label for the clear-query button", () => {
    render(
      <Command>
        <CommandInput placeholder="Search..." clearLabel="Xoá tìm kiếm" />
        <CommandList>
          <CommandItem value="billing">Manage Billing</CommandItem>
        </CommandList>
      </Command>,
    );

    fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "bill" } });
    expect(screen.getByRole("button", { name: "Xoá tìm kiếm" })).toBeDefined();
  });

  it("renders command with items and groups", () => {
    render(
      <Command>
        <CommandInput placeholder="Search actions..." />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Actions">
            <CommandItem value="create-project">Create New Project</CommandItem>
            <CommandItem value="open-settings">
              Settings
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    );

    expect(screen.getByPlaceholderText("Search actions...")).toBeDefined();
    expect(screen.getByText("Actions")).toBeDefined();
    expect(screen.getByText("Create New Project")).toBeDefined();
    expect(screen.getByText("Settings")).toBeDefined();
    expect(screen.getByText("⌘S")).toBeDefined();
  });

  it("filters items according to search query", () => {
    render(
      <Command>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandItem value="billing">Manage Billing</CommandItem>
          <CommandItem value="profile">Edit Profile</CommandItem>
        </CommandList>
      </Command>,
    );

    const input = screen.getByPlaceholderText("Search...");
    expect(screen.getByText("Manage Billing")).toBeDefined();
    expect(screen.getByText("Edit Profile")).toBeDefined();

    // Type "bill"
    fireEvent.change(input, { target: { value: "bill" } });

    expect(screen.getByText("Manage Billing")).toBeDefined();
    expect(screen.queryByText("Edit Profile")).toBeNull();

    // Type query with no match
    fireEvent.change(input, { target: { value: "xyz123" } });
    expect(screen.queryByText("Manage Billing")).toBeNull();
    expect(screen.getByText("No results found.")).toBeDefined();
  });

  it("filters items rendered with element children even without a value prop", () => {
    render(
      <Command>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandItem>
            <span>VirtualList &amp; InfiniteList</span>
            <CommandShortcut>0.07 KB</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <span>Data Table</span>
          </CommandItem>
        </CommandList>
      </Command>,
    );

    const input = screen.getByPlaceholderText("Search...");
    expect(screen.getByText("Data Table")).toBeDefined();

    fireEvent.change(input, { target: { value: "virtual" } });

    expect(screen.getByText(/VirtualList/)).toBeDefined();
    expect(screen.queryByText("Data Table")).toBeNull();

    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByText("Data Table")).toBeDefined();
  });

  it("handles keyboard navigation and item selection via Enter", () => {
    const onSelectProfile = mock(() => {});
    const onValueChange = mock(() => {});

    const { container } = render(
      <Command onValueChange={onValueChange}>
        <CommandInput placeholder="Search..." />
        <CommandList>
          <CommandItem value="apple">Apple</CommandItem>
          <CommandItem value="banana" onSelect={onSelectProfile}>
            Banana
          </CommandItem>
        </CommandList>
      </Command>,
    );

    const commandEl = container.querySelector(".shin-command") as HTMLDivElement;

    // Arrow down moves to Banana (index 1)
    fireEvent.keyDown(commandEl, { key: "ArrowDown" });
    fireEvent.keyDown(commandEl, { key: "Enter" });

    expect(onSelectProfile).toHaveBeenCalled();
  });

  it("calls onSelect on click", () => {
    const handleSelect = mock(() => {});

    render(
      <Command>
        <CommandList>
          <CommandItem value="theme" onSelect={handleSelect}>
            Toggle Theme
          </CommandItem>
        </CommandList>
      </Command>,
    );

    const item = screen.getByText("Toggle Theme");
    fireEvent.click(item);

    expect(handleSelect).toHaveBeenCalledTimes(1);
  });

  it("renders CommandDialog when open is true", () => {
    const { container } = render(
      <CommandDialog open={true}>
        <CommandInput placeholder="Cmd+K palette..." />
        <CommandList>
          <CommandItem value="nav">Navigation</CommandItem>
        </CommandList>
      </CommandDialog>,
    );

    expect(container.querySelector("dialog")).toBeDefined();
    expect(screen.getByPlaceholderText("Cmd+K palette...")).toBeDefined();
    expect(screen.getByText("Navigation")).toBeDefined();
  });

  it("resets the search query when the dialog is reopened", () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen((value) => !value)}>
            toggle palette
          </button>
          <CommandDialog open={open} onOpenChange={setOpen} hotkey={false}>
            <CommandInput placeholder="Palette search" />
            <CommandList>
              <CommandItem value="nav">Navigation</CommandItem>
            </CommandList>
          </CommandDialog>
        </>
      );
    }

    render(<Harness />);
    const input = screen.getByPlaceholderText("Palette search") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "nav" } });
    expect(input.value).toBe("nav");

    fireEvent.click(screen.getByRole("button", { name: "toggle palette" }));
    fireEvent.click(screen.getByRole("button", { name: "toggle palette" }));

    expect((screen.getByPlaceholderText("Palette search") as HTMLInputElement).value).toBe("");
  });

  it("does not register the global hotkey when hotkey is false", () => {
    const onOpenChange = mock((_open: boolean) => {});

    render(
      <CommandDialog open={false} onOpenChange={onOpenChange} hotkey={false}>
        <CommandInput placeholder="Parent-owned hotkey..." />
      </CommandDialog>,
    );

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("marks the item matching the controlled value as selected", () => {
    render(
      <Command value="open-settings">
        <CommandInput />
        <CommandList>
          <CommandItem value="create-project">Create New Project</CommandItem>
          <CommandItem value="open-settings">Settings</CommandItem>
        </CommandList>
      </Command>,
    );

    expect(screen.getByRole("option", { name: "Settings" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    expect(
      screen.getByRole("option", { name: "Create New Project" }).getAttribute("aria-selected"),
    ).toBe("false");
  });

  it("does not hijack Home/End while the search input holds text", () => {
    render(
      <Command>
        <CommandInput placeholder="Find" />
        <CommandList>
          <CommandItem value="alpha">Alpha</CommandItem>
        </CommandList>
      </Command>,
    );

    const input = screen.getByPlaceholderText("Find");
    fireEvent.change(input, { target: { value: "alp" } });

    const endEvent = new KeyboardEvent("keydown", {
      key: "End",
      bubbles: true,
      cancelable: true,
    });
    fireEvent(input, endEvent);

    // The caret must be able to move to the end of the query.
    expect(endEvent.defaultPrevented).toBe(false);
  });

  it("reports completion after the closing transition settles", async () => {
    const onExitComplete = mock(() => {});
    function Harness() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <button type="button" onClick={() => setOpen(false)}>
            close palette
          </button>
          <CommandDialog
            open={open}
            onOpenChange={setOpen}
            onExitComplete={onExitComplete}
            hotkey={false}
          >
            <CommandInput placeholder="Exit palette" />
          </CommandDialog>
        </>
      );
    }

    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "close palette" }));

    await waitFor(() => expect(onExitComplete).toHaveBeenCalledTimes(1), { timeout: 1000 });
  });

  it("autofocuses CommandInput inside CommandDialog but not in standalone inline Command", () => {
    const { rerender } = render(
      <Command>
        <CommandInput placeholder="Inline search" />
      </Command>,
    );
    expect(screen.getByPlaceholderText("Inline search").hasAttribute("data-autofocus")).toBe(false);

    rerender(
      <CommandDialog open={true}>
        <CommandInput placeholder="Dialog search" />
      </CommandDialog>,
    );
    expect(screen.getByPlaceholderText("Dialog search").getAttribute("data-autofocus")).toBe(
      "true",
    );
  });
});
