import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { ChartLegend } from "../ChartLegend";

describe("<ChartLegend /> Component", () => {
  const mockItems = [
    { key: "desktop", label: "Desktop", color: "#3b82f6", active: true },
    { key: "mobile", label: "Mobile", color: "#10b981", active: true },
    { key: "tablet", label: "Tablet", color: "#f59e0b", active: false },
  ];

  test("renders static legend items correctly", () => {
    const { container } = render(<ChartLegend items={mockItems} indicator="dot" />);

    const items = container.querySelectorAll(".shin-chart-legend-item");
    expect(items.length).toBe(3);

    const labels = container.querySelectorAll(".shin-chart-legend-label");
    expect(labels[0]?.textContent).toBe("Desktop");
    expect(labels[1]?.textContent).toBe("Mobile");
    expect(labels[2]?.textContent).toBe("Tablet");

    // Tablet is inactive
    expect(items[2]?.getAttribute("data-inactive")).toBe("true");
  });

  test("renders button items and triggers onToggle callback", () => {
    const onToggle = mock(() => {});
    const { container } = render(
      <ChartLegend items={mockItems} indicator="line" onToggle={onToggle} />,
    );

    const buttons = container.querySelectorAll(".shin-chart-legend-li > button");
    expect(buttons.length).toBe(3);
    expect(buttons[0]?.className).toContain("shin-button");
    expect(buttons[0]?.getAttribute("data-density")).toBe("ultra");
    expect(buttons[0]?.getAttribute("data-inactive")).toBeNull();
    expect(buttons[2]?.getAttribute("data-inactive")).toBe("true");

    fireEvent.click(buttons[0]!);
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith("desktop");
  });

  test("supports localized legend and toggle labels", () => {
    const { container } = render(
      <ChartLegend
        items={mockItems}
        onToggle={() => {}}
        ariaLabel="Chú giải biểu đồ"
        toggleLabel={(label) => `Bật/tắt ${label}`}
      />,
    );

    expect(container.querySelector(".shin-chart-legend")?.getAttribute("aria-label")).toBe(
      "Chú giải biểu đồ",
    );
    expect(screen.getByRole("button", { name: "Bật/tắt Desktop" })).toBeDefined();
  });

  test("applies positioning and alignment attributes", () => {
    const { container } = render(
      <ChartLegend items={mockItems} position="bottom" align="center" />,
    );

    const root = container.querySelector(".shin-chart-legend");
    expect(root?.getAttribute("data-position")).toBe("bottom");
    expect(root?.getAttribute("data-align")).toBe("center");
  });
});
