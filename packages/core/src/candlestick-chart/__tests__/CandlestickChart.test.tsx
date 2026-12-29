import { describe, expect, test } from "bun:test";
import { act, fireEvent, render } from "@testing-library/react";
import { ChartDataTable } from "../../chart/parts/ChartDataTable";
import { getSampledIndices } from "../../chart/utils/chart-utils";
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

  test("refreshes the hovered tooltip when candle data updates", () => {
    const { container, rerender } = render(
      <CandlestickChart data={data} width={400} height={200} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });
    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("09:00");

    rerender(
      <CandlestickChart
        data={[{ label: "12:00", open: 200, high: 220, low: 190, close: 210 }, ...data.slice(1)]}
        width={400}
        height={200}
      />,
    );

    expect(container.querySelector(".shin-chart-tooltip-title")?.textContent).toBe("12:00");
    expect(container.querySelector(".shin-chart-tooltip")?.textContent).toContain("200");
  });

  test("keeps the hidden data table columns stable across hover re-renders", () => {
    const tableMemo = ChartDataTable as unknown as {
      type: (props: Parameters<typeof ChartDataTable>[0]) => unknown;
    };
    const originalType = tableMemo.type;
    let renders = 0;
    tableMemo.type = (props) => {
      renders += 1;
      return originalType(props);
    };
    try {
      const { container } = render(<CandlestickChart data={data} width={400} height={200} />);
      expect(renders).toBe(1);

      const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
      fireEvent.keyDown(svg, { key: "ArrowRight" });

      expect(container.querySelector(".shin-chart-tooltip")).not.toBeNull();
      expect(renders).toBe(1);
    } finally {
      tableMemo.type = originalType;
    }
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

  test("samples candles above maxPoints and keeps tooltip and accessible table working", async () => {
    const candles = Array.from({ length: 2_000 }, (_, idx) => ({
      label: `C${idx}`,
      open: 100 + (idx % 50),
      high: 110 + (idx % 50),
      low: 90 + (idx % 50),
      close: 105 + (idx % 50),
    }));
    const expectedCount = getSampledIndices(2_000, 100).length;

    const { container } = render(
      <CandlestickChart data={candles} maxPoints={100} width={400} height={200} showDataTable />,
    );

    expect(container.querySelectorAll(".shin-candlestick-chart-body").length).toBe(expectedCount);
    expect(expectedCount).toBeLessThanOrEqual(100);

    const table = container.querySelector("table.shin-chart-data-table");
    expect(table).not.toBeNull();
    expect(table?.querySelector("caption")?.textContent).toContain("2000");
    expect((table?.querySelectorAll("tbody tr").length ?? 0) <= 200).toBe(true);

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
    });
    expect(container.querySelector(".shin-chart-tooltip")).not.toBeNull();
  });

  test("formats tooltip OHLC values and data table cells with formatValue", () => {
    const { container } = render(
      <CandlestickChart data={data} formatValue={(value) => `$${value}`} showDataTable />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    fireEvent.keyDown(svg, { key: "ArrowRight" });

    const tooltip = container.querySelector(".shin-chart-tooltip");
    expect(tooltip?.textContent).toContain("$100");
    expect(tooltip?.textContent).toContain("$110");
    expect(tooltip?.textContent).toContain("$95");
    expect(tooltip?.textContent).toContain("$105 (+5.00%)");

    const table = container.querySelector(".shin-chart-data-table");
    expect(table?.textContent).toContain("$100");
    expect(table?.textContent).toContain("09:00");
  });
});
