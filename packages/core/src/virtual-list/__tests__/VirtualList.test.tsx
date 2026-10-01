import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { VirtualList, type VirtualListHandle } from "..";

describe("VirtualList Component", () => {
  const sampleData = Array.from({ length: 100 }, (_, i) => ({
    id: `item-${i}`,
    title: `Item Title ${i}`,
  }));

  test("renders virtualized items slice with correct transform styles", () => {
    const { container } = render(
      <VirtualList
        data={sampleData}
        itemHeight={40}
        overscan={2}
        style={{ height: 400, width: 300 }}
      >
        {(item, index) => <div data-testid={`row-${index}`}>{item.title}</div>}
      </VirtualList>,
    );

    const listElement = container.querySelector(".shin-virtual-list");
    expect(listElement).toBeDefined();

    const trackElement = container.querySelector(".shin-virtual-track");
    expect(trackElement).toBeDefined();
    // 100 items * 40px = 4000px total height
    expect((trackElement as HTMLElement).style.height).toBe("4000px");

    // Check first item exists and has translate3d
    const firstItem = container.querySelector("[data-index='0']");
    expect(firstItem).toBeDefined();
    expect((firstItem as HTMLElement).style.transform).toContain("translate3d(0, 0px, 0)");
  });

  test("renders empty fallback when data array is empty", () => {
    render(
      <VirtualList
        data={[]}
        itemHeight={50}
        emptyContent={<div data-testid="empty-state">No data available</div>}
      >
        {() => null}
      </VirtualList>,
    );

    expect(screen.getByTestId("empty-state")).toBeDefined();
    expect(screen.getByText("No data available")).toBeDefined();
  });

  test("supports horizontal layout", () => {
    const { container } = render(
      <VirtualList
        data={sampleData.slice(0, 20)}
        itemHeight={100}
        horizontal
        style={{ width: 600, height: 100 }}
      >
        {(item) => <span>{item.title}</span>}
      </VirtualList>,
    );

    const listElement = container.querySelector(
      '.shin-virtual-list[data-orientation="horizontal"]',
    );
    expect(listElement).toBeDefined();

    const trackElement = container.querySelector(".shin-virtual-track") as HTMLElement;
    // 20 items * 100px = 2000px width
    expect(trackElement.style.width).toBe("2000px");
  });

  test("applies density to the root and marks the last virtual item", () => {
    const { container } = render(
      <VirtualList
        data={sampleData.slice(0, 3)}
        itemHeight={40}
        density="compact"
        style={{ height: 200 }}
      >
        {(item) => <span>{item.title}</span>}
      </VirtualList>,
    );

    const list = container.querySelector(".shin-virtual-list");
    expect(list?.getAttribute("data-density")).toBe("compact");

    const lastItem = container.querySelector("[data-index='2']");
    expect(lastItem?.getAttribute("data-last")).toBe("true");
  });

  test("exposes imperative handle via ref", () => {
    const ref = createRef<VirtualListHandle>();

    render(
      <VirtualList ref={ref} data={sampleData} itemHeight={50} style={{ height: 500 }}>
        {(item) => <div>{item.title}</div>}
      </VirtualList>,
    );

    expect(ref.current).toBeDefined();
    expect(typeof ref.current?.scrollToIndex).toBe("function");
    expect(ref.current?.getTotalSize()).toBe(5000);
    expect(ref.current?.getRenderedCount()).toBeGreaterThan(0);
    expect(ref.current?.getRenderedCount()).toBeLessThan(sampleData.length);
    expect(ref.current?.getContainer()).toBeDefined();
  });

  test("keeps defaultViewportSize off the DOM and seeds the virtualizer with it", () => {
    const ref = createRef<VirtualListHandle>();

    const { container } = render(
      <VirtualList
        ref={ref}
        data={sampleData}
        itemHeight={50}
        defaultViewportSize={300}
        style={{ height: 500 }}
      >
        {(item) => <div>{item.title}</div>}
      </VirtualList>,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.hasAttribute("defaultviewportsize")).toBe(false);
    expect(ref.current?.getViewportSize()).toBe(300);
  });

  test("omits fixed main-axis size when itemHeight is dynamic and uses valid contain-intrinsic-size", () => {
    const { container } = render(
      <VirtualList
        data={sampleData.slice(0, 5)}
        itemHeight={(i) => 40 + i * 10}
        style={{ height: 300 }}
      >
        {(item) => <div>{item.title}</div>}
      </VirtualList>,
    );

    const firstItem = container.querySelector("[data-index='0']") as HTMLElement;
    expect(firstItem.style.height).toBe("");
    expect(firstItem.style.containIntrinsicSize).toBe("auto 40px");
  });
});
