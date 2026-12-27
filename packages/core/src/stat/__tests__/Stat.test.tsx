import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Stat } from "../index";

describe("Stat Component (Performance Data UI)", () => {
  it("renders metric card with label, value, unit and trend", () => {
    render(
      <Stat data-testid="stat-test">
        <Stat.Label>Monthly revenue</Stat.Label>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
          }}
        >
          <Stat.Value unit="USD">124,500</Stat.Value>
          <Stat.Trend trend="up" value="+18.4%" data-testid="stat-trend" />
        </div>
        <Stat.HelpText>Compared to previous cycle</Stat.HelpText>
      </Stat>,
    );

    const stat = screen.getByTestId("stat-test");
    expect(stat.className).toContain("shin-stat");
    expect(screen.getByText("Monthly revenue")).toBeDefined();
    expect(screen.getByText("124,500")).toBeDefined();
    expect(screen.getByText("USD")).toBeDefined();

    const trend = screen.getByTestId("stat-trend");
    expect(trend.getAttribute("data-trend")).toBe("up");
    expect(trend.textContent).toContain("+18.4%");
    expect(screen.getByText("Compared to previous cycle")).toBeDefined();
  });

  it("supports downward trend and compact density", () => {
    render(
      <Stat density="compact" data-testid="stat-compact">
        <Stat.Value>4.2</Stat.Value>
        <Stat.Trend trend="down" value="-3.1%" data-testid="trend-down" />
      </Stat>,
    );

    expect(screen.getByTestId("stat-compact").getAttribute("data-density")).toBe("compact");
    expect(screen.getByTestId("trend-down").getAttribute("data-trend")).toBe("down");
  });

  it("supports color on Stat root, Stat.Value, and Stat.Trend via Intent Channel", () => {
    const { rerender } = render(
      <Stat color="primary" data-testid="stat-colored">
        <Stat.Value color="accent" data-testid="val-colored">
          98.2%
        </Stat.Value>
        <Stat.Trend trend="up" value="+2.4%" color="chart-4" data-testid="trend-colored" />
      </Stat>,
    );

    let stat = screen.getByTestId("stat-colored");
    expect(stat.getAttribute("data-color")).toBe("primary");
    expect(stat.getAttribute("style")).toBeNull();

    let val = screen.getByTestId("val-colored");
    expect(val.getAttribute("data-color")).toBe("accent");
    expect(val.getAttribute("style")).toBeNull();

    let trend = screen.getByTestId("trend-colored");
    expect(trend.getAttribute("data-color")).toBe("chart-4");
    expect(trend.getAttribute("style")).toBeNull();

    rerender(
      <Stat color="#3b82f6" data-testid="stat-colored">
        <Stat.Value color="#10b981" data-testid="val-colored">
          98.2%
        </Stat.Value>
        <Stat.Trend trend="up" value="+2.4%" color="#f59e0b" data-testid="trend-colored" />
      </Stat>,
    );

    stat = screen.getByTestId("stat-colored");
    expect(stat.getAttribute("data-color")).toBe("custom");
    expect(stat.style.getPropertyValue("--shin-c")).toBe("#3b82f6");

    val = screen.getByTestId("val-colored");
    expect(val.getAttribute("data-color")).toBe("custom");
    expect(val.style.getPropertyValue("--shin-c")).toBe("#10b981");

    trend = screen.getByTestId("trend-colored");
    expect(trend.getAttribute("data-color")).toBe("custom");
    expect(trend.style.getPropertyValue("--shin-c")).toBe("#f59e0b");
  });

  it("announces the trend direction to assistive technology", () => {
    const { container } = render(
      <Stat>
        <Stat.Trend trend="down" value="-3.2%" />
      </Stat>,
    );

    expect(container.querySelector(".shin-sr-text")?.textContent).toBe("Decrease");
  });

  it("replaces the default trend arrow when a custom icon is provided", () => {
    const { container } = render(
      <Stat>
        <Stat.Trend trend="up" value="+1%" icon={<span data-testid="custom-trend-icon">↑</span>} />
      </Stat>,
    );

    expect(screen.getByTestId("custom-trend-icon")).toBeDefined();
    expect(container.querySelector("svg.shin-trend-icon")).toBeNull();
  });
});
