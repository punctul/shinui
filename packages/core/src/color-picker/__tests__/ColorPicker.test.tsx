import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { ColorPicker } from "../index";

const swatches = [
  { value: "#141414", label: "Graphite" },
  { value: "#f5f5f5", label: "White" },
];

function ControlledPicker({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState("#f5f5f5");
  return (
    <ColorPicker
      label="Stroke"
      value={value}
      onValueChange={setValue}
      swatches={swatches}
      allowCustom
      disabled={disabled}
      name="stroke"
    />
  );
}

describe("<ColorPicker /> Component", () => {
  it("renders a labelled swatch radiogroup, selects presets, and submits only the field name", () => {
    const { container } = render(
      <form>
        <ControlledPicker />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const group = screen.getByRole("group", { name: "Stroke" });
    expect(group).toBeDefined();

    const graphite = screen.getByRole("radio", { name: "Graphite" }) as HTMLInputElement;
    const white = screen.getByRole("radio", { name: "White" }) as HTMLInputElement;
    expect(graphite.name).toBe("stroke");
    expect(white.name).toBe("stroke");
    expect(white.checked).toBe(true);
    expect(container.querySelector('input[type="hidden"]')).toBeNull();

    fireEvent.click(graphite);
    expect(graphite.checked).toBe(true);
    expect(Array.from(new FormData(form).entries())).toEqual([["stroke", "#141414"]]);
  });

  it("updates the value and active state from the custom color input without duplicate form keys", () => {
    const { container } = render(
      <form>
        <ControlledPicker />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const custom = screen.getByLabelText("Custom color") as HTMLInputElement;

    fireEvent.change(custom, { target: { value: "#4f8ae8" } });

    expect(Array.from(new FormData(form).entries())).toEqual([["stroke", "#4f8ae8"]]);
    expect(container.querySelector(".shin-color-picker-custom")?.getAttribute("data-active")).toBe(
      "true",
    );
  });

  it("normalizes rgb() for the native color input", () => {
    render(
      <ColorPicker
        label="Stroke"
        defaultValue="rgb(79, 138, 232)"
        swatches={swatches}
        allowCustom
      />,
    );

    expect((screen.getByLabelText("Custom color") as HTMLInputElement).value).toBe("#4f8ae8");
  });

  it("matches equivalent CSS color formats against the presets", () => {
    render(<ColorPicker label="Stroke" defaultValue="#F5F5F5" swatches={swatches} allowCustom />);

    expect((screen.getByRole("radio", { name: "White" }) as HTMLInputElement).checked).toBe(true);
  });

  it("keeps alpha colors distinct from solid presets and falls back invalid rgb strings", () => {
    const { container } = render(
      <ColorPicker
        label="Stroke"
        defaultValue="rgba(20, 20, 20, 0.2)"
        swatches={swatches}
        allowCustom
      />,
    );

    const graphite = screen.getByRole("radio", { name: "Graphite" }) as HTMLInputElement;
    expect(graphite.checked).toBe(false);
    expect(container.querySelector(".shin-color-picker-custom")?.getAttribute("data-active")).toBe(
      "true",
    );
    expect((screen.getByLabelText("Custom color") as HTMLInputElement).value).toBe("#000000");

    fireEvent.click(graphite);
    expect(graphite.checked).toBe(true);

    render(<ColorPicker label="Fill" value="rgb(255, 100, 50%)" swatches={swatches} allowCustom />);
    expect(
      (
        screen
          .getByRole("group", { name: "Fill" })
          .querySelector('input[type="color"]') as HTMLInputElement
      ).value,
    ).toBe("#000000");
  });

  it("disables every control", () => {
    render(<ControlledPicker disabled />);

    for (const radio of screen.getAllByRole("radio")) {
      expect((radio as HTMLInputElement).disabled).toBe(true);
    }
    expect((screen.getByLabelText("Custom color") as HTMLInputElement).disabled).toBe(true);
  });

  it("omits the custom well unless allowCustom is set", () => {
    render(<ColorPicker label="Stroke" swatches={swatches} />);
    expect(screen.queryByLabelText("Custom color")).toBeNull();
    expect(screen.queryByLabelText("Hex color")).toBeNull();
    expect(screen.queryByLabelText("Alpha")).toBeNull();
  });

  it("round-trips 8-digit alpha, edits with the slider, and preserves alpha on native picks", () => {
    const onValueChange = mock();
    render(
      <ColorPicker
        label="Fill"
        defaultValue="#11223380"
        alpha
        allowCustom
        onValueChange={onValueChange}
      />,
    );

    const hex = screen.getByLabelText("Hex color") as HTMLInputElement;
    const alpha = screen.getByLabelText("Alpha") as HTMLInputElement;
    expect(hex.value).toBe("#11223380");
    expect(alpha.value).toBe("128");
    expect(alpha.getAttribute("aria-valuetext")).toBe("50%");

    fireEvent.change(alpha, { target: { value: "255" } });
    expect(onValueChange).toHaveBeenLastCalledWith("#112233ff");
    expect(hex.value).toBe("#112233ff");

    const native = screen.getByLabelText("Custom color") as HTMLInputElement;
    expect(native.value).toBe("#112233");
    fireEvent.change(native, { target: { value: "#4f8ae8" } });
    expect(onValueChange).toHaveBeenLastCalledWith("#4f8ae8ff");
  });

  it("commits hex input on blur/Enter, accepts #rgb, and reverts invalid/Escape", () => {
    const onValueChange = mock();
    render(
      <ColorPicker label="Fill" defaultValue="#11223380" alpha onValueChange={onValueChange} />,
    );

    const hex = screen.getByLabelText("Hex color") as HTMLInputElement;
    fireEvent.change(hex, { target: { value: "#abc" } });
    fireEvent.blur(hex);
    expect(onValueChange).toHaveBeenLastCalledWith("#aabbccff");
    expect(hex.value).toBe("#aabbccff");

    fireEvent.change(hex, { target: { value: "bogus" } });
    fireEvent.blur(hex);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(hex.value).toBe("#aabbccff");

    fireEvent.change(hex, { target: { value: "#12345678" } });
    fireEvent.keyDown(hex, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("#12345678");

    fireEvent.change(hex, { target: { value: "#ffffff" } });
    fireEvent.keyDown(hex, { key: "Escape" });
    expect(hex.value).toBe("#12345678");
  });

  it("supports hex input without alpha and normalizes swatches in alpha mode", () => {
    const onValueChange = mock();
    const { rerender } = render(
      <ColorPicker
        label="Stroke"
        defaultValue="#11223380"
        hexInput
        onValueChange={onValueChange}
      />,
    );
    const hex = screen.getByLabelText("Hex color") as HTMLInputElement;
    expect(hex.value).toBe("#112233");
    expect(screen.queryByLabelText("Alpha")).toBeNull();

    fireEvent.change(hex, { target: { value: "#abc" } });
    fireEvent.blur(hex);
    expect(onValueChange).toHaveBeenLastCalledWith("#aabbcc");

    rerender(
      <ColorPicker
        label="Stroke"
        defaultValue="#141414"
        alpha
        swatches={swatches}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "White" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#f5f5f5ff");
  });

  it("submits normalized #rrggbbaa in FormData for preset swatches in alpha mode", () => {
    const { container } = render(
      <form>
        <ColorPicker name="fill" label="Fill" alpha swatches={swatches} />
      </form>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "White" }));
    const formData = new FormData(container.querySelector("form")!);
    expect(formData.get("fill")).toBe("#f5f5f5ff");
  });

  it("does not emit onValueChange on read-only hex input focus/blur", () => {
    const onValueChange = mock();
    const { rerender } = render(
      <ColorPicker label="Fill" defaultValue="#F5F5F5" hexInput onValueChange={onValueChange} />,
    );
    const hex = screen.getByLabelText("Hex color") as HTMLInputElement;
    fireEvent.focus(hex);
    fireEvent.blur(hex);
    expect(onValueChange).not.toHaveBeenCalled();

    rerender(
      <ColorPicker label="Fill" defaultValue="#11223380" hexInput onValueChange={onValueChange} />,
    );
    fireEvent.focus(hex);
    fireEvent.blur(hex);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("resets uncontrolled value and clears hex draft on native form reset", () => {
    const { container } = render(
      <form>
        <ColorPicker label="Stroke" defaultValue="#141414" swatches={swatches} hexInput />
      </form>,
    );
    const hex = screen.getByLabelText("Hex color") as HTMLInputElement;
    fireEvent.click(screen.getByRole("radio", { name: "White" }));
    expect(hex.value).toBe("#f5f5f5");
    fireEvent.change(hex, { target: { value: "#abcdef" } });
    expect(hex.value).toBe("#abcdef");

    fireEvent.reset(container.querySelector("form")!);
    expect(hex.value).toBe("#141414");
  });

  it("wires description and error to the fieldset with role=alert and invalid state", () => {
    const { container, rerender } = render(
      <ColorPicker
        label="Stroke"
        description="Choose a stroke color."
        swatches={swatches}
        aria-describedby="external-hint"
      />,
    );
    const fieldset = container.querySelector("fieldset")!;
    const description = screen.getByText("Choose a stroke color.");
    expect(fieldset.getAttribute("aria-describedby")).toBe(`external-hint ${description.id}`);
    expect(fieldset.getAttribute("aria-invalid")).toBeNull();
    expect(fieldset.getAttribute("data-invalid")).toBeNull();

    rerender(
      <ColorPicker
        label="Stroke"
        description="Choose a stroke color."
        error="Color is not allowed"
        swatches={swatches}
      />,
    );
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Color is not allowed");
    expect(screen.queryByText("Choose a stroke color.")).toBeNull();
    expect(fieldset.getAttribute("aria-describedby")).toBe(error.id);
    expect(fieldset.getAttribute("aria-invalid")).toBe("true");
    expect(fieldset.getAttribute("data-invalid")).toBe("true");
  });
});
