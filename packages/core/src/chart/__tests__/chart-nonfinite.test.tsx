import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { LineChart } from "../../line-chart";

describe("chart non-finite value handling", () => {
  test("a NaN point does not blank the whole line path", () => {
    const { container } = render(
      <LineChart
        data={[
          { label: "A", value: 1 },
          { label: "B", value: Number.NaN },
          { label: "C", value: 3 },
        ]}
      />,
    );

    const paths = container.querySelectorAll(".shin-chart-line");
    expect(paths.length).toBe(1);
    const d = paths[0]?.getAttribute("d") ?? "";
    expect(d.length).toBeGreaterThan(0);
    expect(d).not.toContain("NaN");
    expect(d).not.toContain("Infinity");
  });

  test("Infinity is coerced rather than propagated into the path", () => {
    const { container } = render(<LineChart data={[1, Number.POSITIVE_INFINITY, 3]} />);
    const d = container.querySelector(".shin-chart-line")?.getAttribute("d") ?? "";
    expect(d).not.toContain("Infinity");
  });
});
