import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Navbar, NavbarInner } from "../Navbar";

describe("Navbar (Sticky Scroll-Hide Bar)", () => {
  it("renders a header landmark without hidden state at rest", () => {
    render(
      <Navbar data-testid="navbar">
        <div>brand</div>
      </Navbar>,
    );

    const navbar = screen.getByTestId("navbar");
    expect(navbar.tagName).toBe("HEADER");
    expect(navbar.className).toContain("shin-navbar");
    expect(navbar.getAttribute("data-hidden")).toBeNull();
    expect(navbar.getAttribute("inert")).toBeNull();
  });

  it("can disable scroll-hide", () => {
    render(
      <Navbar hideOnScroll={false} data-testid="navbar">
        <div>brand</div>
      </Navbar>,
    );
    expect(screen.getByTestId("navbar").getAttribute("data-hidden")).toBeNull();
  });

  it("exposes surface variants and a tokenized content rail", () => {
    render(
      <Navbar variant="blur" data-testid="navbar">
        <NavbarInner data-testid="inner">content</NavbarInner>
      </Navbar>,
    );

    expect(screen.getByTestId("navbar").getAttribute("data-variant")).toBe("blur");
    expect(screen.getByTestId("inner").className).toContain("shin-navbar-inner");
  });

  it("supports the ghost variant", () => {
    render(
      <Navbar variant="ghost" data-testid="navbar-ghost">
        <div>brand</div>
      </Navbar>,
    );
    expect(screen.getByTestId("navbar-ghost").getAttribute("data-variant")).toBe("ghost");
  });
});
