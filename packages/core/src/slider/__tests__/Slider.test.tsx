import { describe, expect, it } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Slider } from "../Slider";

describe("Slider (Accessible Range Input Primitive)", () => {
  it("renders with label, default value, and handles value change", () => {
    let current = 25;
    render(
      <Slider
        label="Volume"
        defaultValue={25}
        showValue
        onValueChange={(val) => {
          current = val;
        }}
      />,
    );

    const slider = screen.getByRole("slider") as HTMLInputElement;
    expect(slider).toBeDefined();
    expect(slider.value).toBe("25");
    expect(screen.getByText("Volume")).toBeDefined();
    expect(screen.getByText("25")).toBeDefined();

    fireEvent.change(slider, { target: { value: "60" } });
    expect(current).toBe(60);
  });

  it("respects min, max, and disabled props", () => {
    render(<Slider min={10} max={50} defaultValue={30} disabled data-testid="slider-custom" />);

    const slider = screen.getByRole("slider") as HTMLInputElement;
    expect(slider.min).toBe("10");
    expect(slider.max).toBe("50");
    expect(slider.disabled).toBe(true);
  });

  it("supports semantic token color and custom color via Intent Channel", () => {
    const { rerender } = render(
      <Slider defaultValue={40} color="accent" data-testid="slider-test" />,
    );
    let slider = screen.getByTestId("slider-test");
    expect(slider.getAttribute("data-color")).toBe("accent");
    expect(slider.style.getPropertyValue("--shin-c")).toBe("");

    rerender(<Slider defaultValue={40} color="#10b981" data-testid="slider-test" />);
    slider = screen.getByTestId("slider-test");
    expect(slider.getAttribute("data-color")).toBe("custom");
    expect(slider.style.getPropertyValue("--shin-c")).toBe("#10b981");
  });

  it("exposes the formatted value via aria-valuetext", () => {
    render(
      <Slider defaultValue={50} formatValue={(value) => `${value}%`} data-testid="slider-format" />,
    );
    expect(screen.getByTestId("slider-format").getAttribute("aria-valuetext")).toBe("50%");
  });

  it("marks the control invalid from aria-invalid", () => {
    const { container } = render(<Slider aria-invalid="true" />);
    expect(container.querySelector(".shin-slider-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );
    expect(screen.getByRole("slider").getAttribute("aria-invalid")).toBe("true");
  });

  it("wires description and error with aria-describedby, aria-invalid, and role=alert", () => {
    const { container, rerender } = render(
      <Slider label="Volume" description="Adjusts output level" aria-describedby="external-hint" />,
    );
    const slider = screen.getByRole("slider");
    const description = screen.getByText("Adjusts output level");
    expect(slider.getAttribute("aria-describedby")).toBe(`external-hint ${description.id}`);
    expect(slider.getAttribute("aria-invalid")).toBeNull();
    expect(slider.hasAttribute("description")).toBe(false);

    rerender(<Slider label="Volume" description="Adjusts output level" error="Too loud" />);
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Too loud");
    expect(screen.queryByText("Adjusts output level")).toBeNull();
    expect(slider.getAttribute("aria-describedby")).toBe(error.id);
    expect(slider.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-slider-container")?.getAttribute("data-invalid")).toBe(
      "true",
    );
    expect(slider.hasAttribute("error")).toBe(false);
  });

  it("defaults to min when defaultValue is omitted, stays uncontrolled for value={undefined}, and fires onChange", () => {
    let changeEvents = 0;
    let lastValue = -1;
    render(
      <Slider
        min={20}
        max={80}
        onValueChange={(v) => {
          lastValue = v;
        }}
        {...({
          value: undefined,
          onChange: () => {
            changeEvents += 1;
          },
        } as Record<string, unknown>)}
      />,
    );

    const slider = screen.getByRole("slider") as HTMLInputElement;
    expect(slider.value).toBe("20");
    fireEvent.change(slider, { target: { value: "45" } });
    expect(slider.value).toBe("45");
    expect(lastValue).toBe(45);
    expect(changeEvents).toBe(1);
  });

  it("restores defaultValue on native form reset", () => {
    const { container } = render(
      <form>
        <Slider defaultValue={30} />
      </form>,
    );
    const slider = screen.getByRole("slider") as HTMLInputElement;
    fireEvent.change(slider, { target: { value: "70" } });
    expect(slider.value).toBe("70");
    fireEvent.reset(container.querySelector("form")!);
    expect(slider.value).toBe("30");
  });
});
