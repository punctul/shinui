import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Separator } from "../Separator";

describe("Separator (RSC Divider Primitive)", () => {
  it("renders semantic hr when horizontal without label", () => {
    const { container } = render(<Separator />);
    const hr = container.querySelector("hr");
    expect(hr).toBeDefined();
    expect(hr?.getAttribute("data-orientation")).toBe("horizontal");
    expect(hr?.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders vertical separator with correct role and aria-orientation", () => {
    render(<Separator orientation="vertical" decorative={false} data-testid="sep-v" />);
    const sep = screen.getByTestId("sep-v");
    expect(sep.getAttribute("role")).toBe("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("vertical");
    expect(sep.getAttribute("data-orientation")).toBe("vertical");
  });

  it("renders middle label with text slot", () => {
    render(<Separator label="OR" data-testid="sep-label" />);
    const sep = screen.getByTestId("sep-label");
    expect(sep.getAttribute("data-has-label")).toBe("true");
    expect(screen.getByText("OR")).toBeDefined();
  });
});
