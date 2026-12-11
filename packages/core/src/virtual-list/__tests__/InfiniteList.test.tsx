import { describe, expect, mock, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import { InfiniteList, VirtualListItem } from "..";

describe("InfiniteList Component", () => {
  const sampleItems = ["Alpha", "Beta", "Gamma", "Delta"];

  test("renders items in virtualized mode", () => {
    const handleLoadMore = mock(() => {});

    render(
      <InfiniteList
        data={sampleItems}
        itemHeight={40}
        hasMore={true}
        onLoadMore={handleLoadMore}
        style={{ height: 300 }}
      >
        {(item) => <div data-testid={`item-${item}`}>{item}</div>}
      </InfiniteList>,
    );

    expect(screen.getByTestId("item-Alpha")).toBeDefined();
    expect(screen.getByText("Alpha")).toBeDefined();
  });

  test("renders loading state when isLoading is true", () => {
    render(
      <InfiniteList
        data={sampleItems}
        itemHeight={40}
        hasMore={true}
        isLoading={true}
        loadingIndicator={<div data-testid="custom-spinner">Loading data...</div>}
        onLoadMore={() => {}}
      >
        {(item) => <div>{item}</div>}
      </InfiniteList>,
    );

    expect(screen.getByTestId("custom-spinner")).toBeDefined();
    expect(screen.getByText("Loading data...")).toBeDefined();
  });

  test("renders endMessage when hasMore is false", () => {
    render(
      <InfiniteList
        data={sampleItems}
        itemHeight={40}
        hasMore={false}
        endMessage={<div data-testid="all-loaded">All items loaded</div>}
        onLoadMore={() => {}}
      >
        {(item) => <div>{item}</div>}
      </InfiniteList>,
    );

    expect(screen.getByTestId("all-loaded")).toBeDefined();
    expect(screen.getByText("All items loaded")).toBeDefined();
  });

  test("renders flow items in non-virtualized fallback mode", () => {
    render(
      <InfiniteList virtualized={false} data={sampleItems} hasMore={false} onLoadMore={() => {}}>
        {(item) => <div data-testid={`flow-${item}`}>{item}</div>}
      </InfiniteList>,
    );

    expect(screen.getByTestId("flow-Alpha")).toBeDefined();
    expect(screen.getByTestId("flow-Delta")).toBeDefined();
    // Flow mode must not impose the virtualized 50px default on content rows.
    expect(screen.getByTestId("flow-Alpha").parentElement?.style.minHeight).toBe("");
  });

  test("applies an explicit itemHeight as a minimum in flow mode", () => {
    render(
      <InfiniteList
        virtualized={false}
        itemHeight={40}
        data={sampleItems}
        hasMore={false}
        onLoadMore={() => {}}
      >
        {(item) => <div data-testid={`flow-${item}`}>{item}</div>}
      </InfiniteList>,
    );

    expect(screen.getByTestId("flow-Alpha").parentElement?.style.minHeight).toBe("40px");
  });

  test("retries a failed load on the next scroll", async () => {
    let attempts = 0;
    const handleLoadMore = mock(async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("offline");
    });

    const { container } = render(
      <InfiniteList
        data={sampleItems}
        itemHeight={40}
        hasMore={true}
        onLoadMore={handleLoadMore}
        style={{ height: 300 }}
      >
        {(item) => <div>{item}</div>}
      </InfiniteList>,
    );

    const scroller = container.querySelector(".shin-virtual-list") as HTMLElement;
    Object.defineProperty(scroller, "scrollHeight", { configurable: true, value: 400 });
    Object.defineProperty(scroller, "clientHeight", { configurable: true, value: 300 });
    scroller.scrollTop = 150; // 50px remaining, inside the 200px threshold

    await act(async () => {
      scroller.dispatchEvent(new Event("scroll"));
      await Promise.resolve();
    });
    expect(handleLoadMore).toHaveBeenCalledTimes(1);

    // The first request rejected; a second scroll must retry it.
    await act(async () => {
      scroller.dispatchEvent(new Event("scroll"));
      await Promise.resolve();
    });
    await waitFor(() => expect(handleLoadMore).toHaveBeenCalledTimes(2));
  });

  test("loads the first page when the initial dataset is empty", async () => {
    const handleLoadMore = mock(() => {});

    render(
      <InfiniteList data={[]} itemHeight={40} hasMore={true} onLoadMore={handleLoadMore}>
        {(item) => <div>{item}</div>}
      </InfiniteList>,
    );

    // Regression: an empty initial dataset rendered no sentinel, so the first
    // page was never requested.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(handleLoadMore).toHaveBeenCalledTimes(1);
  });
});

describe("InfiniteList flow mode", () => {
  test("applies density, item height, and the last-row marker", () => {
    const { container } = render(
      <InfiniteList
        data={[
          { id: 1, name: "One" },
          { id: 2, name: "Two" },
        ]}
        itemHeight={48}
        density="compact"
        hasMore={false}
        onLoadMore={() => {}}
        virtualized={false}
      >
        {(item) => <VirtualListItem>{item.name}</VirtualListItem>}
      </InfiniteList>,
    );

    const root = container.querySelector(".shin-virtual-list");
    expect(root?.getAttribute("data-density")).toBe("compact");

    const items = container.querySelectorAll(".shin-infinite-flow-item");
    expect(items).toHaveLength(2);
    expect((items[0] as HTMLElement).style.minHeight).toBe("48px");
    expect(items[1]?.getAttribute("data-last")).toBe("true");
    expect(screen.getByText("One")).toBeDefined();
  });
});
