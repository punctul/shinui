import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "..";
import { ButtonInteractive } from "../interactive";

describe("Button (Server Component)", () => {
  test("renders standard button element with default solid attributes", () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole("button", { name: "Click me" });
    expect(btn).toBeDefined();
    expect(btn.className).toContain("shin-button");
    expect(btn.getAttribute("data-variant")).toBe("solid");
    expect(btn.getAttribute("data-density")).toBeNull();
  });

  test("renders as an anchor <a> when href is provided", () => {
    render(<Button href="/dashboard">Dashboard</Button>);
    const link = screen.getByRole("link", { name: "Dashboard" });
    expect(link).toBeDefined();
    expect(link.getAttribute("href")).toBe("/dashboard");
    expect(link.className).toContain("shin-button");
    expect(link.getAttribute("data-variant")).toBe("solid");
  });

  test("supports variants and density scales via data attributes", () => {
    const { rerender } = render(
      <Button variant="outline" density="compact">
        Compact Outline
      </Button>,
    );
    let btn = screen.getByRole("button");
    expect(btn.getAttribute("data-variant")).toBe("outline");
    expect(btn.getAttribute("data-density")).toBe("compact");

    rerender(
      <Button variant="solid" color="danger" density="ultra">
        Ultra Destructive
      </Button>,
    );
    btn = screen.getByRole("button");
    expect(btn.getAttribute("data-variant")).toBe("solid");
    expect(btn.getAttribute("data-color")).toBe("danger");
    expect(btn.getAttribute("data-density")).toBe("ultra");
  });

  test("handles disabled and standard button events", () => {
    const handleClick = mock();
    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn.hasAttribute("disabled")).toBe(true);
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  test("renders leftSlot and rightSlot correctly", () => {
    render(
      <Button
        leftSlot={<span data-testid="left-slot">👈</span>}
        rightSlot={<span data-testid="right-slot">👉</span>}
      >
        With Slots
      </Button>,
    );

    const btn = screen.getByRole("button", { name: /With Slots/ });
    expect(btn.querySelector(".shin-button-slot-left")).not.toBeNull();
    expect(btn.querySelector(".shin-button-slot-right")).not.toBeNull();
    expect(screen.getByTestId("left-slot")).toBeDefined();
    expect(screen.getByTestId("right-slot")).toBeDefined();
  });

  test("renders leftSlot and rightSlot in anchor mode", () => {
    render(
      <Button
        href="/link"
        leftSlot={<span data-testid="link-left">🔗</span>}
        rightSlot={<span data-testid="link-right">↗</span>}
      >
        Link With Slots
      </Button>,
    );

    const link = screen.getByRole("link", { name: /Link With Slots/ });
    expect(link.querySelector(".shin-button-slot-left")).not.toBeNull();
    expect(link.querySelector(".shin-button-slot-right")).not.toBeNull();
    expect(screen.getByTestId("link-left")).toBeDefined();
    expect(screen.getByTestId("link-right")).toBeDefined();
  });

  test("supports logical startSlot/endSlot aliases and prefers them over leftSlot/rightSlot", () => {
    const { rerender } = render(
      <Button
        startSlot={<span data-testid="start-slot">S</span>}
        endSlot={<span data-testid="end-slot">E</span>}
      >
        Logical Slots
      </Button>,
    );

    const btn = screen.getByRole("button", { name: /Logical Slots/ });
    expect(btn.querySelector(".shin-button-slot-left")).not.toBeNull();
    expect(btn.querySelector(".shin-button-slot-right")).not.toBeNull();
    expect(screen.getByTestId("start-slot")).toBeDefined();
    expect(screen.getByTestId("end-slot")).toBeDefined();

    rerender(
      <Button
        startSlot={<span data-testid="start-slot">S</span>}
        endSlot={<span data-testid="end-slot">E</span>}
        leftSlot={<span data-testid="legacy-start">L</span>}
        rightSlot={<span data-testid="legacy-end">R</span>}
      >
        Logical Slots
      </Button>,
    );

    expect(screen.getByTestId("start-slot")).toBeDefined();
    expect(screen.getByTestId("end-slot")).toBeDefined();
    expect(screen.queryByTestId("legacy-start")).toBeNull();
    expect(screen.queryByTestId("legacy-end")).toBeNull();
  });

  test("renders iconOnly button with square aspect-ratio attribute and accessible aria-label", () => {
    render(
      <Button iconOnly aria-label="Settings">
        <span data-testid="settings-icon">⚙️</span>
      </Button>,
    );

    const btn = screen.getByRole("button", { name: "Settings" });
    expect(btn.getAttribute("data-icon-only")).toBe("true");
    expect(screen.getByTestId("settings-icon")).toBeDefined();
  });

  test("supports semantic token and custom color via Intent Channel color prop", () => {
    const { rerender } = render(
      <Button color="accent" data-testid="btn-color">
        Accent Button
      </Button>,
    );

    let btn = screen.getByTestId("btn-color");
    expect(btn.getAttribute("data-color")).toBe("accent");
    expect(btn.getAttribute("style")).toBeNull();

    rerender(
      <Button color="#6366f1" data-testid="btn-color">
        Custom Color Button
      </Button>,
    );
    btn = screen.getByTestId("btn-color");
    expect(btn.getAttribute("data-color")).toBe("custom");
    expect(btn.style.getPropertyValue("--shin-c")).toBe("#6366f1");
  });
});

