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

  test("keeps the single label DOM when description and error are absent", () => {
    const { container } = render(<Switch label="Plain" className="custom-switch" />);
    expect(container.querySelector(".shin-switch-field")).toBeNull();
    expect(container.querySelector(".shin-switch.custom-switch")).not.toBeNull();
    expect(screen.getByRole("switch").hasAttribute("aria-describedby")).toBe(false);
  });

  test("wires description below the switch via aria-describedby", () => {
    const { container } = render(
      <Switch
        id="alerts"
        label="Alerts"
        description="Sent to workspace admins."
        className="custom-switch"
      />,
    );
    const switchEl = screen.getByRole("switch", { name: "Alerts" });
    const description = screen.getByText("Sent to workspace admins.");
    expect(switchEl.getAttribute("aria-describedby")).toBe(description.id);
    expect(switchEl.id).toBe("alerts");
    expect(description.id).toBe("alerts-helper");
    expect(switchEl.getAttribute("aria-invalid")).toBeNull();
    expect(switchEl.hasAttribute("description")).toBe(false);

    const wrapper = container.querySelector(".shin-switch-field");
    expect(wrapper?.classList.contains("custom-switch")).toBe(true);
    expect(wrapper?.querySelector(".shin-switch")).not.toBeNull();
  });

  test("renders error with role=alert, hides description, and sets invalid state", () => {
    const { container, rerender } = render(
      <Switch label="Alerts" description="Sent to workspace admins." />,
    );
    const switchEl = screen.getByRole("switch", { name: "Alerts" });

    rerender(
      <Switch label="Alerts" description="Sent to workspace admins." error="Must be enabled" />,
    );
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Must be enabled");
    expect(switchEl.getAttribute("aria-describedby")).toBe(error.id);
    expect(switchEl.getAttribute("aria-invalid")).toBe("true");
    expect(switchEl.hasAttribute("error")).toBe(false);
    expect(screen.queryByText("Sent to workspace admins.")).toBeNull();
    expect(container.querySelector(".shin-switch-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
    expect(container.querySelector(".shin-switch")?.getAttribute("data-invalid")).toBe("true");
  });

  test("blocks changes when readOnly and restores defaultChecked on form reset", () => {
    const onChange = mock();
    const { container } = render(
      <form>
        <Switch label="RO" readOnly defaultChecked onCheckedChange={onChange} />
        <Switch label="Resettable" defaultChecked />
      </form>,
    );
    const ro = screen.getByRole("switch", { name: "RO" }) as HTMLInputElement;
    fireEvent.click(ro);
    expect(ro.checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();

    const resettable = screen.getByRole("switch", { name: "Resettable" }) as HTMLInputElement;
    fireEvent.click(resettable);
    expect(resettable.checked).toBe(false);
    fireEvent.reset(container.querySelector("form")!);
    expect(resettable.checked).toBe(true);
  });
});
