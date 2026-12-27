import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { ScrollProgress } from "../ScrollProgress";

describe("ScrollProgress (Reading Progress Bar)", () => {
  it("renders an accessible progressbar starting at zero", () => {
    render(<ScrollProgress data-testid="progress" />);

    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-label")).toBe("Reading progress");
    expect(bar.getAttribute("aria-valuenow")).toBe("0");
    expect(bar.getAttribute("data-visible")).toBeNull();
    expect(bar.style.transform).toBe("scaleX(0)");
  });

  it("applies a custom height", () => {
    render(<ScrollProgress height={4} data-testid="progress" />);
    expect(screen.getByRole("progressbar").style.height).toBe("4px");
  });

  it("supports a custom label, absolute positioning, and a target container", () => {
    const target = document.createElement("div");
    const ref = { current: target };
    render(<ScrollProgress label="Lesson progress" position="absolute" targetRef={ref} />);

    const bar = screen.getByRole("progressbar", { name: "Lesson progress" });
    expect(bar.getAttribute("data-position")).toBe("absolute");
    expect(bar.getAttribute("aria-valuetext")).toBe("0%");
  });

  it("gates the native scroll-timeline animation behind @supports", () => {
    const css = readFileSync(
      resolve(import.meta.dirname, "../scroll-progress.css"),
      "utf-8",
    ).replace(/\s+/g, " ");
    expect(css).toContain(
      '@supports (animation-timeline: scroll()) { .shin-scroll-progress[data-native="true"] { opacity: 1;',
    );
    expect(css).toContain("animation-timeline: scroll(root block);");
  });
});
