import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { NavLinkActive, NavPathProvider } from "../interactive";
import { Nav, NavLabel, NavLink, NavSection, NavSkipLink } from "../Nav";

describe("Nav (Navigation Landmark)", () => {
  it("renders a nav landmark with orientation", () => {
    render(<Nav aria-label="Docs" orientation="horizontal" data-testid="nav" />);
    const nav = screen.getByTestId("nav");
    expect(nav.tagName).toBe("NAV");
    expect(nav.getAttribute("data-orientation")).toBe("horizontal");
    expect(nav.getAttribute("data-variant")).toBe("ghost");
  });

  it("marks active links with data-active and aria-current", () => {
    render(
      <Nav>
        <NavLink href="/docs" isActive>
          Docs
        </NavLink>
        <NavLink href="/blog">Blog</NavLink>
        <NavLink href="#props" isActive currentWhenActive="location">
          Props
        </NavLink>
      </Nav>,
    );

    const docs = screen.getByText("Docs").closest("a");
    expect(docs?.getAttribute("data-active")).toBe("true");
    expect(docs?.getAttribute("aria-current")).toBe("page");

    const blog = screen.getByText("Blog").closest("a");
    expect(blog?.getAttribute("data-active")).toBeNull();
    expect(blog?.getAttribute("aria-current")).toBeNull();

    const props = screen.getByText("Props").closest("a");
    expect(props?.getAttribute("aria-current")).toBe("location");
  });

  it("render prop keeps nav-link styling and merges caller class once", () => {
    const { container } = render(
      <NavLink href="/docs" className="caller" render={<a href="/docs" className="own" />}>
        Docs
      </NavLink>,
    );

    const link = container.querySelector("a") as HTMLAnchorElement;
    expect(link.className).toContain("shin-nav-link");
    expect(link.className).toContain("own");
    expect(link.className.split(/\s+/).filter((name) => name === "caller")).toHaveLength(1);

    render(
      <NavLink href="/docs" render={(props) => <a {...props} data-testid="fn-nav-link" />}>
        Fn docs
      </NavLink>,
    );
    expect(screen.getByTestId("fn-nav-link").className).toContain("shin-nav-link");
  });

  it("render prop merges onto an arbitrary anchor element", () => {
    render(
      <NavLink href="/x" isActive render={<a data-testid="router-link" href="/x" />}>
        Home
      </NavLink>,
    );
    const link = screen.getByTestId("router-link");
    expect(link.getAttribute("href")).toBe("/x");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(link.className).toContain("shin-nav-link");
    expect(link.textContent).toBe("Home");
  });

  it("applies variant and size data attributes", () => {
    render(<Nav aria-label="Docs" variant="pill" size="sm" data-testid="nav" />);
    const nav = screen.getByTestId("nav");
    expect(nav.getAttribute("data-variant")).toBe("pill");
    expect(nav.getAttribute("data-size")).toBe("sm");
  });

  it("renders sections and labels", () => {
    render(
      <Nav>
        <NavSection>
          <NavLabel>Overview</NavLabel>
          <NavLink href="/intro">Intro</NavLink>
        </NavSection>
      </Nav>,
    );
    expect(screen.getByText("Overview").className).toContain("shin-nav-label");
  });

  it("names link groups for assistive technology", () => {
    render(
      <Nav aria-label="Docs">
        <NavSection label="Overview">
          <NavLabel>Overview</NavLabel>
          <NavLink href="/intro">Intro</NavLink>
        </NavSection>
      </Nav>,
    );

    const group = screen.getByRole("group", { name: "Overview" });
    expect(group.className).toContain("shin-nav-section");
  });

  it("keeps unlabelled sections free of group semantics", () => {
    const { container } = render(<NavSection data-testid="plain" />);
    const section = container.querySelector('[data-testid="plain"]');
    expect(section?.getAttribute("role")).toBeNull();
    expect(section?.getAttribute("aria-label")).toBeNull();
  });

  it("renders a keyboard skip link targeting #main-content by default", () => {
    render(<NavSkipLink />);
    const link = screen.getByRole("link", { name: "Skip to main content" });
    expect(link.getAttribute("href")).toBe("#main-content");
    expect(link.className).toContain("shin-nav-skip-link");
  });
});

describe("NavLinkActive (Router-Driven Active Link)", () => {
  it("resolves active state from the provider pathname", () => {
    render(
      <NavPathProvider pathname="/docs/components/button">
        <NavLinkActive href="/docs" render={<a data-testid="docs" href="/docs" />}>
          Docs
        </NavLinkActive>
        <NavLinkActive
          href="/docs/components/button"
          exact
          render={<a data-testid="exact" href="/docs/components/button" />}
        >
          Button
        </NavLinkActive>
        <NavLinkActive href="/blog" render={<a data-testid="blog" href="/blog" />}>
          Blog
        </NavLinkActive>
      </NavPathProvider>,
    );

    expect(screen.getByTestId("docs").getAttribute("data-active")).toBe("true");
    expect(screen.getByTestId("exact").getAttribute("data-active")).toBe("true");
    expect(screen.getByTestId("blog").getAttribute("data-active")).toBeNull();
  });

  it("supports custom match functions", () => {
    render(
      <NavPathProvider pathname="/docs/hooks/use-scroll">
        <NavLinkActive
          href="/docs/components/button"
          match={(pathname) => pathname.startsWith("/docs/hooks/")}
          render={<a data-testid="section" href="/docs/components/button" />}
        >
          Section
        </NavLinkActive>
      </NavPathProvider>,
    );
    expect(screen.getByTestId("section").getAttribute("data-active")).toBe("true");
  });

  it("does not match sibling prefixes or the root path", () => {
    render(
      <NavPathProvider pathname="/docs-other">
        <NavLinkActive href="/docs" render={<a data-testid="docs" href="/docs" />}>
          Docs
        </NavLinkActive>
        <NavLinkActive href="/" render={<a data-testid="home" href="/" />}>
          Home
        </NavLinkActive>
      </NavPathProvider>,
    );
    expect(screen.getByTestId("docs").getAttribute("data-active")).toBeNull();
    expect(screen.getByTestId("home").getAttribute("data-active")).toBeNull();
  });

  it("throws outside a NavPathProvider", () => {
    expect(() =>
      render(
        <NavLinkActive href="/docs" render={<a data-testid="orphan" href="/docs" />}>
          Docs
        </NavLinkActive>,
      ),
    ).toThrow(/NavPathProvider/);
  });

  it("keeps active state in sync across navigation", () => {
    const { rerender } = render(
      <NavPathProvider pathname="/docs">
        <NavLinkActive href="/docs" render={<a data-testid="docs" href="/docs" />}>
          Docs
        </NavLinkActive>
      </NavPathProvider>,
    );
    expect(screen.getByTestId("docs").getAttribute("data-active")).toBe("true");

    rerender(
      <NavPathProvider pathname="/blog">
        <NavLinkActive href="/docs" render={<a data-testid="docs" href="/docs" />}>
          Docs
        </NavLinkActive>
      </NavPathProvider>,
    );
    expect(screen.getByTestId("docs").getAttribute("data-active")).toBeNull();
  });
});
