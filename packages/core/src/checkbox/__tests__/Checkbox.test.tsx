import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Checkbox } from "../Checkbox";

describe("Checkbox (Native Accessible Form Control)", () => {
  it("renders with default styling and handles toggle events", () => {
    let checkedVal = false;
    render(
      <Checkbox
        label="Accept terms"
        onCheckedChange={(val) => {
          checkedVal = val;
        }}
      />,
    );

    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox).toBeDefined();
    expect(checkbox.checked).toBe(false);
    expect(screen.getByText("Accept terms")).toBeDefined();

    fireEvent.click(checkbox);
    expect(checkedVal).toBe(true);
  });

  it("supports indeterminate state and sets aria-checked to mixed", () => {
    render(<Checkbox indeterminate label="Select all" />);
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.getAttribute("aria-checked")).toBe("mixed");
    expect(checkbox.indeterminate).toBe(true);
  });

  it("clears mixed state after toggling an uncontrolled indeterminate checkbox", () => {
    render(<Checkbox indeterminate defaultChecked={false} label="Select all" />);
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.getAttribute("aria-checked")).toBe("mixed");

    fireEvent.click(checkbox);

    expect(checkbox.indeterminate).toBe(false);
    expect(checkbox.getAttribute("aria-checked")).toBeNull();
    expect(checkbox.checked).toBe(true);
  });

  it("preserves controlled indeterminate when the parent keeps indeterminate={true}", () => {
    render(
      <Checkbox checked={false} indeterminate onCheckedChange={() => {}} label="Select all" />,
    );
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.getAttribute("aria-checked")).toBe("mixed");
    expect(checkbox.indeterminate).toBe(true);

    fireEvent.click(checkbox);

    expect(checkbox.indeterminate).toBe(true);
    expect(checkbox.getAttribute("aria-checked")).toBe("mixed");
  });

  it("respects disabled state", () => {
    render(<Checkbox disabled label="Disabled option" />);
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.disabled).toBe(true);
  });

  it("renders error state with aria-invalid", () => {
    render(<Checkbox error="Must be accepted" label="Consent" />);
    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Must be accepted");
  });

  it("supports semantic token color and custom color via Intent Channel", () => {
    const { container, rerender } = render(<Checkbox color="success" label="Consent" />);
    let root = container.querySelector(".shin-checkbox-container") as HTMLElement;
    expect(root.getAttribute("data-color")).toBe("success");
    expect(root.getAttribute("style")).toBeNull();

    rerender(<Checkbox color="#8b5cf6" label="Consent" />);
    root = container.querySelector(".shin-checkbox-container") as HTMLElement;
    expect(root.getAttribute("data-color")).toBe("custom");
    expect(root.style.getPropertyValue("--shin-c")).toBe("#8b5cf6");
  });
});
