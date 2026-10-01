import { describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { VirtualGrid, type VirtualGridHandle } from "..";

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

describe("VirtualGrid", () => {
  test("computes responsive columns from the measured width and renders cells", async () => {
    render(
      <VirtualGrid data={["a", "b", "c", "d", "e"]} minItemWidth={80} gap={16} rowHeight={100}>
        {(item, index, { row, column }) => (
          <span data-testid={`cell-${index}`}>{`${item}:${row}:${column}`}</span>
        )}
      </VirtualGrid>,
    );

    // The mocked ResizeObserver reports a 200px content width → 2 columns.
    await settle();

    expect(screen.getByTestId("cell-0").textContent).toBe("a:0:0");
    expect(screen.getByTestId("cell-1").textContent).toBe("b:0:1");
    expect(screen.getByTestId("cell-2").textContent).toBe("c:1:0");
    expect(screen.getByTestId("cell-4").textContent).toBe("e:2:0");

    const firstRow = document.querySelector(".shin-virtual-grid-row") as HTMLDivElement;
    expect(firstRow.style.gridTemplateColumns).toBe("repeat(2, minmax(0, 1fr))");
  });

  test("respects a fixed column count and keeps the DOM bounded", async () => {
    const data = Array.from({ length: 300 }, (_, index) => `item-${index}`);

    render(
      <VirtualGrid data={data} columns={3} rowHeight={100} style={{ height: 300 }}>
        {(item) => <span>{item}</span>}
      </VirtualGrid>,
    );

    await settle();

    const cells = document.querySelectorAll(".shin-virtual-grid-item");
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.length).toBeLessThan(30);

    const firstRow = document.querySelector(".shin-virtual-grid-row") as HTMLDivElement;
    expect(firstRow.style.gridTemplateColumns).toBe("repeat(3, minmax(0, 1fr))");
  });

  test("renders emptyContent when there is no data", () => {
    render(
      <VirtualGrid data={[]} emptyContent="Nothing to show">
        {(item) => <span>{item}</span>}
      </VirtualGrid>,
    );

    expect(screen.getByText("Nothing to show")).toBeDefined();
  });

  test("scrollToItem maps an item index to its virtualized row", async () => {
    const data = Array.from({ length: 300 }, (_, index) => `item-${index}`);
    const ref = createRef<VirtualGridHandle>();

    render(
      <VirtualGrid
        ref={ref}
        data={data}
        columns={3}
        rowHeight={100}
        gap={0}
        style={{ height: 300 }}
      >
        {(item) => <span>{item}</span>}
      </VirtualGrid>,
    );

    await settle();

    const container = ref.current?.getContainer();
    expect(container).toBeDefined();
    const scrollCalls: Array<{ top?: number }> = [];
    Object.defineProperty(container, "scrollTo", {
      value: (options: { top?: number }) => {
        scrollCalls.push(options);
      },
      configurable: true,
      writable: true,
    });

    ref.current?.scrollToItem(10, { align: "start" });
    expect(scrollCalls[0]?.top).toBe(300);

    ref.current?.scrollToItem(5, { align: "start" });
    expect(scrollCalls[1]?.top).toBe(100);
  });
});
