import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { RadioGroup, RadioGroupItem } from "../RadioGroup";

describe("RadioGroup (A11y Mutually Exclusive Selection)", () => {
  it("renders radiogroup with options and handles selection change", () => {
    let selectedTheme = "light";
    render(
      <RadioGroup
        defaultValue="light"
        orientation="horizontal"
        density="compact"
        onValueChange={(val) => {
          selectedTheme = val;
        }}
      >
        <RadioGroupItem value="light" label="Light Theme" description="Bright mode" />
        <RadioGroupItem value="dark" label="Dark Theme" />
        <RadioGroupItem value="system" label="System Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup).toBeDefined();
    expect(radiogroup.className).toContain("shin-radio-group");
    expect(radiogroup.getAttribute("data-orientation")).toBe("horizontal");
    expect(radiogroup.getAttribute("data-density")).toBe("compact");

    const desc = screen.getByText("Bright mode");
    expect(desc.className).toContain("shin-radio-description");

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios.length).toBe(3);
    expect(radios[0]?.checked).toBe(true);
    expect(radios[1]?.checked).toBe(false);

    // Click second radio option
    if (radios[1]) {
      fireEvent.click(radios[1]);
      expect(selectedTheme).toBe("dark");
      expect(radios[1].checked).toBe(true);
      expect(radios[0]?.checked).toBe(false);
    }
  });

  it("renders the pill variant with a sliding indicator and radio semantics", () => {
    const { container } = render(
      <RadioGroup variant="pill" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-variant")).toBe("pill");
    expect(radiogroup.getAttribute("data-orientation")).toBe("horizontal");
    expect(radiogroup.getAttribute("aria-orientation")).toBe("horizontal");

    const indicator = container.querySelector(".shin-radio-indicator");
    expect(indicator).not.toBeNull();
    expect(indicator?.getAttribute("aria-hidden")).toBe("true");

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios).toHaveLength(2);
    expect(radios[0]?.checked).toBe(true);

    fireEvent.click(radios[1]!);
    expect(radios[0]?.checked).toBe(false);
    expect(radios[1]?.checked).toBe(true);
  });

  it("respects an explicit orientation for the pill variant", () => {
    render(
      <RadioGroup variant="pill" orientation="vertical" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-orientation")).toBe("vertical");
    expect(radiogroup.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("renders the bordered variant without a sliding indicator", () => {
    const { container } = render(
      <RadioGroup variant="bordered" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-variant")).toBe("bordered");
    expect(radiogroup.getAttribute("data-orientation")).toBe("horizontal");
    expect(container.querySelector(".shin-radio-indicator")).toBeNull();

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios).toHaveLength(2);
    expect(radios[0]?.checked).toBe(true);
  });

  it("respects disabled state on items and group level", () => {
    render(
      <RadioGroup disabled defaultValue="opt1">
        <RadioGroupItem value="opt1" label="Option 1" />
        <RadioGroupItem value="opt2" label="Option 2" />
      </RadioGroup>,
    );

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios[0]?.disabled).toBe(true);
    expect(radios[1]?.disabled).toBe(true);
  });

  it("supports color prop on group and individual items via Intent Channel", () => {
    const { rerender } = render(
      <RadioGroup color="success" defaultValue="opt1">
        <RadioGroupItem value="opt1" label="Option 1" />
        <RadioGroupItem value="opt2" label="Option 2" color="danger" />
      </RadioGroup>,
    );

    let radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-color")).toBe("success");
    expect(radiogroup.getAttribute("style")).toBeNull();

    let item1 = radiogroup.children[0] as HTMLElement;
    expect(item1.getAttribute("data-color")).toBe("success");
    expect(item1.getAttribute("style")).toBeNull();

    let item2 = radiogroup.children[1] as HTMLElement;
    expect(item2.getAttribute("data-color")).toBe("danger");
    expect(item2.getAttribute("style")).toBeNull();

    rerender(
      <RadioGroup color="#10b981" defaultValue="opt1">
        <RadioGroupItem value="opt1" label="Option 1" />
        <RadioGroupItem value="opt2" label="Option 2" color="#ef4444" />
      </RadioGroup>,
    );

    radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-color")).toBe("custom");
    expect(radiogroup.style.getPropertyValue("--shin-c")).toBe("#10b981");

    item1 = radiogroup.children[0] as HTMLElement;
    expect(item1.getAttribute("data-color")).toBe("custom");
    expect(item1.style.getPropertyValue("--shin-c")).toBe("#10b981");

    item2 = radiogroup.children[1] as HTMLElement;
    expect(item2.getAttribute("data-color")).toBe("custom");
    expect(item2.style.getPropertyValue("--shin-c")).toBe("#ef4444");
  });
});
