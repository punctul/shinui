import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ChartReferenceAreas } from "../parts/ChartReferenceAreas";

const pad = { top: 0, right: 0, bottom: 0, left: 0 };

function renderAreas(
  areas: Parameters<typeof ChartReferenceAreas>[0]["areas"],
  overrides: Partial<Parameters<typeof ChartReferenceAreas>[0]> = {},
) {
  return render(
    <svg aria-label="Reference areas">
      <ChartReferenceAreas
        areas={areas}
        scaleX={(index) => index * 10}
        scaleY={(value) => 100 - value}
        pad={pad}
        width={100}
        height={100}
        indexCount={10}
        {...overrides}
      />
    </svg>,
  );
}

describe("ChartReferenceAreas", () => {
  test("renders a value band with label and expected geometry", () => {
    const { container } = renderAreas([{ axis: "y", from: 20, to: 40, label: "Target" }]);

    const group = container.querySelector(".shin-chart-reference-area");
    expect(group?.getAttribute("data-axis")).toBe("y");
    const rect = group?.querySelector("rect");
    expect(rect?.getAttribute("x")).toBe("0");
    expect(rect?.getAttribute("y")).toBe("60");
    expect(rect?.getAttribute("width")).toBe("100");
    expect(rect?.getAttribute("height")).toBe("20");
    expect(group?.textContent).toContain("Target");
  });

  test("renders an index band using the absolute source offset", () => {
    const { container } = renderAreas([{ axis: "x", from: 2, to: 3, label: "Window" }], {
      indexOffset: 2,
      indexCount: 4,
      indexBandSize: 0,
    });

    const rect = container.querySelector(".shin-chart-reference-area rect");
    expect(rect?.getAttribute("x")).toBe("0");
    expect(rect?.getAttribute("width")).toBe("10");
    expect(rect?.getAttribute("height")).toBe("100");
  });

  test("clips value bands to the current value domain", () => {
    const { container } = renderAreas(
      [
        { axis: "y", from: 20, to: 200, label: "Clipped" },
        { axis: "y", from: 120, to: 300, label: "Outside" },
      ],
      { minValue: 0, maxValue: 80 },
    );

    const areas = container.querySelectorAll(".shin-chart-reference-area");
    expect(areas).toHaveLength(1);
    const rect = areas[0]?.querySelector("rect");
    expect(rect?.getAttribute("y")).toBe("20");
    expect(rect?.getAttribute("height")).toBe("60");
  });

  test("skips bands outside the visible index range", () => {
    const { container } = renderAreas([{ axis: "x", from: 90, to: 100 }], {
      indexOffset: 10,
      indexCount: 5,
    });

    expect(container.querySelectorAll(".shin-chart-reference-area")).toHaveLength(0);
  });

  test("skips non-finite band bounds", () => {
    const { container } = renderAreas([
      { axis: "y", from: Number.NaN, to: 40 },
      { axis: "x", from: 1, to: Number.POSITIVE_INFINITY },
    ]);

    expect(container.querySelectorAll(".shin-chart-reference-area")).toHaveLength(0);
  });

  test("resolves token colors and clamps opacity", () => {
    const { container } = renderAreas([
      {
        axis: "y",
        from: 20,
        to: 40,
        color: "primary",
        stroke: "danger",
        opacity: 2,
      },
      { axis: "y", from: 50, to: 60, opacity: -1 },
      { axis: "y", from: 70, to: 80, opacity: Number.NaN },
    ]);

    const rects = container.querySelectorAll(".shin-chart-reference-area rect");
    expect(rects[0]?.getAttribute("fill")).toBe("var(--shin-primary)");
    expect(rects[0]?.getAttribute("stroke")).toBe("var(--shin-danger)");
    expect(rects[0]?.getAttribute("fill-opacity")).toBe("1");
    expect(rects[1]?.getAttribute("fill-opacity")).toBe("0");
    expect(rects[2]?.getAttribute("fill-opacity")).toBe("0.08");
  });
});
