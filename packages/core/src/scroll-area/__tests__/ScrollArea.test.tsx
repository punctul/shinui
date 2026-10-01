import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { ScrollArea } from "..";

describe("ScrollArea (Server Component)", () => {
  test("renders a focusable, token-styled viewport with default vertical orientation", () => {
    render(
      <ScrollArea data-testid="scroll-area" style={{ height: 200 }}>
        <p>Scrollable content</p>
      </ScrollArea>,
    );

    const area = screen.getByTestId("scroll-area");
    expect(area.className).toContain("shin-scroll-area");
    expect(area.getAttribute("data-orientation")).toBe("vertical");
    // Keyboard users must be able to scroll (WCAG 2.1.1)
    expect(area.getAttribute("tabindex")).toBe("0");
    expect(screen.getByText("Scrollable content")).toBeDefined();
  });

  test("supports orientations and custom classes", () => {
    const { rerender } = render(
      <ScrollArea data-testid="scroll-area" orientation="horizontal" className="custom-class">
        Content
      </ScrollArea>,
    );

    let area = screen.getByTestId("scroll-area");
    expect(area.getAttribute("data-orientation")).toBe("horizontal");
    expect(area.className).toContain("custom-class");

    rerender(
      <ScrollArea data-testid="scroll-area" orientation="both">
        Content
      </ScrollArea>,
    );
    area = screen.getByTestId("scroll-area");
    expect(area.getAttribute("data-orientation")).toBe("both");
  });
});
