import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { AreaChart } from "../../area-chart";
import { BarChart } from "../../bar-chart";
import { LineChart } from "../../line-chart";
import { ScatterChart } from "../../scatter-chart";

describe("Chart loading / error / empty states", () => {
  test("BarChart renders a loading affordance with aria-busy", () => {
    render(<BarChart data={[]} loading />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toContain("Loading");
  });

  test("LineChart renders an error affordance as an alert", () => {
    render(<LineChart data={[]} error="Boom" />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Boom");
    expect(alert.getAttribute("data-state")).toBe("error");
  });

  test("ScatterChart renders the empty state by default", () => {
    render(<ScatterChart data={[]} />);
    expect(screen.getByText("No data available")).toBeDefined();
  });

  test("AreaChart supports a custom empty message", () => {
    render(<AreaChart data={[]} emptyContent="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeDefined();
  });

  test("placeholder reserves the exact chart height to avoid layout shift", () => {
    const { container } = render(<BarChart data={[]} width={300} height={180} loading />);
    const state = container.querySelector(".shin-chart-state") as HTMLElement;
    expect(state.style.height).toBe("180px");
    expect(state.style.maxWidth).toBe("300px");
  });

  test("falls back to the default empty message for a blank emptyContent", () => {
    render(<ScatterChart data={[]} emptyContent="" />);
    expect(screen.getByText("No data available")).toBeDefined();
  });
});
