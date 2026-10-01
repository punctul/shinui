import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { Sparkline } from "..";

describe("Sparkline Component", () => {
  const points = [12, 14, 2, 45, 90, 33];

  test("renders SVG path correctly without NaN", () => {
    const { container } = render(<Sparkline data={points} width={120} height={36} />);

    const svg = container.querySelector("svg");
    expect(svg).toBeDefined();

    const line = container.querySelector(".shin-sparkline-line");
    expect(line).toBeDefined();

    const d = line?.getAttribute("d");
    expect(d).toBeDefined();
    expect(d?.includes("NaN")).toBe(false);
  });

  test("supports linear curve mode", () => {
    const { container } = render(<Sparkline data={points} curve="linear" />);
    const line = container.querySelector(".shin-sparkline-line");
    expect(line?.getAttribute("d")?.startsWith("M")).toBe(true);
  });

  test("handles empty dataset gracefully", () => {
    const { container } = render(<Sparkline data={[]} />);
    const line = container.querySelector(".shin-sparkline-line");
    expect(line).toBeNull();
  });

  test("resolves semantic color tokens to CSS variables", () => {
    const { container } = render(<Sparkline data={points} color="accent" />);
    const seriesGroup = container.querySelector("g.shin-chart-series");
    expect(seriesGroup?.getAttribute("data-color")).toBe("accent");
    expect(seriesGroup?.getAttribute("style")).toBeNull();
  });

  test("preserves raw hex or custom CSS variables", () => {
    const { container } = render(<Sparkline data={points} color="#ff0000" />);
    const seriesGroup = container.querySelector("g.shin-chart-series") as SVGGElement;
    expect(seriesGroup?.getAttribute("data-color")).toBe("custom");
    expect(seriesGroup.style.getPropertyValue("--shin-c")).toBe("#ff0000");
  });
});
