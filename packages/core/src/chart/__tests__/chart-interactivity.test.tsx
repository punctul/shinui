import { describe, expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { BarChart } from "../../bar-chart";
import { LineChart } from "../../line-chart";
import { useChartBrush } from "../hooks/use-chart-brush";
import { useChartInteraction } from "../hooks/use-chart-interaction";
import { useChartLayout } from "../hooks/use-chart-layout";
import { ChartTooltip } from "../parts/ChartTooltip";
import { getSyncPosition, publishSyncPosition } from "../utils/chart-sync";
import { getSampledIndices } from "../utils/chart-utils";

const flush = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

function BrushRenderProbe({ onRender }: { onRender: () => void }) {
  onRender();
  const brush = useChartBrush({
    enabled: true,
    count: 5,
    scaleX: (index) => index * 100,
    pad: { top: 0, right: 0, bottom: 0, left: 0 },
    width: 500,
    height: 200,
  });
  return (
    <svg
      aria-hidden="true"
      ref={(node) => {
        if (!node) return;
        node.getBoundingClientRect = () =>
          ({
            left: 0,
            top: 0,
            width: 500,
            height: 200,
            right: 500,
            bottom: 200,
            x: 0,
            y: 0,
            toJSON: () => ({}),
          }) as DOMRect;
      }}
      onPointerDown={brush.handlePointerDown}
      onPointerMove={brush.handlePointerMove}
      onPointerUp={brush.handlePointerUp}
    />
  );
}

function ComposedChartProbe() {
  // Inline arrays mirror the docs playground: fresh identities on every render.
  const data = [
    { time: "00:00", p50: 42, p99: 96 },
    { time: "03:00", p50: 36, p99: 88 },
    { time: "06:00", p50: 28, p99: 71 },
  ];
  const series = [
    { key: "p50", label: "p50 latency", color: "chart-1" },
    { key: "p99", label: "p99 latency", color: "chart-2" },
  ];
  const { normalized, scaleX, scaleY } = useChartLayout(
    data,
    560,
    240,
    undefined,
    500,
    "monotone",
    series,
    undefined,
    "time",
  );
  const { tooltip, handleMouseEnter, handleMouseMove, handleMouseLeave } = useChartInteraction({
    normalized,
    scaleX,
    scaleY,
    color: "primary",
    interactive: true,
    series,
    tooltipLabel: "ms",
    pointLabelPrefix: "Sample",
  });

  return (
    <div className="shin-chart-container">
      <svg
        viewBox="0 0 560 240"
        className="shin-chart-svg"
        role="img"
        aria-label="Composed chart probe"
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      <ChartTooltip data={tooltip} />
    </div>
  );
}

describe("chart interactivity", () => {
  test("renders reference lines with labels and fallback values", () => {
    const { container } = render(
      <LineChart
        data={[10, 20, 30, 40]}
        referenceLines={[{ value: 25, label: "Target" }, { value: 35 }]}
      />,
    );

    expect(container.querySelectorAll(".shin-chart-reference-line")).toHaveLength(2);
    expect(screen.getByText("Target")).toBeDefined();
    expect(screen.getByText("35")).toBeDefined();
  });

  test("sync store publishes positions and only the owner can clear them", () => {
    publishSyncPosition("dashboard", "chart-a", 0.5);
    expect(getSyncPosition("dashboard")).toEqual({
      owner: "chart-a",
      position: 0.5,
    });

    // A peer leaving must not wipe the chart that is still hovering.
    publishSyncPosition("dashboard", "chart-b", null);
    expect(getSyncPosition("dashboard")).toEqual({
      owner: "chart-a",
      position: 0.5,
    });

    publishSyncPosition("dashboard", "chart-a", null);
    expect(getSyncPosition("dashboard")).toBe(null);
  });

  test("shows zero for a missing multi-series key instead of row.value", async () => {
    const { container } = render(
      <LineChart
        data={[{ label: "Jan", value: 99, a: 10 }]}
        series={[
          { key: "a", label: "A" },
          { key: "b", label: "B" },
        ]}
        width={480}
      />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.mouseMove(svg, { clientX: 100, clientY: 120 });
      await flush();
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("B");
    expect(tooltip.textContent).toContain("0");
    expect(tooltip.textContent).not.toContain("99");
  });

  test("maps pointer coordinates through the rendered SVG scale", async () => {
    const { container } = render(<LineChart data={[10, 20, 30, 40, 50]} width={480} />);

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    // The SVG renders at half the viewBox width (responsive scaling).
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 240,
        height: 240,
        right: 240,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.mouseMove(svg, { clientX: 100, clientY: 120 });
      await flush();
    });

    // clientX 100 in a 240px-wide box = viewBox x 200 → closest index 2 → data-x 250.
    const crosshair = svg.querySelector(".shin-chart-crosshair");
    expect(crosshair?.getAttribute("data-x")).toBe("250");
  });

  test("keeps a tapped tooltip pinned on touch and clears it on mouse leave", async () => {
    const { container } = render(<LineChart data={[10, 20, 30, 40, 50]} width={480} />);
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, {
        clientX: 100,
        clientY: 120,
        pointerId: 1,
        pointerType: "touch",
      });
    });
    expect(screen.getByRole("tooltip")).toBeDefined();

    await act(async () => {
      fireEvent.pointerLeave(svg, { pointerType: "touch" });
    });
    expect(screen.getByRole("tooltip")).toBeDefined();

    await act(async () => {
      fireEvent.pointerLeave(svg, { pointerType: "mouse" });
    });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  test("clears hover on Escape without closing a parent overlay", async () => {
    const parentKeyDown = mock();
    const { container } = render(
      // biome-ignore lint/a11y/noStaticElementInteractions: verifies Escape does not bubble to a parent overlay
      <div onKeyDown={parentKeyDown}>
        <LineChart data={[10, 20, 30, 40, 50]} width={480} />
      </div>,
    );

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.mouseMove(svg, { clientX: 100, clientY: 120 });
      await flush();
    });
    expect(screen.getByRole("tooltip")).toBeDefined();

    fireEvent.keyDown(svg, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(parentKeyDown).not.toHaveBeenCalled();
  });

  test("supports keyboard brushing on a focusable chart", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    expect(svg.getAttribute("tabindex")).toBe("0");

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
      fireEvent.keyDown(svg, { key: "ArrowRight", shiftKey: true });
      fireEvent.keyDown(svg, { key: "Enter" });
    });

    expect(onBrushChange).toHaveBeenCalledWith([0, 1]);

    await act(async () => {
      fireEvent.keyDown(svg, { key: "Escape" });
    });
    expect(onBrushChange).toHaveBeenLastCalledWith(null);
  });

  test("aligns cursors across charts with different point counts", async () => {
    const { container } = render(
      <div>
        <LineChart data={[10, 20, 30, 40, 50]} syncId="mixed" />
        <LineChart data={[5, 15, 25]} syncId="mixed" />
      </div>,
    );

    const svgs = container.querySelectorAll("svg.shin-chart-svg");
    await act(async () => {
      fireEvent.mouseMove(svgs[0]!, { clientX: 0, clientY: 0 });
      await flush();
    });

    expect(svgs[1]!.querySelectorAll(".shin-chart-crosshair")).toHaveLength(1);
  });

  test("charts sharing a syncId mirror the hovered crosshair", async () => {
    const { container } = render(
      <div>
        <LineChart data={[10, 20, 30, 40]} syncId="group" />
        <LineChart data={[5, 15, 25, 35]} syncId="group" />
      </div>,
    );

    const svgs = container.querySelectorAll("svg.shin-chart-svg");
    expect(svgs).toHaveLength(2);

    await act(async () => {
      fireEvent.mouseMove(svgs[0]!, { clientX: 0, clientY: 0 });
      await flush();
    });

    // Hovered chart and its synced peer both show a crosshair.
    expect(svgs[0]!.querySelectorAll(".shin-chart-crosshair")).toHaveLength(1);
    expect(svgs[1]!.querySelectorAll(".shin-chart-crosshair")).toHaveLength(1);

    await act(async () => {
      fireEvent.mouseLeave(svgs[0]!);
      await flush();
    });
    expect(svgs[1]!.querySelectorAll(".shin-chart-crosshair")).toHaveLength(0);
  });

  test("brush selection reports an index domain", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 100, clientY: 120, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 300, clientY: 120, pointerId: 1 });
      fireEvent.pointerUp(svg, { clientX: 300, clientY: 120, pointerId: 1 });
    });

    expect(onBrushChange).toHaveBeenCalledTimes(1);
    const [domain] = onBrushChange.mock.calls[0] as [[number, number] | null];
    expect(domain).not.toBeNull();
    expect(domain![0]).toBeLessThan(domain![1]);
  });

  test("a brush click without dragging clears the domain", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 200, clientY: 120, pointerId: 1 });
      fireEvent.pointerUp(svg, { clientX: 200, clientY: 120, pointerId: 1 });
    });

    expect(onBrushChange).toHaveBeenCalledWith(null);
  });

  test("xDomain slices the visible series range", () => {
    const data = [
      { label: "A", value: 1 },
      { label: "B", value: 2 },
      { label: "C", value: 3 },
      { label: "D", value: 4 },
      { label: "E", value: 5 },
    ];

    const { container } = render(<LineChart data={data} xKey="label" xDomain={[1, 3]} />);
    const svg = container.querySelector("svg") as unknown as HTMLElement;

    expect(within(svg).getByText("B")).toBeDefined();
    expect(within(svg).getByText("C")).toBeDefined();
    expect(within(svg).getByText("D")).toBeDefined();
    expect(within(svg).queryByText("A")).toBeNull();
    expect(within(svg).queryByText("E")).toBeNull();
  });

  test("brush returns absolute source indices when xDomain is already zoomed", async () => {
    const onBrushChange = mock();
    const data = Array.from({ length: 10 }, (_, i) => ({
      label: `L${i}`,
      value: i,
    }));
    const { container } = render(
      <LineChart
        data={data}
        xKey="label"
        xDomain={[2, 6]}
        width={480}
        onBrushChange={onBrushChange}
      />,
    );

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 100, clientY: 120, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 300, clientY: 120, pointerId: 1 });
      fireEvent.pointerUp(svg, { clientX: 300, clientY: 120, pointerId: 1 });
    });

    const [domain] = onBrushChange.mock.calls[0] as [[number, number] | null];
    expect(domain).not.toBeNull();
    expect(domain![0]).toBeGreaterThanOrEqual(2);
    expect(domain![1]).toBeLessThanOrEqual(6);
    expect(domain![1]).toBeGreaterThan(domain![0]);
  });

  test("keyboard brush supports Home/End and double-click reset", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;

    await act(async () => {
      fireEvent.keyDown(svg, { key: "End" });
      fireEvent.keyDown(svg, { key: "Home", shiftKey: true });
      fireEvent.keyDown(svg, { key: "Enter" });
    });

    expect(onBrushChange).toHaveBeenLastCalledWith([0, 4]);

    await act(async () => {
      fireEvent.doubleClick(svg);
    });
    expect(onBrushChange).toHaveBeenLastCalledWith(null);
  });

  test("a non-shift arrow clears the keyboard brush rectangle", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
      fireEvent.keyDown(svg, { key: "ArrowRight", shiftKey: true });
    });
    expect(container.querySelector(".shin-chart-brush")).not.toBeNull();

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowLeft" });
    });
    expect(container.querySelector(".shin-chart-brush")).toBeNull();
  });

  test("keyboard brush keys do not also move the hover crosshair", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
    });

    expect(container.querySelector(".shin-chart-keyboard-cursor")).not.toBeNull();
    expect(container.querySelector(".shin-chart-crosshair")).toBeNull();
    expect(container.querySelector(".shin-chart-tooltip")).toBeNull();
  });

  test("announces sampled BarChart brush domains in source indices", async () => {
    const onBrushChange = mock();
    const data = Array.from({ length: 20 }, (_, index) => index + 1);
    const sourceIndices = getSampledIndices(data.length, 5);
    expect(sourceIndices[0]).toBe(0);
    expect(sourceIndices[1]).not.toBe(1);

    const { container } = render(
      <BarChart data={data} width={400} height={220} maxPoints={5} onBrushChange={onBrushChange} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
      fireEvent.keyDown(svg, { key: "ArrowRight", shiftKey: true });
      fireEvent.keyDown(svg, { key: "Enter" });
    });

    expect(onBrushChange).toHaveBeenLastCalledWith([sourceIndices[0], sourceIndices[1]]);
    const liveTexts = [...container.querySelectorAll('.shin-sr-text[aria-live="polite"]')].map(
      (node) => node.textContent,
    );
    expect(liveTexts).toContain(`Visible range ${sourceIndices[0]} to ${sourceIndices[1]}`);
  });

  test("a pointer brush discards a pending keyboard selection", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <LineChart data={[10, 20, 30, 40, 50]} width={480} onBrushChange={onBrushChange} />,
    );
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 480,
        height: 240,
        right: 480,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowRight" });
      fireEvent.keyDown(svg, { key: "ArrowRight", shiftKey: true });
      fireEvent.pointerDown(svg, { clientX: 100, clientY: 120, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 300, clientY: 120, pointerId: 1 });
      fireEvent.pointerUp(svg, { clientX: 300, clientY: 120, pointerId: 1 });
    });

    // Enter after the drag must not resurrect the abandoned keyboard range.
    await act(async () => {
      fireEvent.keyDown(svg, { key: "Enter" });
    });

    expect(onBrushChange).toHaveBeenLastCalledWith(null);
  });

  test("brush pointermove ignores repeated moves within the same data index", async () => {
    let renders = 0;
    const { container } = render(
      <BrushRenderProbe
        onRender={() => {
          renders += 1;
        }}
      />,
    );
    const svg = container.querySelector("svg") as SVGSVGElement;
    expect(renders).toBe(1);

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 0, clientY: 100, pointerId: 1 });
    });
    expect(renders).toBe(2);

    await act(async () => {
      fireEvent.pointerMove(svg, { clientX: 40, clientY: 100, pointerId: 1 });
    });
    expect(renders).toBe(2);

    await act(async () => {
      fireEvent.pointerMove(svg, { clientX: 260, clientY: 100, pointerId: 1 });
    });
    expect(renders).toBe(3);

    await act(async () => {
      fireEvent.pointerMove(svg, { clientX: 280, clientY: 100, pointerId: 1 });
    });
    expect(renders).toBe(3);
  });

  test("BarChart supports brushing and reference areas", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <BarChart
        data={[10, 20, 30, 40, 50]}
        width={400}
        onBrushChange={onBrushChange}
        referenceAreas={[
          { axis: "y", from: 20, to: 40, label: "Target" },
          { axis: "x", from: 1, to: 2, label: "Window" },
        ]}
      />,
    );

    expect(container.querySelectorAll(".shin-chart-reference-area")).toHaveLength(2);

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 400,
        height: 220,
        right: 400,
        bottom: 220,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 80, clientY: 100, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 260, clientY: 100, pointerId: 1 });
      fireEvent.pointerUp(svg, { clientX: 260, clientY: 100, pointerId: 1 });
    });

    expect(onBrushChange).toHaveBeenCalledTimes(1);
    const [domain] = onBrushChange.mock.calls[0] as [[number, number] | null];
    expect(domain).not.toBeNull();
    expect(domain![1]).toBeGreaterThan(domain![0]);
  });

  test("BarChart horizontal brush follows the vertical category axis", async () => {
    const onBrushChange = mock();
    const { container } = render(
      <BarChart
        data={[10, 20, 30, 40, 50]}
        width={400}
        height={220}
        layout="horizontal"
        onBrushChange={onBrushChange}
        referenceAreas={[
          { axis: "x", from: 20, to: 40, label: "Value band" },
          { axis: "y", from: 1, to: 2, label: "Category band" },
        ]}
      />,
    );

    expect(container.querySelectorAll(".shin-chart-reference-area")).toHaveLength(2);

    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 400,
        height: 220,
        right: 400,
        bottom: 220,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.pointerDown(svg, { clientX: 200, clientY: 40, pointerId: 1 });
      fireEvent.pointerMove(svg, { clientX: 200, clientY: 180, pointerId: 1 });
    });

    const overlay = svg.querySelector(".shin-chart-brush");
    expect(overlay?.getAttribute("x")).toBe("96");
    expect(Number(overlay?.getAttribute("width"))).toBeGreaterThan(0);
    expect(Number(overlay?.getAttribute("height"))).toBeGreaterThan(0);

    await act(async () => {
      fireEvent.pointerUp(svg, { clientX: 200, clientY: 180, pointerId: 1 });
    });

    expect(onBrushChange).toHaveBeenCalledTimes(1);
    const [domain] = onBrushChange.mock.calls[0] as [[number, number] | null];
    expect(domain).not.toBeNull();
    expect(domain![1]).toBeGreaterThan(domain![0]);

    await act(async () => {
      fireEvent.keyDown(svg, { key: "ArrowDown" });
      fireEvent.keyDown(svg, { key: "ArrowDown", shiftKey: true });
      fireEvent.keyDown(svg, { key: "Enter" });
    });

    expect(onBrushChange).toHaveBeenLastCalledWith([0, 1]);
  });

  test("composed chart primitives tolerate inline series without looping on hover", async () => {
    const { container } = render(<ComposedChartProbe />);
    const svg = container.querySelector("svg.shin-chart-svg") as SVGSVGElement;
    svg.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 560,
        height: 240,
        right: 560,
        bottom: 240,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      fireEvent.mouseEnter(svg);
      fireEvent.mouseMove(svg, { clientX: 100, clientY: 120 });
      await flush();
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("p50 latency");
    expect(tooltip.textContent).toContain("42");
    expect(tooltip.textContent).toContain("p99 latency");
    expect(tooltip.textContent).toContain("96");

    await act(async () => {
      fireEvent.mouseLeave(svg);
      await flush();
    });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
