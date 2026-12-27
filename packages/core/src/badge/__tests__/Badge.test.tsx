import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Badge } from "../Badge";

describe("Badge (RSC Status Primitive)", () => {
  it("renders with default styling and variant attributes", () => {
    render(<Badge data-testid="badge-test">Status Active</Badge>);

    const badge = screen.getByTestId("badge-test");
    expect(badge).toBeDefined();
    expect(badge.className).toContain("shin-badge");
    expect(badge.getAttribute("data-variant")).toBe("solid");
    expect(badge.getAttribute("data-density")).toBeNull();
    expect(screen.getByText("Status Active")).toBeDefined();
  });

  it("renders status dot when dot prop is enabled", () => {
    const { container } = render(
      <Badge dot variant="soft" color="success">
        Online
      </Badge>,
    );
    const dot = container.querySelector(".shin-badge-dot");
    expect(dot).toBeDefined();
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });

  it("handles numeric counter and clamps overflow count", () => {
    render(<Badge count={150} overflowCount={99} data-testid="badge-counter" />);
    const badge = screen.getByTestId("badge-counter");
    expect(badge.textContent).toBe("99+");
    expect(badge.getAttribute("data-counter")).toBe("true");
  });

  it("supports compact and ultra density scales via data attributes", () => {
    render(
      <Badge density="compact" data-testid="badge-compact">
        Compact
      </Badge>,
    );
    const badge = screen.getByTestId("badge-compact");
    expect(badge.getAttribute("data-density")).toBe("compact");
  });

  it("renders leftSlot and rightSlot properly", () => {
    render(
      <Badge
        leftSlot={<span data-testid="badge-left">⭐</span>}
        rightSlot={<span data-testid="badge-right">✕</span>}
        data-testid="badge-with-slots"
      >
        Featured
      </Badge>,
    );

    const badge = screen.getByTestId("badge-with-slots");
    expect(badge.querySelector(".shin-badge-slot-left")).not.toBeNull();
    expect(badge.querySelector(".shin-badge-slot-right")).not.toBeNull();
    expect(screen.getByTestId("badge-left")).toBeDefined();
    expect(screen.getByTestId("badge-right")).toBeDefined();
  });

  it("supports startSlot/endSlot aliases with precedence over leftSlot/rightSlot", () => {
    const { rerender } = render(
      <Badge
        startSlot={<span data-testid="badge-start">S</span>}
        endSlot={<span data-testid="badge-end">E</span>}
        data-testid="badge-logical"
      >
        Featured
      </Badge>,
    );

    let badge = screen.getByTestId("badge-logical");
    expect(badge.querySelector(".shin-badge-slot-left")).not.toBeNull();
    expect(badge.querySelector(".shin-badge-slot-right")).not.toBeNull();
    expect(screen.getByTestId("badge-start")).toBeDefined();
    expect(screen.getByTestId("badge-end")).toBeDefined();

    rerender(
      <Badge
        startSlot={<span data-testid="badge-start">S</span>}
        endSlot={<span data-testid="badge-end">E</span>}
        leftSlot={<span data-testid="badge-legacy-left">L</span>}
        rightSlot={<span data-testid="badge-legacy-right">R</span>}
        data-testid="badge-logical"
      >
        Featured
      </Badge>,
    );

    badge = screen.getByTestId("badge-logical");
    expect(screen.getByTestId("badge-start")).toBeDefined();
    expect(screen.getByTestId("badge-end")).toBeDefined();
    expect(screen.queryByTestId("badge-legacy-left")).toBeNull();
    expect(screen.queryByTestId("badge-legacy-right")).toBeNull();
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <Badge color="accent" data-testid="badge-color">
        Accent
      </Badge>,
    );
    let badge = screen.getByTestId("badge-color");
    expect(badge.getAttribute("data-color")).toBe("accent");
    expect(badge.getAttribute("style")).toBeNull();

    rerender(
      <Badge color="#10b981" data-testid="badge-color">
        Custom
      </Badge>,
    );
    badge = screen.getByTestId("badge-color");
    expect(badge.getAttribute("data-color")).toBe("custom");
    expect(badge.style.getPropertyValue("--shin-c")).toBe("#10b981");
  });

  it("renders soft variant with an intent color", () => {
    render(
      <Badge variant="soft" color="success" data-testid="badge-legacy">
        Success
      </Badge>,
    );
    const badge = screen.getByTestId("badge-legacy");
    expect(badge.getAttribute("data-variant")).toBe("soft");
    expect(badge.getAttribute("data-color")).toBe("success");
  });
});
