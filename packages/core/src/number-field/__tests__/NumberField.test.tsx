import { describe, expect, it, mock, spyOn } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { NumberField } from "..";

describe("NumberField", () => {
  it("renders the label and formatted initial value", () => {
    render(<NumberField label="Amount" defaultValue={1234.5} locale="en-US" />);

    const input = screen.getByRole("spinbutton", { name: "Amount" }) as HTMLInputElement;
    expect(input.value).toBe("1,234.5");
    expect(input.getAttribute("inputmode")).toBe("decimal");
    expect(input.getAttribute("aria-valuenow")).toBe("1234.5");
    expect(input.getAttribute("aria-valuetext")).toBe("1,234.5");
  });

  it("accepts non-Latin numeral systems for the configured locale", () => {
    const onValueChange = mock();
    render(<NumberField label="Arabic" locale="ar-EG" onValueChange={onValueChange} />);

    const input = screen.getByRole("spinbutton", { name: "Arabic" });
    fireEvent.focus(input);
    fireEvent.change(input, {
      target: { value: new Intl.NumberFormat("ar-EG").format(123) },
    });

    expect(onValueChange).toHaveBeenLastCalledWith(123);
  });

  it("falls back to plain formatting for invalid Intl options", () => {
    expect(() =>
      render(
        <NumberField
          label="Broken"
          locale="not a locale"
          format={{ style: "currency", currency: "NOPE" }}
          defaultValue={12}
        />,
      ),
    ).not.toThrow();

    const input = screen.getByRole("spinbutton", { name: "Broken" }) as HTMLInputElement;
    expect(input.value).toBe("12");
  });

  it("parses typed digits and reports the numeric value", () => {
    const onValueChange = mock();
    render(<NumberField label="Quantity" locale="en-US" onValueChange={onValueChange} />);

    const input = screen.getByRole("spinbutton", { name: "Quantity" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1,250" } });

    expect(onValueChange).toHaveBeenLastCalledWith(1250);
    expect((input as HTMLInputElement).value).toBe("1,250");
  });

  it("steps with arrow keys and stepper buttons, clamping at min and max", () => {
    const onValueChange = mock();
    render(
      <NumberField label="Seats" defaultValue={5} min={4} max={6} onValueChange={onValueChange} />,
    );

    const input = screen.getByRole("spinbutton", { name: "Seats" });
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    expect((input as HTMLInputElement).value).toBe("6");

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onValueChange).toHaveBeenCalledTimes(1);

    const increment = screen.getByRole("button", { name: "Increment" }) as HTMLButtonElement;
    expect(increment.disabled).toBe(true);

    const decrement = screen.getByRole("button", { name: "Decrement" }) as HTMLButtonElement;
    fireEvent.click(decrement);
    expect(onValueChange).toHaveBeenLastCalledWith(5);

    fireEvent.click(decrement);
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(decrement.disabled).toBe(true);

    fireEvent.click(decrement);
    expect(onValueChange).toHaveBeenCalledTimes(3);
  });

  it("renders mixed state with placeholder and no value, and ignores focus/blur/step", () => {
    const onValueChange = mock();
    render(
      <NumberField
        label="X"
        defaultValue={12}
        mixed
        mixedLabel="Hỗn hợp"
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("spinbutton", { name: "X" }) as HTMLInputElement;
    expect(input.value).toBe("");
    expect(input.placeholder).toBe("Hỗn hợp");
    expect(input.getAttribute("aria-valuenow")).toBeNull();
    expect(input.getAttribute("aria-valuetext")).toBe("Hỗn hợp");
    expect(input.getAttribute("data-mixed")).toBe("true");
    expect((screen.getByRole("button", { name: "Increment" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByRole("button", { name: "Decrement" }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.blur(input);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "7" } });
    expect(onValueChange).toHaveBeenLastCalledWith(7);
    expect(input.getAttribute("data-mixed")).toBeNull();

    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.blur(input);
    expect((input as HTMLInputElement).value).toBe("7");
  });

  it("resets the mixed placeholder when the mixed prop toggles again", () => {
    const onValueChange = mock();
    const { rerender } = render(
      <NumberField label="Y" mixed value={3} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("spinbutton", { name: "Y" }) as HTMLInputElement;
    expect(input.placeholder).toBe("Mixed");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "9" } });
    expect(onValueChange).toHaveBeenLastCalledWith(9);

    rerender(<NumberField label="Y" mixed={false} value={9} onValueChange={onValueChange} />);
    expect((screen.getByRole("spinbutton", { name: "Y" }) as HTMLInputElement).value).toBe("9");

    rerender(<NumberField label="Y" mixed value={9} onValueChange={onValueChange} />);
    const mixedAgain = screen.getByRole("spinbutton", { name: "Y" }) as HTMLInputElement;
    expect(mixedAgain.value).toBe("");
    expect(mixedAgain.placeholder).toBe("Mixed");
  });

  it("emits onValueChange when exiting mixed state with the same underlying value", () => {
    const onValueChange = mock();
    render(<NumberField label="X" mixed value={3} onValueChange={onValueChange} />);
    const input = screen.getByRole("spinbutton", { name: "X" }) as HTMLInputElement;

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "3" } });
    expect(onValueChange).toHaveBeenCalledWith(3);
  });

  it("steps decimal values without binary float noise", () => {
    const onValueChange = mock();
    render(
      <NumberField label="Ratio" defaultValue={0.2} step={0.1} onValueChange={onValueChange} />,
    );

    const input = screen.getByRole("spinbutton", { name: "Ratio" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: "ArrowUp" });

    expect(onValueChange).toHaveBeenLastCalledWith(0.3);
    expect(input.value).toBe("0.3");
  });

  it("parses percent-formatted input back to a ratio", () => {
    const onValueChange = mock();
    render(
      <NumberField
        label="Rate"
        locale="en-US"
        format={{ style: "percent", maximumFractionDigits: 1 }}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("spinbutton", { name: "Rate" });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "25%" } });

    expect(onValueChange).toHaveBeenLastCalledWith(0.25);
  });

  it("clamps the parsed value on blur when below the minimum", () => {
    const onValueChange = mock();
    render(
      <NumberField label="Port" defaultValue={5} min={10} max={20} onValueChange={onValueChange} />,
    );

    const input = screen.getByRole("spinbutton", { name: "Port" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.blur(input);

    expect(onValueChange).toHaveBeenLastCalledWith(10);
    expect(input.value).toBe("10");
  });

  it("handles invalid text without crashing", () => {
    const onValueChange = mock();
    render(<NumberField label="Budget" defaultValue={5} onValueChange={onValueChange} />);

    const input = screen.getByRole("spinbutton", { name: "Budget" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "not a number" } });
    expect(onValueChange).toHaveBeenLastCalledWith(null);

    fireEvent.blur(input);
    expect(input.value).toBe("");
  });

  it("mirrors an external controlled value change while focused", () => {
    const onValueChange = mock();
    const { rerender } = render(
      <NumberField label="Amount" value={5} onValueChange={onValueChange} locale="en-US" />,
    );

    const input = screen.getByRole("spinbutton", { name: "Amount" }) as HTMLInputElement;
    fireEvent.focus(input);
    expect(input.value).toBe("5");

    rerender(
      <NumberField label="Amount" value={10} onValueChange={onValueChange} locale="en-US" />,
    );
    expect(input.value).toBe("10");

    fireEvent.blur(input);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input.value).toBe("10");
  });

  it("mirrors an external controlled value change while focused under StrictMode", () => {
    const onValueChange = mock();
    const { rerender } = render(
      <StrictMode>
        <NumberField label="Amount" value={5} onValueChange={onValueChange} locale="en-US" />
      </StrictMode>,
    );

    const input = screen.getByRole("spinbutton", { name: "Amount" }) as HTMLInputElement;
    fireEvent.focus(input);
    expect(input.value).toBe("5");

    rerender(
      <StrictMode>
        <NumberField label="Amount" value={10} onValueChange={onValueChange} locale="en-US" />
      </StrictMode>,
    );
    expect(input.value).toBe("10");
  });

  it("respects the disabled state", () => {
    render(<NumberField label="Locked" defaultValue={2} disabled />);

    const input = screen.getByRole("spinbutton", { name: "Locked" }) as HTMLInputElement;
    expect(input.disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Increment" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("renders a deterministic en-US fallback during SSR when only format is provided", () => {
    const RealNumberFormat = Intl.NumberFormat;
    const spy = spyOn(Intl, "NumberFormat").mockImplementation(
      ((locale?: string | Intl.Locale, options?: Intl.NumberFormatOptions) =>
        new RealNumberFormat(locale ?? "de-DE", options)) as unknown as typeof Intl.NumberFormat,
    );
    try {
      const html = renderToString(
        <NumberField
          label="Price"
          defaultValue={1234.5}
          format={{ style: "currency", currency: "USD" }}
        />,
      );
      expect(html).toContain("$1,234.50");
      expect(html).not.toContain("1.234,50");
    } finally {
      spy.mockRestore();
    }
  });

  it("blocks stepping and arrow keys when readOnly is set", () => {
    const onValueChange = mock();
    render(<NumberField label="Count" defaultValue={5} readOnly onValueChange={onValueChange} />);

    const input = screen.getByRole("spinbutton", { name: "Count" }) as HTMLInputElement;
    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.click(screen.getByRole("button", { name: "Increment" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(input.value).toBe("5");
  });

  it("wires description with error precedence", () => {
    const { rerender } = render(<NumberField label="Amount" description="Whole dollars only" />);
    const input = screen.getByRole("spinbutton", { name: "Amount" });
    const description = screen.getByText("Whole dollars only");
    expect(input.getAttribute("aria-describedby")).toContain(description.id);

    rerender(<NumberField label="Amount" description="Whole dollars only" error="Out of range" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Out of range");
    expect(input.getAttribute("aria-describedby")).toBe(error.id);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByText("Whole dollars only")).toBeNull();
  });

  it("restores formatted defaultValue on form reset even when focused", () => {
    const { container } = render(
      <form>
        <NumberField label="Qty" defaultValue={42} />
      </form>,
    );
    const input = screen.getByRole("spinbutton", { name: "Qty" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "42abc" } });
    fireEvent.reset(container.querySelector("form")!);
    expect(input.value).toBe("42");
  });
});

describe("NumberField submission and locale", () => {
  it("keeps a decimal value on focus+blur in a comma-decimal runtime locale", async () => {
    const NativeFormat = Intl.NumberFormat;
    const spy = spyOn(Intl, "NumberFormat").mockImplementation(
      ((locale?: string, options?: Intl.NumberFormatOptions) =>
        new NativeFormat(locale ?? "vi-VN", options)) as typeof Intl.NumberFormat,
    );
    try {
      // Fresh module instance: the locale syntax cache is module-level.
      const path = "../NumberField?comma";
      const { NumberField: Fresh } = (await import(path)) as typeof import("../NumberField");
      const onValueChange = mock();
      render(<Fresh label="Weight" defaultValue={1.5} onValueChange={onValueChange} />);
      const input = screen.getByRole("spinbutton", { name: "Weight" }) as HTMLInputElement;
      fireEvent.focus(input);
      expect(input.value).toBe("1,5");
      fireEvent.blur(input);
      expect(onValueChange).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
    }
  });

  it("submits the raw number, not the formatted text", () => {
    const { container } = render(
      <form>
        <NumberField
          aria-label="Price"
          name="price"
          locale="en-US"
          format={{ style: "currency", currency: "USD" }}
          defaultValue={1234.5}
        />
      </form>,
    );
    const data = new FormData(container.querySelector("form") as HTMLFormElement);
    expect(data.getAll("price")).toEqual(["1234.5"]);
  });
});
