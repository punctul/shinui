import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

  test("stays transparent instead of painting surface-colored edge gradients", () => {
    const css = readFileSync(resolve(import.meta.dirname, "../scroll-area.css"), "utf8");
    expect(css).not.toContain("background-image");
    expect(css).not.toMatch(/background(?:-image)?:[^;]*gradient/);
    expect(css).not.toContain("radial-gradient");
    expect(css).not.toContain("--shin-scroll-area-bg");
    expect(css).toContain("box-shadow");
    expect(css).toContain("animation-timeline: scroll(nearest block)");
    expect(css).toContain("@supports (animation-timeline: scroll())");
    expect(css).toMatch(
      /pointer: fine[\s\S]*data-orientation="horizontal"[\s\S]*scrollbar-color: var\(--shin-border-hover\) transparent/,
    );
  });

  test("adds scroll-driven inline fade affordance for horizontal and both axes", () => {
    const css = readFileSync(resolve(import.meta.dirname, "../scroll-area.css"), "utf8");
    expect(css).toContain("@property --shin-scroll-fade-start");
    expect(css).toContain("@property --shin-scroll-fade-end");
    expect(css).toContain("mask-image: linear-gradient(");
    expect(css).toContain("--shin-scroll-fade-start");
    expect(css).toContain("--shin-scroll-fade-end");
    expect(css).toContain("animation-timeline: scroll(self inline), scroll(self inline)");
    expect(css).toContain("@keyframes shin-scroll-fade-start-in");
    expect(css).toContain("@keyframes shin-scroll-fade-end-out");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*data-orientation="horizontal"[\s\S]*mask-image: none/,
    );
  });
});
