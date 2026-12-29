import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import {
  CHART_PATTERN_ARC_DASH,
  CHART_PATTERN_GEOMETRY,
  ChartPatternDefs,
  ChartPolygonPatternOverlay,
  ChartRectPatternOverlay,
  ChartSeriesPatternDefs,
  chartArcPaths,
  chartPatternInk,
} from "../parts/ChartPattern";

const normalize = (value: string) => value.replace(/\s+/g, " ");

/** Extracts intercept steps along y ± x = c from generated overlay paths. */
function inspectHatch(d: string): { plus: number[]; minus: number[] } {
  const plus = new Set<number>();
  const minus = new Set<number>();
  for (const match of d.matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)/g)) {
    const x1 = Number(match[1]);
    const y1 = Number(match[2]);
    const x2 = Number(match[3]);
    const y2 = Number(match[4]);
    if (Math.abs(y2 - y1 - (x2 - x1)) < 0.05) plus.add(Number((y1 - x1).toFixed(2)));
    else if (Math.abs(y2 - y1 + (x2 - x1)) < 0.05) minus.add(Number((y1 + x1).toFixed(2)));
  }
  return { plus: [...plus].toSorted((a, b) => a - b), minus: [...minus].toSorted((a, b) => a - b) };
}

function expectPerpendicularSpacing(values: number[], spacing: number): void {
  expect(values.length).toBeGreaterThan(2);
  for (let i = 1; i < values.length; i++) {
    const perpendicular = Math.abs(values[i]! - values[i - 1]!) / Math.SQRT2;
    expect(perpendicular).toBeGreaterThan(spacing - 0.05);
    expect(perpendicular).toBeLessThan(spacing + 0.05);
  }
}

