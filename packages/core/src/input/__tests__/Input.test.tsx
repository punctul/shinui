import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Input } from "..";

describe("Input", () => {
  test("renders text input with label and helper text", () => {
    const handleChange = mock();
    render(
      <Input
        label="Email Address"
        placeholder="you@example.com"
        helperText="We'll never share your email."
        onChange={handleChange}
      />,
    );

    const input = screen.getByPlaceholderText("you@example.com");
    expect(input).toBeDefined();

    const helper = screen.getByText("We'll never share your email.");
    expect(input.getAttribute("aria-describedby")).toContain(helper.id);

    fireEvent.change(input, { target: { value: "test@shinui.dev" } });
    expect(handleChange).toHaveBeenCalled();
  });

  test("displays error and sets aria-invalid attribute", () => {
    const { container } = render(<Input label="Username" error="Username already taken" />);

    const input = screen.getByLabelText("Username");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-input-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );

    const errorMsg = screen.getByRole("alert");
    expect(errorMsg.textContent).toBe("Username already taken");
    expect(input.getAttribute("aria-describedby")).toContain(errorMsg.id);
  });

  test("renders left and right slots", () => {
    const { container } = render(
      <Input
        label="Search"
        leftSlot={<span data-testid="search-icon">🔍</span>}
        rightSlot={<span data-testid="clear-icon">✖</span>}
      />,
    );

    expect(screen.getByTestId("search-icon")).toBeDefined();
    expect(screen.getByTestId("clear-icon")).toBeDefined();
    expect(container.querySelector(".shin-input-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-input-slot-right")).not.toBeNull();
  });

  test("supports startSlot/endSlot aliases and prefers them over leftSlot/rightSlot", () => {
    const { container, rerender } = render(
      <Input
        label="Search"
        startSlot={<span data-testid="start-icon">S</span>}
        endSlot={<span data-testid="end-icon">E</span>}
      />,
    );

    expect(screen.getByTestId("start-icon")).toBeDefined();
    expect(screen.getByTestId("end-icon")).toBeDefined();
    expect(container.querySelector(".shin-input-slot-left")).not.toBeNull();
    expect(container.querySelector(".shin-input-slot-right")).not.toBeNull();

    rerender(
      <Input
        label="Search"
        startSlot={<span data-testid="start-icon">S</span>}
        endSlot={<span data-testid="end-icon">E</span>}
        leftSlot={<span data-testid="legacy-start">L</span>}
        rightSlot={<span data-testid="legacy-end">R</span>}
      />,
    );

    expect(screen.getByTestId("start-icon")).toBeDefined();
    expect(screen.getByTestId("end-icon")).toBeDefined();
    expect(screen.queryByTestId("legacy-start")).toBeNull();
    expect(screen.queryByTestId("legacy-end")).toBeNull();
  });

  test("supports variants and density scales", () => {
    const { container, rerender } = render(<Input label="Variant Test" variant="filled" />);

    const wrapper = container.querySelector(".shin-input-wrapper");
    expect(wrapper?.getAttribute("data-variant")).toBe("filled");

    let containerEl = container.querySelector(".shin-input-container");
    expect(containerEl?.getAttribute("data-density")).toBeNull();

    rerender(<Input label="Variant Test" variant="filled" density="ultra" />);
    containerEl = container.querySelector(".shin-input-container");
    expect(containerEl?.getAttribute("data-density")).toBe("ultra");
  });

  test("wires description to aria-describedby and keeps helperText as an alias", () => {
    const { rerender } = render(<Input label="Email" description="Use your work address." />);
    const input = screen.getByLabelText("Email");
    const description = screen.getByText("Use your work address.");
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
    expect(input.hasAttribute("description")).toBe(false);

    rerender(<Input label="Email" helperText="Legacy hint" />);
    const helper = screen.getByText("Legacy hint");
    expect(input.getAttribute("aria-describedby")).toContain(helper.id);
  });

  test("prefers description over helperText and error over description", () => {
    const { rerender } = render(
      <Input label="Email" description="Canonical hint" helperText="Deprecated hint" />,
    );
    const input = screen.getByLabelText("Email");
    expect(screen.getByText("Canonical hint")).toBeDefined();
    expect(screen.queryByText("Deprecated hint")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toContain(screen.getByText("Canonical hint").id);

    rerender(<Input label="Email" description="Canonical hint" error="Invalid email" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Invalid email");
    expect(screen.queryByText("Canonical hint")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe(error.id);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });
});
