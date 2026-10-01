import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Kbd } from "../Kbd";

describe("Kbd (RSC Keycap Primitive)", () => {
  it("renders semantic kbd element with default density", () => {
    render(<Kbd data-testid="kbd-key">⌘</Kbd>);

    const kbd = screen.getByTestId("kbd-key");
    expect(kbd.tagName.toLowerCase()).toBe("kbd");
    expect(kbd.className).toContain("shin-kbd");
    expect(kbd.getAttribute("data-density")).toBe("default");
    expect(kbd.textContent).toBe("⌘");
  });

  it("supports compact and ultra density scales", () => {
    render(
      <Kbd density="compact" data-testid="kbd-compact">
        Ctrl
      </Kbd>,
    );
    const kbd = screen.getByTestId("kbd-compact");
    expect(kbd.getAttribute("data-density")).toBe("compact");
  });

  it("supports token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <Kbd color="accent" data-testid="kbd-color">
        Enter
      </Kbd>,
    );

    let kbd = screen.getByTestId("kbd-color");
    expect(kbd.getAttribute("data-color")).toBe("accent");
    expect(kbd.getAttribute("style")).toBeNull();

    rerender(
      <Kbd color="#6366f1" data-testid="kbd-color">
        Enter
      </Kbd>,
    );
    kbd = screen.getByTestId("kbd-color");
    expect(kbd.getAttribute("data-color")).toBe("custom");
    expect(kbd.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });
});
