import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { ChartTooltip } from "../ChartTooltip";

describe("ChartTooltip", () => {
  test("keeps the live region empty when there is no data", () => {
    render(<ChartTooltip data={null} />);

    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("renders the title, items, color badge, and announcement", () => {
    render(
      <ChartTooltip
        data={{
          x: 10,
          y: 20,
          title: "Mon",
          items: [{ label: "Value", value: "12", color: "primary" }],
        }}
      />,
    );

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("Mon");
    expect(tooltip.textContent).toContain("Value:");
    expect(tooltip.textContent).toContain("12");

    const badge = tooltip.querySelector(".shin-chart-tooltip-badge");
    expect(badge?.getAttribute("data-color")).toBe("primary");
    expect(screen.getByRole("status").textContent).toBe("Mon, Value: 12");
  });

  test("falls back to the reported viewBox coordinates before the stage is measured", () => {
    render(<ChartTooltip data={{ x: 10, y: 20, items: [{ label: "Value", value: 4 }] }} />);

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.style.getPropertyValue("--shin-tooltip-x")).toBe("10px");
    expect(tooltip.style.getPropertyValue("--shin-tooltip-y")).toBe("20px");
  });

  test("clears the surface and announcement when data becomes null", () => {
    const { rerender } = render(
      <ChartTooltip data={{ x: 0, y: 0, title: "Tue", items: [{ label: "Value", value: 1 }] }} />,
    );
    expect(screen.getByRole("tooltip")).toBeDefined();

    rerender(<ChartTooltip data={null} />);

    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
