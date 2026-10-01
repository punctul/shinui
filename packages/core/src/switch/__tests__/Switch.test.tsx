import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Switch } from "..";

describe("Switch (Native checkbox with role='switch')", () => {
  test("renders accessible role='switch' with checked state", () => {
    const handleCheckedChange = mock();
    render(
      <Switch
        id="notifications"
        label="Enable Notifications"
        onCheckedChange={handleCheckedChange}
      />,
    );

    const switchEl = screen.getByRole("switch", {
      name: "Enable Notifications",
    });
    expect(switchEl).toBeDefined();
    expect(switchEl.getAttribute("type")).toBe("checkbox");
    expect((switchEl as HTMLInputElement).checked).toBe(false);

    // Toggle switch
    fireEvent.click(switchEl);
    expect(handleCheckedChange).toHaveBeenCalledWith(true);
  });

  test("respects disabled state", () => {
    const handleCheckedChange = mock();
    render(<Switch disabled label="Disabled Switch" onCheckedChange={handleCheckedChange} />);

    const switchEl = screen.getByRole("switch", { name: "Disabled Switch" });
    expect(switchEl.hasAttribute("disabled")).toBe(true);

    fireEvent.click(switchEl);
    expect(handleCheckedChange).not.toHaveBeenCalled();
  });

  test("supports density modes", () => {
    const { container } = render(<Switch density="compact" label="Compact Switch" />);
    const label = container.querySelector(".shin-switch");
    expect(label?.getAttribute("data-density")).toBe("compact");
  });

  test("keeps aria-checked in sync for an uncontrolled switch", () => {
    render(<Switch label="Wi-Fi" />);
    const switchEl = screen.getByRole("switch", {
      name: "Wi-Fi",
    }) as HTMLInputElement;

    expect(switchEl.getAttribute("aria-checked")).toBe("false");
    expect(switchEl.checked).toBe(false);

    fireEvent.click(switchEl);
    expect(switchEl.checked).toBe(true);
    expect(switchEl.getAttribute("aria-checked")).toBe("true");
  });

  test("supports semantic token color and custom color via Intent Channel", () => {
    const { container, rerender } = render(<Switch color="success" label="Success Switch" />);
    let label = container.querySelector(".shin-switch") as HTMLElement;
    expect(label.getAttribute("data-color")).toBe("success");
    expect(label.getAttribute("style")).toBeNull();

    rerender(<Switch color="#f59e0b" label="Custom Switch" />);
    label = container.querySelector(".shin-switch") as HTMLElement;
    expect(label.getAttribute("data-color")).toBe("custom");
    expect(label.style.getPropertyValue("--shin-c")).toBe("#f59e0b");
  });
});