describe("ChartPattern", () => {
  test("adaptive ink switches from white to black at the 0.58 lightness pivot", () => {
    expect(chartPatternInk("var(--shin-chart-1)")).toBe(
      "oklch(from var(--shin-chart-1) clamp(0, (0.58 - l) * 1000, 1) 0 0 / 0.45)",
    );
  });

  test("tinted series patterns use adaptive ink and the shared tile geometry", () => {
    const { container } = render(
      <svg role="img" aria-label="Chart patterns">
        <defs>
          <ChartSeriesPatternDefs
            idPrefix="t"
            series={[
              { color: "chart-1", pattern: 4 },
              { color: "chart-8", pattern: 3 },
              { color: "chart-2" },
            ]}
          />
        </defs>
      </svg>,
    );

    const dotTile = container.querySelector("pattern[id='t-s0-p4']");
    expect(dotTile?.getAttribute("width")).toBe("8");
    expect(dotTile?.getAttribute("height")).toBe("8");
    const dot = dotTile?.querySelector("circle");
    expect(dot?.getAttribute("cx")).toBe("4");
    expect(dot?.getAttribute("cy")).toBe("4");
    expect(dot?.getAttribute("r")).toBe("1.25");
    expect(dot?.getAttribute("fill")).toContain("var(--shin-chart-1)");
    expect(dot?.getAttribute("fill")).toContain("clamp(0, (0.58 - l) * 1000, 1) 0 0 / 0.45");

    const crossTile = container.querySelector("pattern[id='t-s1-p3']");
    expect(crossTile?.getAttribute("width")).toBe("8");
    expect(crossTile?.getAttribute("patternTransform")).toBe("rotate(45)");
    const crossRects = crossTile?.querySelectorAll("rect") ?? [];
    expect(crossRects.length).toBe(3);
    expect(crossRects[1]?.getAttribute("height")).toBe("1.5");
    expect(crossRects[2]?.getAttribute("width")).toBe("1.5");
    expect(crossRects[1]?.getAttribute("fill")).toContain("var(--shin-chart-8)");
    expect(crossRects[1]?.getAttribute("fill")).toContain("clamp(0, (0.58 - l) * 1000, 1)");
    expect(container.querySelector("pattern[id='t-s2-p4']")).toBeNull();
  });

  test("transparent ink patterns accept a series color for adaptive ink", () => {
    const { container } = render(
      <svg role="img" aria-label="Chart patterns">
        <defs>
          <ChartPatternDefs idPrefix="area" color="oklch(0.42 0.15 256)" />
        </defs>
      </svg>,
    );
    const stripe = container.querySelector("pattern[id='area-p1'] rect");
    expect(stripe?.getAttribute("fill")).toContain("oklch(from oklch(0.42 0.15 256)");
    expect(stripe?.getAttribute("fill")).toContain("/ 0.45");
  });

  test("legend CSS geometry matches the token patterns and uses adaptive ink", () => {
    const chartCss = normalize(
      readFileSync(resolve(import.meta.dirname, "../../chart/chart.css"), "utf-8"),
    );
    const tokenCss = normalize(
      readFileSync(resolve(import.meta.dirname, "../../../../tokens/src/tokens.css"), "utf-8"),
    );
    const ink = "var(--shin-chart-pattern-ink-adaptive, var(--shin-chart-pattern-ink))";
    expect(chartCss).toContain(
      `repeating-linear-gradient( 45deg, ${ink} 0 2px, transparent 2px 7px )`,
    );
    expect(chartCss).toContain(
      `repeating-linear-gradient( -45deg, ${ink} 0 2px, transparent 2px 7px )`,
    );
    expect(chartCss).toContain(`${ink} 0 1.5px, transparent 1.5px 8px`);
    expect(chartCss).toContain(`${ink} 1.25px, transparent 1.75px`);
    expect(chartCss).toContain("background-size: var(--shin-space-sm) var(--shin-space-sm)");
    // Token fallback patterns keep the same geometry as the SVG tiles.
    expect(tokenCss).toContain("var(--shin-chart-pattern-ink) 0 2px, transparent 2px 7px");
    expect(tokenCss).toContain("var(--shin-chart-pattern-ink) 0 1.5px, transparent 1.5px 8px");
    expect(tokenCss).toContain("var(--shin-chart-pattern-ink) 1.25px, transparent 1.75px");
    // Single-source geometry constants mirror the CSS gradients and tiles.
    const { 1: p1, 2: p2, 3: p3, 4: p4 } = CHART_PATTERN_GEOMETRY;
    expect(p1.tile).toBe(7);
    expect(p2.tile).toBe(7);
    expect(p3.tile).toBe(8);
    expect(p4.tile).toBe(8);
    expect(p1.spacing).toBe(7);
    expect(p2.spacing).toBe(7);
    expect(p3.spacing).toBe(8);
    expect(p4.spacing).toBe(8);
    expect(p1.step).toBeCloseTo(7 * Math.SQRT2, 5);
    expect(p3.step).toBeCloseTo(8 * Math.SQRT2, 5);
    expect(chartCss).toContain(`transparent ${p1.stroke}px ${p1.spacing}px`);
    expect(chartCss).toContain(`transparent ${p3.stroke}px ${p3.spacing}px`);
    expect(chartCss).toContain(`${p4.dotRadius}px`);
    expect(tokenCss).toContain(`transparent ${p1.stroke}px ${p1.spacing}px`);
    expect(tokenCss).toContain(`transparent ${p3.stroke}px ${p3.spacing}px`);
    expect(tokenCss).toContain(`${p4.dotRadius}px`);
    expect(chartCss).toContain(
      `.shin-chart-rect-hatch[data-pattern="1"], .shin-chart-rect-hatch[data-pattern="2"], .shin-chart-polygon-hatch[data-pattern="1"], .shin-chart-polygon-hatch[data-pattern="2"] { stroke-width: 2px; }`,
    );
  });

  test("overlay hatch lines keep the CSS perpendicular spacing", () => {
    const square: [number, number][] = [
      [0, 0],
      [120, 0],
      [120, 120],
      [0, 120],
    ];
    const { container } = render(
      <svg role="img" aria-label="Overlay spacing">
        <ChartRectPatternOverlay x={0} y={0} width={120} height={120} pattern={1} />
        <ChartRectPatternOverlay x={0} y={0} width={120} height={120} pattern={3} />
        <ChartPolygonPatternOverlay points={square} pattern={1} />
        <ChartPolygonPatternOverlay points={square} pattern={3} />
      </svg>,
    );
    const rectHatches = container.querySelectorAll(".shin-chart-rect-hatch");
    const polyHatches = container.querySelectorAll(".shin-chart-polygon-hatch");
    expect(rectHatches[0]?.getAttribute("data-pattern")).toBe("1");
    expect(rectHatches[1]?.getAttribute("data-pattern")).toBe("3");
    const rectP1 = inspectHatch(rectHatches[0]?.getAttribute("d") ?? "");
    expectPerpendicularSpacing(rectP1.plus, CHART_PATTERN_GEOMETRY[1].spacing);
    const rectP3 = inspectHatch(rectHatches[1]?.getAttribute("d") ?? "");
    expectPerpendicularSpacing(rectP3.plus, CHART_PATTERN_GEOMETRY[3].spacing);
    expectPerpendicularSpacing(rectP3.minus, CHART_PATTERN_GEOMETRY[3].spacing);
    const polyP1 = inspectHatch(polyHatches[0]?.getAttribute("d") ?? "");
    expectPerpendicularSpacing(polyP1.plus, CHART_PATTERN_GEOMETRY[1].spacing);
    const polyP3 = inspectHatch(polyHatches[1]?.getAttribute("d") ?? "");
    expectPerpendicularSpacing(polyP3.plus, CHART_PATTERN_GEOMETRY[3].spacing);
    expectPerpendicularSpacing(polyP3.minus, CHART_PATTERN_GEOMETRY[3].spacing);
  });

  test("polygon overlays hatch or stipple arbitrary simple polygons", () => {
    const square: [number, number][] = [
      [0, 0],
      [40, 0],
      [40, 40],
      [0, 40],
    ];
    const { container } = render(
      <svg role="img" aria-label="Polygon patterns">
        <ChartPolygonPatternOverlay points={square} pattern={1} />
        <ChartPolygonPatternOverlay points={square} pattern={3} />
        <ChartPolygonPatternOverlay points={square} pattern={4} />
      </svg>,
    );
    const hatches = container.querySelectorAll(".shin-chart-polygon-hatch");
    expect(hatches.length).toBe(3);
    expect(hatches[0]?.getAttribute("data-pattern-kind")).toBe("lines");
    expect(hatches[1]?.getAttribute("data-pattern-kind")).toBe("lines");
    expect(hatches[2]?.getAttribute("data-pattern-kind")).toBe("dots");
    const cross = hatches[1]?.getAttribute("d") ?? "";
    // Crosshatch draws both slope directions.
    expect(cross.match(/M/g)?.length ?? 0).toBeGreaterThan(8);
    const dots = hatches[2]?.getAttribute("d") ?? "";
    expect(dots.match(/a/g)?.length ?? 0).toBeGreaterThan(10);
    expect(
      render(
        <svg role="img" aria-label="Polygon pattern">
          <ChartPolygonPatternOverlay points={[[0, 0]]} pattern={1} />
        </svg>,
      ).container.querySelector(".shin-chart-polygon-hatch"),
    ).toBeNull();
  });

  test("shared arc paths handle partial and full rings", () => {
    const partial = chartArcPaths(50, 50, 40, 0, 0.25);
    expect(partial.length).toBe(1);
    const full = chartArcPaths(50, 50, 40, 0, 1);
    expect(full.length).toBe(2);
    expect(chartArcPaths(50, 50, 40, 0, 0)).toEqual([]);
    expect(CHART_PATTERN_ARC_DASH[1]).toBe("2 4");
  });
});
