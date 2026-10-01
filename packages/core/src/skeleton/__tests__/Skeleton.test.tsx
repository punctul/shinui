import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Skeleton } from "../Skeleton";

describe("Skeleton (RSC Shimmer Primitive)", () => {
  it("renders with default classes and shimmer animation", () => {
    render(<Skeleton data-testid="skeleton-root" />);

    const skeleton = screen.getByTestId("skeleton-root");
    expect(skeleton).toBeDefined();
    expect(skeleton.className).toBe("shin-skeleton");
    expect(skeleton.getAttribute("data-variant")).toBe("rectangle");
    expect(skeleton.getAttribute("data-animation")).toBe("shimmer");
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
  });

  it("supports circle variant and custom width and height styles", () => {
    render(<Skeleton variant="circle" width={48} height={48} data-testid="skeleton-circle" />);

    const skeleton = screen.getByTestId("skeleton-circle");
    expect(skeleton.getAttribute("data-variant")).toBe("circle");
    expect(skeleton.style.width).toBe("48px");
    expect(skeleton.style.height).toBe("48px");
  });

  it("supports pulse animation mode", () => {
    render(<Skeleton animation="pulse" data-testid="skeleton-pulse" />);

    const skeleton = screen.getByTestId("skeleton-pulse");
    expect(skeleton.getAttribute("data-animation")).toBe("pulse");
  });
});
