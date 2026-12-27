import { describe, expect, mock, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { RangeSlider } from "../RangeSlider";

describe("RangeSlider", () => {
  test("renders two native range inputs with label, values, and formatted readout", () => {
    render(
      <RangeSlider
        label="Price"
        defaultValue={[20, 80]}
        min={0}
        max={100}
        showValue
        formatValue={(value) => `$${value}`}
      />,
    );

    expect(screen.getByRole("group", { name: "Price" })).toBeDefined();
    const sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    const low = sliders[0]!;
    const high = sliders[1]!;
    expect(high.getAttribute("aria-label")).toBe("Maximum value");
    expect(low.value).toBe("20");
    expect(high.value).toBe("80");
    expect(low.getAttribute("aria-valuetext")).toBe("$20");
    expect(high.getAttribute("aria-valuetext")).toBe("$80");
    expect(screen.getByText("$20 – $80")).toBeDefined();
  });

  test("enforces minGap when moving either thumb", () => {
    const onValueChange = mock();
    render(
      <RangeSlider
        label="Budget"
        defaultValue={[20, 60]}
        minGap={10}
        onValueChange={onValueChange}
      />,
    );

    const [low, high] = screen.getAllByRole("slider") as HTMLInputElement[];
    fireEvent.change(low!, { target: { value: "75" } });
    expect(onValueChange).toHaveBeenLastCalledWith([50, 60]);

    fireEvent.change(high!, { target: { value: "5" } });
    expect(onValueChange).toHaveBeenLastCalledWith([50, 60]);
  });

  test("clamps minGap normalization strictly within [min, max] even for degenerate bounds", () => {
    const { rerender } = render(
      <RangeSlider min={0} max={100} minGap={20} defaultValue={[0, 10]} />,
    );
    let sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(Number(sliders[0]!.value)).toBe(0);
    expect(Number(sliders[1]!.value)).toBe(20);

    rerender(<RangeSlider key="high" min={0} max={100} minGap={20} defaultValue={[90, 100]} />);
    sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(Number(sliders[0]!.value)).toBe(80);
    expect(Number(sliders[1]!.value)).toBe(100);

    rerender(<RangeSlider key="same" min={10} max={10} minGap={5} defaultValue={[10, 10]} />);
    sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(Number(sliders[0]!.value)).toBe(10);
    expect(Number(sliders[1]!.value)).toBe(10);
  });

  test("wires minLabel, name, aria-describedby, and data-top to avoid thumb deadlock", () => {
    render(
      <RangeSlider
        min={0}
        max={100}
        defaultValue={[80, 100]}
        name="price"
        minLabel="Min price"
        maxLabel="Max price"
        aria-describedby="price-help"
      />,
    );
    const low = screen.getByLabelText("Min price") as HTMLInputElement;
    const high = screen.getByLabelText("Max price") as HTMLInputElement;
    expect(low.name).toBe("price");
    expect(high.name).toBe("price");
    expect(low.getAttribute("aria-describedby")).toBe("price-help");
    expect(high.getAttribute("aria-describedby")).toBe("price-help");
    expect(low.getAttribute("data-top")).toBe("true");
  });

  test("forwards shared props to both thumbs, exposes aria-label on the group, and renders tooltips", () => {
    const onBlur = mock();
    render(
      <RangeSlider
        aria-label="Price range"
        defaultValue={[20, 80]}
        showValueTooltip
        formatValue={(value) => `$${value}`}
        onBlur={onBlur}
      />,
    );
    expect(screen.getByRole("group", { name: "Price range" })).toBeDefined();
    const sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(sliders[0]?.getAttribute("aria-label")).toBe("Minimum value");
    fireEvent.blur(sliders[1]!);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("$20").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("$80").length).toBeGreaterThanOrEqual(1);
  });

  test("keeps the tooltip visible through keyboard adjustment after a pointer release", () => {
    const { container } = render(
      <RangeSlider label="Price" defaultValue={[20, 80]} showValueTooltip />,
    );
    const low = screen.getAllByRole("slider")[0] as HTMLInputElement;
    const tooltip = container.querySelector(
      '.shin-slider-range-tooltip[data-thumb="min"]',
    ) as HTMLElement;
    expect(tooltip.getAttribute("data-visible")).toBeNull();

    fireEvent.pointerDown(low, { pointerId: 1, button: 0 });
    expect(tooltip.getAttribute("data-visible")).toBe("true");

    fireEvent.focus(low);
    fireEvent.pointerUp(low, { pointerId: 1 });
    expect(tooltip.getAttribute("data-visible")).toBe("true");

    fireEvent.change(low, { target: { value: "30" } });
    expect(tooltip.getAttribute("data-visible")).toBe("true");
    expect(tooltip.textContent).toBe("30");

    fireEvent.blur(low);
    expect(tooltip.getAttribute("data-visible")).toBeNull();
  });

  test("respects min, max, step, and disabled props", () => {
    const { container } = render(
      <RangeSlider min={10} max={50} step={5} defaultValue={[15, 45]} disabled />,
    );
    const sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(sliders).toHaveLength(2);
    expect(sliders[0]!.min).toBe("10");
    expect(sliders[1]!.max).toBe("50");
    expect(sliders[0]!.step).toBe("5");
    expect(sliders.every((slider) => slider.disabled)).toBe(true);
    expect(
      container.querySelector(".shin-range-slider-container")?.getAttribute("data-disabled"),
    ).toBe("true");
  });

  test("wires description and error to both range inputs and sets invalid state", () => {
    const { container, rerender } = render(
      <RangeSlider
        label="Price"
        description="Pick a price range"
        aria-describedby="external-hint"
        defaultValue={[20, 80]}
      />,
    );
    const sliders = screen.getAllByRole("slider") as HTMLInputElement[];
    const description = screen.getByText("Pick a price range");
    const expected = `external-hint ${description.id}`;
    expect(sliders[0]!.getAttribute("aria-describedby")).toBe(expected);
    expect(sliders[1]!.getAttribute("aria-describedby")).toBe(expected);
    expect(sliders[0]!.getAttribute("aria-invalid")).toBeNull();
    expect(sliders[1]!.getAttribute("aria-invalid")).toBeNull();

    rerender(
      <RangeSlider
        label="Price"
        description="Pick a price range"
        error="Range is too wide"
        defaultValue={[20, 80]}
      />,
    );
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Range is too wide");
    expect(screen.queryByText("Pick a price range")).toBeNull();
    expect(sliders[0]!.getAttribute("aria-describedby")).toBe(error.id);
    expect(sliders[1]!.getAttribute("aria-describedby")).toBe(error.id);
    expect(sliders[0]!.getAttribute("aria-invalid")).toBe("true");
    expect(sliders[1]!.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-slider-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );
    expect(sliders[0]!.hasAttribute("error")).toBe(false);
  });

  test("marks range inputs with data-shin-value-type=array and snaps track clicks to step", () => {
    const onValueChange = mock();
    const { container } = render(
      <RangeSlider
        name="bounds"
        min={0}
        max={100}
        step={10}
        defaultValue={[20, 80]}
        onValueChange={onValueChange}
      />,
    );
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type="range"]');
    expect(inputs[0]?.getAttribute("data-shin-value-type")).toBe("array");
    expect(inputs[1]?.getAttribute("data-shin-value-type")).toBe("array");

    const track = container.querySelector<HTMLElement>(".shin-slider-range");
    expect(track).not.toBeNull();
    if (track) {
      track.getBoundingClientRect = () => ({
        left: 0,
        right: 100,
        top: 0,
        bottom: 10,
        width: 100,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => {},
      });
      fireEvent.click(track, { clientX: 27 });
    }
    expect(onValueChange).toHaveBeenLastCalledWith([30, 80]);
  });

  test("breaks stacked-thumb ties by direction, rounds fractional steps, ignores clamped no-ops, and resets", () => {
    const onValueChange = mock();
    const { container, rerender } = render(
      <form>
        <RangeSlider
          min={0}
          max={100}
          step={10}
          minGap={0}
          defaultValue={[50, 50]}
          onValueChange={onValueChange}
        />
      </form>,
    );
    const track = container.querySelector<HTMLElement>(".shin-slider-range")!;
    track.getBoundingClientRect = () =>
      ({ left: 0, right: 100, top: 0, bottom: 10, width: 100, height: 10, x: 0, y: 0 }) as DOMRect;

    fireEvent.click(track, { clientX: 80 });
    expect(onValueChange).toHaveBeenLastCalledWith([50, 80]);

    // Clicking to the right beyond max when already clamped should not emit duplicate calls.
    fireEvent.click(track, { clientX: 80 });
    expect(onValueChange).toHaveBeenCalledTimes(1);

    fireEvent.reset(container.querySelector("form")!);
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type="range"]');
    expect(inputs[0]?.value).toBe("50");
    expect(inputs[1]?.value).toBe("50");

    // Fractional step should not emit IEEE-754 noise.
    const onFrac = mock();
    rerender(
      <RangeSlider min={0} max={1} step={0.1} defaultValue={[0, 1]} onValueChange={onFrac} />,
    );
    const fracTrack = container.querySelector<HTMLElement>(".shin-slider-range")!;
    fracTrack.getBoundingClientRect = () =>
      ({ left: 0, right: 100, top: 0, bottom: 10, width: 100, height: 10, x: 0, y: 0 }) as DOMRect;
    fireEvent.click(fracTrack, { clientX: 30 });
    expect(onFrac).toHaveBeenLastCalledWith([0.3, 1]);
  });
});
