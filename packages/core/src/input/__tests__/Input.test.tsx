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

  test("supports variants and density scales", () => {
    const { container } = render(<Input label="Variant Test" variant="filled" density="ultra" />);

    const wrapper = container.querySelector(".shin-input-wrapper");
    expect(wrapper?.getAttribute("data-variant")).toBe("filled");

    const containerEl = container.querySelector(".shin-input-container");
    expect(containerEl?.getAttribute("data-density")).toBe("ultra");
  });
});
