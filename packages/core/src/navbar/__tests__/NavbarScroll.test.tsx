import { afterEach, describe, expect, it } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Navbar } from "../Navbar";

function setScrollY(value: number) {
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    value,
  });
}

const originalScrollY = window.scrollY;

afterEach(() => {
  setScrollY(originalScrollY);
});

describe("Navbar scroll state", () => {
  it("marks a scrolled-down bar hidden and inert", async () => {
    setScrollY(0);
    render(
      <Navbar data-testid="navbar">
        <a href="/docs">Docs</a>
      </Navbar>,
    );

    const navbar = screen.getByTestId("navbar");
    setScrollY(300);
    fireEvent.scroll(window);

    await waitFor(() => expect(navbar.getAttribute("data-hidden")).toBe("true"));
    expect(navbar.hasAttribute("inert")).toBe(true);
  });

  it("stays visible but still reports scrolled elevation when hideOnScroll is disabled", async () => {
    setScrollY(0);
    render(
      <Navbar hideOnScroll={false} data-testid="navbar">
        <a href="/docs">Docs</a>
      </Navbar>,
    );

    const navbar = screen.getByTestId("navbar");
    expect(navbar.getAttribute("data-hidden")).toBeNull();
    expect(navbar.hasAttribute("inert")).toBe(false);

    setScrollY(20);
    fireEvent.scroll(window);

    await waitFor(() => expect(navbar.getAttribute("data-scrolled")).toBe("true"));
    expect(navbar.getAttribute("data-hidden")).toBeNull();
  });
});
