import { describe, expect, test } from "bun:test";
import { act, fireEvent, render } from "@testing-library/react";
import { CandlestickChart } from "..";

describe("CandlestickChart Component", () => {
  const data = [
    { label: "09:00", open: 100, high: 110, low: 95, close: 105 },
    { label: "10:00", open: 105, high: 115, low: 102, close: 98 },
    { label: "11:00", open: 98, high: 108, low: 96, close: 106 },
  ];

  test("renders candlestick wicks and bodies", () => {
    const { container } = render(<CandlestickChart data={data} width={400} height={200} />);

    const wicks = container.querySelectorAll(".shin-candlestick-chart-wick");
    expect(wicks.length).toBe(3);

    const bodies = container.querySelectorAll(".shin-candlestick-chart-body");
    expect(bodies.length).toBe(3);
  });

  test("shows a tooltip on hover and supports keyboard navigation", async () => {
    const { container } = render(<CandlestickChart data={data} width={400} height={200} />);
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;

    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 400,
        height: 200,
        right: 400,
        bottom: 200,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.mouseEnter(svg, { clientX: 60, clientY: 100 });
      fireEvent.mouseMove(svg, { clientX: 60, clientY: 100 });
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
    });
    expect(container.querySelector(".shin-chart-tooltip")).not.toBeNull();

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
      fireEvent.keyDown(svg, { key: "ArrowLeft" });
      fireEvent.keyDown(svg, { key: "Escape" });
    });
    expect(container.querySelector(".shin-chart-tooltip")).toBeNull();
  });

  test("scales >42 candles inside plot bounds and handles open === 0 cleanly", async () => {
    const candles = Array.from({ length: 60 }, (_, idx) => ({
      label: `D${idx + 1}`,
      open: idx === 0 ? 0 : 10,
      high: 15,
      low: 0,
      close: 12,
    }));

    const { container } = render(<CandlestickChart data={candles} width={480} height={240} />);
    const rects = container.querySelectorAll(".shin-candlestick-chart-body");
    expect(rects.length).toBe(60);
    const lastRect = rects[rects.length - 1]!;
    expect(
      Number(lastRect.getAttribute("x")) + Number(lastRect.getAttribute("width")),
    ).toBeLessThanOrEqual(480);

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
    });
    const tooltip = container.querySelector(".shin-chart-tooltip");
    expect(tooltip?.textContent).toContain("+0.00%");
  });
});
