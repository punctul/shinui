import { describe, expect, it, mock, spyOn } from "bun:test";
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
    expect(desc.className).toContain("shin-field-description");
    const lightRadio = screen.getByRole("radio", { name: "Light Theme Bright mode" });
    expect(lightRadio.getAttribute("aria-describedby")).toContain(desc.id);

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

  it("renders the soft variant with a sliding indicator and radio semantics", () => {
    const { container } = render(
      <RadioGroup variant="soft" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-variant")).toBe("soft");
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

  it("respects an explicit orientation for the soft variant", () => {
    render(
      <RadioGroup variant="soft" orientation="vertical" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-orientation")).toBe("vertical");
    expect(radiogroup.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("renders the outline variant without a sliding indicator", () => {
    const { container } = render(
      <RadioGroup variant="outline" defaultValue="compact">
        <RadioGroupItem value="compact" label="Compact" />
        <RadioGroupItem value="default" label="Default" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup");
    expect(radiogroup.getAttribute("data-variant")).toBe("outline");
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

  it("restores the default value on native form reset", () => {
    render(
      <form data-testid="radio-form">
        <RadioGroup defaultValue="opt1" name="choice">
          <RadioGroupItem value="opt1" label="Option 1" />
          <RadioGroupItem value="opt2" label="Option 2" />
        </RadioGroup>
      </form>,
    );

    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    expect(radios[0]?.checked).toBe(true);
    fireEvent.click(radios[1]!);
    expect(radios[1]?.checked).toBe(true);

    fireEvent.reset(screen.getByTestId("radio-form"));
    expect(radios[0]?.checked).toBe(true);
    expect(radios[1]?.checked).toBe(false);
  });

  it("renders group label, description, and error with aria wiring", () => {
    const { container, rerender } = render(
      <RadioGroup label="Theme" description="Choose how the interface looks." required>
        <RadioGroupItem value="light" label="Light" />
        <RadioGroupItem value="dark" label="Dark" />
      </RadioGroup>,
    );

    const radiogroup = screen.getByRole("radiogroup", { name: /Theme/ });
    const label = screen.getByText("Theme");
    const description = screen.getByText("Choose how the interface looks.");
    expect(label.className).toContain("shin-field-label");
    expect(radiogroup.getAttribute("aria-labelledby")).toBe(label.id);
    expect(radiogroup.getAttribute("aria-describedby")).toBe(description.id);
    expect(radiogroup.getAttribute("aria-invalid")).toBeNull();
    expect(radiogroup.hasAttribute("aria-required")).toBe(false);
    expect(container.querySelector(".shin-radio-group-field")).not.toBeNull();

    rerender(
      <RadioGroup
        label="Theme"
        description="Choose how the interface looks."
        error="Pick one"
        aria-labelledby="external-label"
        aria-describedby="external-help"
      >
        <RadioGroupItem value="light" label="Light" />
      </RadioGroup>,
    );
    const updatedGroup = screen.getByRole("radiogroup");
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Pick one");
    expect(screen.queryByText("Choose how the interface looks.")).toBeNull();
    expect(updatedGroup.getAttribute("aria-labelledby")).toBe(`external-label ${label.id}`);
    expect(updatedGroup.getAttribute("aria-describedby")).toBe(`external-help ${error.id}`);
    expect(updatedGroup.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-radio-group-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("keeps the bare radiogroup DOM when group label, description, and error are absent", () => {
    const { container } = render(
      <RadioGroup>
        <RadioGroupItem value="a" label="A" />
      </RadioGroup>,
    );
    expect(container.querySelector(".shin-radio-group-field")).toBeNull();
    expect(container.querySelector(".shin-radio-group")).not.toBeNull();
  });

  it("stays controlled when initialized with value={undefined}", () => {
    const warnSpy = spyOn(console, "warn").mockImplementation(() => {});
    const onValueChange = mock(() => {});
    try {
      render(
        <RadioGroup value={undefined} onValueChange={onValueChange}>
          <RadioGroupItem value="a" label="A" />
          <RadioGroupItem value="b" label="B" />
        </RadioGroup>,
      );

      const radios = screen.getAllByRole("radio") as HTMLInputElement[];
      expect(radios[0]?.checked).toBe(false);
      expect(radios[1]?.checked).toBe(false);

      fireEvent.click(radios[1]!);
      expect(onValueChange).toHaveBeenCalledWith("b");
      // Parent kept value undefined, so the selection must not move internally.
      expect(radios[1]?.checked).toBe(false);
      expect(warnSpy.mock.calls.some((call) => String(call[0]).includes("switching between"))).toBe(
        false,
      );
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("form reset leaves selection undefined when defaultValue is omitted", () => {
    const onValueChange = mock();
    const { container } = render(
      <form>
        <RadioGroup onValueChange={onValueChange}>
          <RadioGroupItem value="" label="Empty" />
          <RadioGroupItem value="a" label="A" />
        </RadioGroup>
      </form>,
    );
    const radios = screen.getAllByRole("radio") as HTMLInputElement[];
    fireEvent.click(radios[1]!);
    expect(radios[1]?.checked).toBe(true);
    onValueChange.mockClear();

    fireEvent.reset(container.querySelector("form")!);
    expect(radios[0]?.checked).toBe(false);
    expect(radios[1]?.checked).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