describe("ButtonInteractive (Client Component)", () => {
  test("renders loading state with spinner and accessible aria attributes", () => {
    const handleClick = mock();
    render(
      <ButtonInteractive loading loadingText="Submitting..." onClick={handleClick}>
        Submit
      </ButtonInteractive>,
    );

    const btn = screen.getByRole("button");
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(btn.getAttribute("aria-disabled")).toBe("true");
    expect(btn.hasAttribute("disabled")).toBe(false);
    expect(btn.textContent).toContain("Submitting...");

    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();
  });

  test("preserves button width via hidden label and centered spinner when plain text loads", () => {
    render(<ButtonInteractive loading>Save changes</ButtonInteractive>);
    const btn = screen.getByRole("button");
    const label = btn.querySelector(".shin-button-label[data-hidden='true']");
    const spinner = btn.querySelector(".shin-button-spinner-overlay");
    expect(label?.textContent).toBe("Save changes");
    expect(spinner).not.toBeNull();
  });

  test("swaps leftSlot with spinner when loading is true", () => {
    const { rerender } = render(
      <ButtonInteractive
        loading={false}
        leftSlot={<span data-testid="idle-icon">⚡</span>}
        rightSlot={<span data-testid="right-arrow">➡️</span>}
      >
        Action
      </ButtonInteractive>,
    );

    expect(screen.getByTestId("idle-icon")).toBeDefined();
    expect(screen.getByTestId("right-arrow")).toBeDefined();

    rerender(
      <ButtonInteractive
        loading={true}
        leftSlot={<span data-testid="idle-icon">⚡</span>}
        rightSlot={<span data-testid="right-arrow">➡️</span>}
      >
        Action
      </ButtonInteractive>,
    );

    expect(screen.queryByTestId("idle-icon")).toBeNull();
    expect(screen.getByTestId("right-arrow")).toBeDefined();
    const spinner = screen.getByRole("button").querySelector(".shin-button-spinner");
    expect(spinner).not.toBeNull();
  });

  test("ButtonInteractive in iconOnly mode renders centered spinner when loading", () => {
    const { rerender } = render(
      <ButtonInteractive iconOnly loading={false} aria-label="Refresh">
        <span data-testid="refresh-icon">🔄</span>
      </ButtonInteractive>,
    );

    expect(screen.getByTestId("refresh-icon")).toBeDefined();
    expect(screen.getByRole("button").querySelector(".shin-button-spinner")).toBeNull();

    rerender(
      <ButtonInteractive iconOnly loading={true} aria-label="Refresh">
        <span data-testid="refresh-icon">🔄</span>
      </ButtonInteractive>,
    );

    expect(screen.queryByTestId("refresh-icon")).toBeNull();
    const spinner = screen.getByRole("button").querySelector(".shin-button-spinner");
    expect(spinner).not.toBeNull();
  });

  test("honors startSlot/endSlot aliases and swaps startSlot for the loading spinner", () => {
    const { rerender } = render(
      <ButtonInteractive
        startSlot={<span data-testid="start-icon">⚡</span>}
        endSlot={<span data-testid="end-icon">➡️</span>}
        leftSlot={<span data-testid="legacy-start">L</span>}
        rightSlot={<span data-testid="legacy-end">R</span>}
      >
        Action
      </ButtonInteractive>,
    );

    expect(screen.getByTestId("start-icon")).toBeDefined();
    expect(screen.getByTestId("end-icon")).toBeDefined();
    expect(screen.queryByTestId("legacy-start")).toBeNull();
    expect(screen.queryByTestId("legacy-end")).toBeNull();

    rerender(
      <ButtonInteractive
        loading
        startSlot={<span data-testid="start-icon">⚡</span>}
        endSlot={<span data-testid="end-icon">➡️</span>}
      >
        Action
      </ButtonInteractive>,
    );

    expect(screen.queryByTestId("start-icon")).toBeNull();
    expect(screen.getByTestId("end-icon")).toBeDefined();
    expect(screen.getByRole("button").querySelector(".shin-button-spinner")).not.toBeNull();
  });

  test("triggers ripple effect on click", () => {
    const handleClick = mock();
    render(<ButtonInteractive onClick={handleClick}>Ripple Button</ButtonInteractive>);
    const btn = screen.getByRole("button");

    fireEvent.click(btn, { clientX: 50, clientY: 20 });
    expect(handleClick).toHaveBeenCalledTimes(1);

    const ripple = btn.querySelector(".shin-button-ripple");
    expect(ripple).not.toBeNull();
  });

  test("skips the ripple under prefers-reduced-motion", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    })) as unknown as typeof window.matchMedia;

    try {
      render(<ButtonInteractive>Reduced motion</ButtonInteractive>);
      const btn = screen.getByRole("button", { name: "Reduced motion" });
      fireEvent.click(btn, { clientX: 50, clientY: 20 });
      expect(btn.querySelector(".shin-button-ripple")).toBeNull();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  test("centers ripple on keyboard activation (clientX === 0 && clientY === 0)", () => {
    render(<ButtonInteractive>Keyboard Ripple</ButtonInteractive>);
    const btn = screen.getByRole("button");
    btn.getBoundingClientRect = () =>
      ({
        left: 10,
        top: 20,
        width: 120,
        height: 40,
        right: 130,
        bottom: 60,
        x: 10,
        y: 20,
        toJSON: () => ({}),
      }) as DOMRect;

    fireEvent.click(btn, { clientX: 0, clientY: 0 });
    const ripple = btn.querySelector(".shin-button-ripple") as HTMLElement;
    expect(ripple).not.toBeNull();
    // size = max(120, 40) = 120 -> centered x = 120/2 - 120/2 = 0, y = 40/2 - 120/2 = -40
    expect(ripple.style.left).toBe("0px");
    expect(ripple.style.top).toBe("-40px");
  });
});
