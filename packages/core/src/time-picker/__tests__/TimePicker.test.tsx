import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { TimePicker } from "../index";

describe("<TimePicker /> Component", () => {
  it("renders a labeled native time input with step and bounds", () => {
    render(
      <TimePicker
        label="Start time"
        name="start"
        defaultValue="09:30"
        step={60}
        min="08:00"
        max="17:00"
      />,
    );

    const input = screen.getByLabelText("Start time") as HTMLInputElement;
    expect(input.type).toBe("time");
    expect(input.name).toBe("start");
    expect(input.value).toBe("09:30");
    expect(input.step).toBe("60");
    expect(input.min).toBe("08:00");
    expect(input.max).toBe("17:00");
  });

  it("applies the time picker structural class and density", () => {
    const { container } = render(<TimePicker label="Time" density="compact" />);
    const root = container.querySelector(".shin-time-picker");

    expect(root?.getAttribute("data-density")).toBe("compact");
  });

  it("supports seconds precision", () => {
    render(<TimePicker label="Time" step={1} defaultValue="09:30:45" />);

    const input = screen.getByLabelText("Time") as HTMLInputElement;
    expect(input.value).toBe("09:30:45");
  });
});
