import { describe, expect, it, mock } from "bun:test";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import {
  Command,
  type CommandDataItem,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandList,
} from "../index";

function makeItems(count: number): CommandDataItem[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `item-${index}`,
    value: `Item ${index}`,
    group: index < 3 ? "First" : "Rest",
    ...(index === 42 ? { keywords: ["answer"] } : {}),
    onSelect: () => {},
  }));
}

describe("<Command /> data-driven mode", () => {
  it("renders grouped items, filters by value/keywords, and selects with Enter", () => {
    const selected = mock();
    const items: CommandDataItem[] = [
      { id: "a", value: "Create project", group: "Actions", shortcut: "⌘N" },
      { id: "b", value: "Open settings", group: "Actions" },
      { id: "c", value: "Deep answer", group: "Other", keywords: ["42"], onSelect: selected },
    ];
    render(
      <Command items={items}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>Nothing here.</CommandEmpty>
        </CommandList>
      </Command>,
    );

    expect(screen.getByText("Actions")).toBeDefined();
    expect(screen.getByText("Other")).toBeDefined();
    expect(screen.getByText("⌘N")).toBeDefined();
    expect(screen.getAllByRole("option")).toHaveLength(3);

    const input = screen.getByPlaceholderText("Search");
    fireEvent.change(input, { target: { value: "answer" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByText("Deep answer")).toBeDefined();

    fireEvent.keyDown(input, { key: "Enter" });
    expect(selected).toHaveBeenCalledTimes(1);
  });

  it("respects shouldFilter={false} for pre-filtered results", () => {
    const items: CommandDataItem[] = [
      { id: "a", value: "Alpha" },
      { id: "b", value: "Beta" },
    ];
    render(
      <Command items={items} shouldFilter={false}>
        <CommandInput placeholder="Search" />
        <CommandList />
      </Command>,
    );

    const input = screen.getByPlaceholderText("Search");
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("virtualizes 1,000 items and keeps keyboard selection working off-window", async () => {
    const selected = mock();
    const items = makeItems(1000);
    items[999] = { ...items[999]!, onSelect: selected };

    const { container } = render(
      <Command items={items}>
        <CommandInput placeholder="Search" />
        <CommandList virtualized itemHeight={36} />
      </Command>,
    );

    const list = container.querySelector(".shin-command-list");
    expect(list?.getAttribute("data-virtualized")).toBe("true");
    const options = screen.getAllByRole("option");
    expect(options.length).toBeGreaterThan(0);
    expect(options.length).toBeLessThan(40);

    const input = screen.getByPlaceholderText("Search");
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id ?? null);

    // happy-dom does not emit scroll events from scrollTo(); mirror the browser
    // contract so the virtualizer updates its window after programmatic scroll.
    const scrollTarget = list as HTMLElement;
    scrollTarget.scrollTo = ((options?: ScrollToOptions) => {
      scrollTarget.scrollTop = options?.top ?? 0;
      scrollTarget.dispatchEvent(new Event("scroll"));
    }) as typeof scrollTarget.scrollTo;

    fireEvent.keyDown(input, { key: "End" });
    const activeId = input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    expect(activeId).not.toBe(options[0]?.id);

    await waitFor(() => {
      expect(screen.getAllByRole("option").some((option) => option.id === activeId)).toBe(true);
    });

    fireEvent.keyDown(input, { key: "Enter" });
    expect(selected).toHaveBeenCalledTimes(1);
  });

  it("renders data rows inside CommandDialog", () => {
    const items = makeItems(5);
    render(
      <CommandDialog open items={items}>
        <CommandInput placeholder="Dialog search" />
        <CommandList virtualized itemHeight={36} />
      </CommandDialog>,
    );
    expect(screen.getByPlaceholderText("Dialog search")).toBeDefined();
    expect(screen.getAllByRole("option").length).toBe(5);
  });
});

describe("<Command /> async search", () => {
  it("debounces onSearch, shows loading, and ignores stale responses", async () => {
    const resolvers: Array<(items: CommandDataItem[]) => void> = [];
    const onSearch = mock(() => {
      return new Promise<CommandDataItem[]>((resolve) => {
        resolvers.push((items) => resolve(items));
      });
    });

    function Harness() {
      const [query, setQuery] = useState("");
      return (
        <Command onSearch={onSearch} searchDebounce={0}>
          <CommandInput
            placeholder="Search"
            onValueChange={(value) => {
              setQuery(value);
            }}
            data-query={query}
          />
          <CommandList />
        </Command>
      );
    }

    render(<Harness />);
    const input = screen.getByPlaceholderText("Search");

    await waitFor(() => expect(resolvers.length).toBe(1));
    expect(screen.getByText("Loading...")).toBeDefined();

    act(() => {
      resolvers[0]?.([{ id: "first", value: "First result" }]);
    });
    await waitFor(() => expect(screen.getByText("First result")).toBeDefined());

    fireEvent.change(input, { target: { value: "second" } });
    await waitFor(() => expect(resolvers.length).toBe(2));

    fireEvent.change(input, { target: { value: "third" } });
    await waitFor(() => expect(resolvers.length).toBe(3));

    // Resolve the newest request first, then the stale one.
    act(() => {
      resolvers[2]?.([{ id: "third", value: "Third result" }]);
    });
    await waitFor(() => expect(screen.getByText("Third result")).toBeDefined());

    act(() => {
      resolvers[1]?.([{ id: "second", value: "Stale result" }]);
    });
    expect(screen.queryByText("Stale result")).toBeNull();
    expect(screen.getByText("Third result")).toBeDefined();
    expect(screen.queryByText("Loading...")).toBeNull();
  });

  it("does not scroll on mount or hover (including after keyboard navigation)", () => {
    const scrollIntoView = mock();
    const original = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      const { container } = render(
        <Command items={makeItems(5)}>
          <CommandInput placeholder="Search" />
          <CommandList />
        </Command>,
      );
      expect(scrollIntoView).not.toHaveBeenCalled();
      const options = screen.getAllByRole("option");
      fireEvent.pointerMove(options[2]!, { clientX: 10, clientY: 10 });
      expect(scrollIntoView).not.toHaveBeenCalled();

      const list = container.querySelector(".shin-command-list") as HTMLElement;
      const hovered = options[4]!;
      list.getBoundingClientRect = () =>
        ({ top: 0, bottom: 100, left: 0, right: 200, width: 200, height: 100 }) as DOMRect;
      hovered.getBoundingClientRect = () =>
        ({ top: 180, bottom: 220, left: 0, right: 200, width: 200, height: 40 }) as DOMRect;
      list.scrollTop = 10;

      // Press ArrowDown once so keyboardNavVersion advances beyond 0.
      const input = screen.getByPlaceholderText("Search");
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(list.scrollTop).toBe(10);

      // Hovering an out-of-bounds option afterward must not trigger scrolling.
      fireEvent.pointerMove(hovered, { clientX: 20, clientY: 20 });
      expect(list.scrollTop).toBe(10);
      expect(scrollIntoView).not.toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it("keeps loading without flashing CommandEmpty when debounce expires and resets activeIndex on arrival", async () => {
    const resolvers: Array<(items: CommandDataItem[]) => void> = [];
    const onSearch = mock(() => {
      return new Promise<CommandDataItem[]>((resolve) => {
        resolvers.push((items) => resolve(items));
      });
    });

    render(
      <Command onSearch={onSearch} searchDebounce={20}>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
        </CommandList>
      </Command>,
    );

    const input = screen.getByPlaceholderText("Search");
    await waitFor(() => expect(resolvers.length).toBe(1));
    act(() => {
      resolvers[0]?.([]);
    });
    await waitFor(() => expect(screen.getByText("No results found.")).toBeDefined());

    fireEvent.change(input, { target: { value: "react" } });
    expect(screen.getByText("Loading...")).toBeDefined();
    expect(screen.queryByText("No results found.")).toBeNull();

    await waitFor(() => expect(resolvers.length).toBe(2));
    // Debounce expired and request is in flight: still loading, no empty flash.
    expect(screen.getByText("Loading...")).toBeDefined();
    expect(screen.queryByText("No results found.")).toBeNull();

    act(() => {
      resolvers[1]?.([
        { id: "r1", value: "Result 1" },
        { id: "r2", value: "Result 2" },
        { id: "r3", value: "Result 3" },
      ]);
    });
    await waitFor(() => expect(screen.getByText("Result 1")).toBeDefined());

    // Move active index down while a new query is pending, then verify arrival resets to 0.
    fireEvent.change(input, { target: { value: "next" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    const midActive = input.getAttribute("aria-activedescendant");
    expect(midActive).toContain("r3");

    await waitFor(() => expect(resolvers.length).toBe(3));
    act(() => {
      resolvers[2]?.([
        { id: "n1", value: "New 1" },
        { id: "n2", value: "New 2" },
        { id: "n3", value: "New 3" },
      ]);
    });
    await waitFor(() => expect(screen.getByText("New 1")).toBeDefined());
    expect(input.getAttribute("aria-activedescendant")).toContain("n1");
  });
});
