import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Progress } from "../Progress";

describe("Progress (RSC Accessible Progressbar)", () => {
  it("renders with role progressbar and correct aria values", () => {
    render(<Progress value={45} max={100} label="Storage" showValue />);

    const bar = screen.getByRole("progressbar");
    expect(bar).toBeDefined();
    expect(bar.getAttribute("aria-valuenow")).toBe("45");
    expect(bar.getAttribute("aria-valuemin")).toBe("0");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(screen.getByText("Storage")).toBeDefined();
    expect(screen.getByText("45%")).toBeDefined();
  });

  it("handles indeterminate mode correctly", () => {
    render(<Progress indeterminate data-testid="progress-indet" />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBeNull();
    expect(bar.getAttribute("data-indeterminate")).toBe("true");
  });

  it("supports a localized indeterminate label", () => {
    render(<Progress indeterminate indeterminateLabel="Đang tải" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("Đang tải");
  });

  it("supports color variants and density scales", () => {
    render(<Progress value={90} variant="danger" density="compact" data-testid="prog-variant" />);

    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("data-variant")).toBe("danger");
    expect(bar.parentElement?.getAttribute("data-density")).toBe("compact");
  });

  it("lets color take precedence over the deprecated variant preset", () => {
    render(<Progress value={50} variant="danger" color="accent" data-testid="prog-precedence" />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("data-color")).toBe("accent");
    expect(bar.getAttribute("data-variant")).toBe("danger");
  });

  it("supports semantic token color and custom color via Intent Channel", () => {
    const { rerender } = render(
      <Progress value={60} color="accent" data-testid="prog-color-token" />,
    );
    let bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("data-color")).toBe("accent");
    expect(bar.style.getPropertyValue("--shin-c")).toBe("");

    rerender(<Progress value={60} color="#6366f1" data-testid="prog-color-custom" />);
    bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("data-color")).toBe("custom");
    expect(bar.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });

  it("preserves fractional aria-valuenow values for normalized ranges", () => {
    render(<Progress value={0.4} max={1} />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("0.4");
    expect(bar.getAttribute("aria-valuetext")).toBe("40%");
  });
});
