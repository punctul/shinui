import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Alert, AlertDescription, AlertTitle } from "../Alert";

describe("Alert (RSC Callout Primitive)", () => {
  it("renders with default soft variant and no live-region role", () => {
    render(
      <Alert data-testid="alert-root">
        <AlertTitle>Notice</AlertTitle>
        <AlertDescription>Your account was updated.</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByTestId("alert-root");
    expect(alert.getAttribute("role")).toBeNull();
    expect(alert.className).toContain("shin-alert");
    expect(alert.getAttribute("data-variant")).toBe("soft");
    expect(alert.getAttribute("data-color")).toBe("info");
    expect(screen.getByText("Notice")).toBeDefined();
    expect(screen.getByText("Your account was updated.")).toBeDefined();
  });

  it("renders danger color with alert role when live", () => {
    render(
      <Alert color="danger" live data-testid="alert-danger">
        <AlertTitle>Error Occurred</AlertTitle>
      </Alert>,
    );

    const alert = screen.getByTestId("alert-danger");
    expect(alert.getAttribute("role")).toBe("alert");
    expect(alert.getAttribute("data-variant")).toBe("soft");
    expect(alert.getAttribute("data-color")).toBe("danger");
  });

  it("renders leftSlot and rightSlot properly", () => {
    const { container } = render(
      <Alert
        leftSlot={<span data-testid="custom-icon">⚠️</span>}
        rightSlot={
          <button type="button" data-testid="dismiss-btn">
            ✕
          </button>
        }
      >
        <AlertTitle>With Slots</AlertTitle>
      </Alert>,
    );

    expect(screen.getByTestId("custom-icon")).toBeDefined();
    expect(screen.getByTestId("dismiss-btn")).toBeDefined();
    expect(container.querySelector(".shin-alert-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-alert-slot-right")).not.toBeNull();
  });

  it("supports startSlot/endSlot aliases with precedence over leftSlot/rightSlot", () => {
    const { container, rerender } = render(
      <Alert
        startSlot={<span data-testid="alert-start">S</span>}
        endSlot={<span data-testid="alert-end">E</span>}
      >
        <AlertTitle>Logical Slots</AlertTitle>
      </Alert>,
    );

    expect(screen.getByTestId("alert-start")).toBeDefined();
    expect(screen.getByTestId("alert-end")).toBeDefined();
    expect(container.querySelector(".shin-alert-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-alert-slot-right")).not.toBeNull();

    rerender(
      <Alert
        startSlot={<span data-testid="alert-start">S</span>}
        endSlot={<span data-testid="alert-end">E</span>}
        leftSlot={<span data-testid="alert-legacy-left">L</span>}
        rightSlot={<span data-testid="alert-legacy-right">R</span>}
      >
        <AlertTitle>Logical Slots</AlertTitle>
      </Alert>,
    );

    expect(screen.getByTestId("alert-start")).toBeDefined();
    expect(screen.getByTestId("alert-end")).toBeDefined();
    expect(screen.queryByTestId("alert-legacy-left")).toBeNull();
    expect(screen.queryByTestId("alert-legacy-right")).toBeNull();
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <Alert color="secondary" data-testid="alert-colored">
        <AlertTitle>Custom Tone</AlertTitle>
      </Alert>,
    );
    let alert = screen.getByTestId("alert-colored");
    expect(alert.getAttribute("data-color")).toBe("secondary");
    expect(alert.getAttribute("style")).toBeNull();

    rerender(
      <Alert color="#ef4444" data-testid="alert-colored">
        <AlertTitle>Custom Hex</AlertTitle>
      </Alert>,
    );
    alert = screen.getByTestId("alert-colored");
    expect(alert.getAttribute("data-color")).toBe("custom");
    expect(alert.style.getPropertyValue("--shin-c")).toBe("#ef4444");
  });

  it("assumes an urgent alert only when live and color='danger'", () => {
    render(
      <Alert color="danger" live data-testid="alert-urgent">
        <AlertTitle>Warning Notice</AlertTitle>
      </Alert>,
    );
    const alert = screen.getByTestId("alert-urgent");
    expect(alert.getAttribute("role")).toBe("alert");
  });

  it("uses status for a live non-urgent alert", () => {
    render(
      <Alert color="accent" live data-testid="alert-live">
        <AlertTitle>Saved</AlertTitle>
      </Alert>,
    );
    expect(screen.getByTestId("alert-live").getAttribute("role")).toBe("status");
  });
});
