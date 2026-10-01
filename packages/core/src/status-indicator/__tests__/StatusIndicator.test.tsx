import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { StatusIndicator } from "../index";

describe("StatusIndicator Component", () => {
  it("renders a static status dot with an accessible image role", () => {
    render(
      <StatusIndicator status="online" label="System operational" data-testid="status-test" />,
    );

    const el = screen.getByTestId("status-test");
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("System operational");
    expect(el.getAttribute("data-status")).toBe("online");
    expect(screen.getByText("System operational")).toBeDefined();
  });

  it("opts into a live region explicitly", () => {
    render(<StatusIndicator status="online" live label="Connected" data-testid="status-live" />);
    expect(screen.getByTestId("status-live").getAttribute("role")).toBe("status");
  });

  it("renders ping radar animation halo when ping prop is true", () => {
    const { container } = render(<StatusIndicator status="syncing" ping />);

    const halo = container.querySelector(".shin-status-ping-halo");
    expect(halo).toBeDefined();
  });

  it("supports size variants", () => {
    render(<StatusIndicator size="lg" status="busy" data-testid="status-lg" />);

    expect(screen.getByTestId("status-lg").getAttribute("data-size")).toBe("lg");
    expect(screen.getByTestId("status-lg").getAttribute("data-status")).toBe("busy");
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(<StatusIndicator color="accent" data-testid="status-color" />);

    let indicator = screen.getByTestId("status-color");
    expect(indicator.getAttribute("data-color")).toBe("accent");
    expect(indicator.getAttribute("style")).toBeNull();

    rerender(<StatusIndicator color="#10b981" data-testid="status-color" />);
    indicator = screen.getByTestId("status-color");
    expect(indicator.getAttribute("data-color")).toBe("custom");
    expect(indicator.style.getPropertyValue("--shin-c")).toBe("#10b981");
  });
});
