import { describe, expect, it } from "bun:test";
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
  });
});
