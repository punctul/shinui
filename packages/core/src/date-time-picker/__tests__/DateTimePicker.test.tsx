import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { DateTimePicker } from "../index";

describe("<DateTimePicker /> Component", () => {
  it("renders the trigger placeholder and opens a calendar plus time field", () => {
    render(<DateTimePicker placeholder="Pick a slot..." />);

    const trigger = screen.getByRole("button", { name: /Pick a slot/i });
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByRole("grid")).toBeDefined();
    expect((screen.getByLabelText("Time") as HTMLInputElement).type).toBe("time");
  });

  it("forwards the variant skin to the trigger surface", () => {
    render(<DateTimePicker variant="filled" placeholder="Pick a slot..." />);
    expect(screen.getByRole("button", { name: /Pick a slot/i }).getAttribute("data-variant")).toBe(
      "filled",
    );
  });

  it("forwards the variant skin to the popup time field", () => {
    render(<DateTimePicker variant="flush" placeholder="Pick a slot..." />);
    fireEvent.click(screen.getByRole("button", { name: /Pick a slot/i }));
    const timeInput = screen.getByLabelText("Time");
    expect(timeInput.closest(".shin-input-wrapper")?.getAttribute("data-variant")).toBe("flush");
  });

  it("render element with its own children keeps them and skips default content", () => {
    render(
      <DateTimePicker
        render={
          <button type="button" data-testid="custom-datetime-trigger">
            Own slot
          </button>
        }
      />,
    );

    const trigger = screen.getByTestId("custom-datetime-trigger");
    expect(trigger.textContent).toBe("Own slot");
    expect(trigger.querySelector(".shin-date-picker-icon")).toBeNull();
  });

  it("selects a day with the default time and keeps the popup open until Done", async () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker defaultTime={{ hours: 9, minutes: 30 }} onValueChange={onValueChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Select date and time/i }));
    fireEvent.click(screen.getByText("15"));

    expect(onValueChange).toHaveBeenCalled();
    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getHours()).toBe(9);
    expect(next.getMinutes()).toBe(30);
    expect(screen.getByRole("dialog")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.getByRole("dialog", { hidden: true }).getAttribute("data-state")).toBe("closed");
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    expect(screen.queryByRole("dialog", { hidden: true })).toBeNull();
  });

  it("preserves the selected time when the day changes", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker defaultValue={new Date(2025, 5, 15, 14, 45)} onValueChange={onValueChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Jun 15, 2025/ }));
    fireEvent.click(screen.getByText("20"));

    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getDate()).toBe(20);
    expect(next.getHours()).toBe(14);
    expect(next.getMinutes()).toBe(45);
  });

  it("applies a pending time when the first day is selected", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(<DateTimePicker defaultTime={{ hours: 9, minutes: 0 }} onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("button", { name: /Select date and time/i }));
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "14:30" } });

    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("15"));

    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getHours()).toBe(14);
    expect(next.getMinutes()).toBe(30);
  });

  it("updates the selected date when the time changes", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker defaultValue={new Date(2025, 5, 15, 9, 0)} onValueChange={onValueChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Jun 15, 2025/ }));
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "14:30" } });

    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getFullYear()).toBe(2025);
    expect(next.getMonth()).toBe(5);
    expect(next.getDate()).toBe(15);
    expect(next.getHours()).toBe(14);
    expect(next.getMinutes()).toBe(30);
  });

  it("writes local datetime values into the hidden form input", () => {
    const { container } = render(
      <DateTimePicker name="startsAt" defaultValue={new Date(2025, 5, 15, 14, 30, 45)} />,
    );

    const input = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="startsAt"]',
    );
    expect(input?.value).toBe("2025-06-15T14:30");
  });

  it("includes seconds in the hidden input and time field when step < 60", () => {
    const { container } = render(
      <DateTimePicker name="startsAt" step={1} defaultValue={new Date(2025, 5, 15, 14, 30, 45)} />,
    );

    const input = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="startsAt"]',
    );
    expect(input?.value).toBe("2025-06-15T14:30:45");

    fireEvent.click(screen.getByRole("button", { name: /Jun 15, 2025/ }));
    expect((screen.getByLabelText("Time") as HTMLInputElement).value).toBe("14:30:45");
  });

  it("clamps the time to minDate when selecting the boundary day", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker
        defaultValue={new Date(2025, 5, 1, 8, 0)}
        minDate={new Date(2025, 5, 1, 9, 0)}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Jun 1, 2025/ }));
    fireEvent.click(screen.getByRole("gridcell", { name: /June 1, 2025/ }));

    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getHours()).toBe(9);
    expect(next.getMinutes()).toBe(0);
  });

  it("clamps the time to maxDate when selecting the boundary day", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker
        defaultValue={new Date(2025, 5, 30, 18, 0)}
        maxDate={new Date(2025, 5, 30, 17, 0)}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Jun 30, 2025/ }));
    fireEvent.click(screen.getByRole("gridcell", { name: /June 30, 2025/ }));

    const next = onValueChange.mock.calls[0]?.[0] as Date;
    expect(next.getHours()).toBe(17);
    expect(next.getMinutes()).toBe(0);
  });

  it("clears the selected date and time", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    render(
      <DateTimePicker defaultValue={new Date(2025, 5, 15, 9, 0)} onValueChange={onValueChange} />,
    );

    fireEvent.click(screen.getByLabelText("Clear date and time"));
    expect(onValueChange).toHaveBeenCalledWith(undefined);
  });

  it("clears the display when a controlled value becomes undefined", () => {
    const { rerender } = render(<DateTimePicker value={new Date(2025, 5, 15, 9, 0)} />);

    expect(screen.getByText(/Jun 15, 2025/)).toBeDefined();

    rerender(<DateTimePicker value={undefined} />);
    expect(screen.getByText("Select date and time...")).toBeDefined();
    expect(screen.queryByText(/Jun 15, 2025/)).toBeNull();
  });

  it("formats the trigger in the selected calendar system", () => {
    render(
      <DateTimePicker
        calendar="buddhist"
        locale="en-US"
        defaultValue={new Date(2020, 0, 1, 9, 0)}
      />,
    );

    expect(screen.getByText(/2563/)).toBeDefined();
  });

  it("stays controlled from value={undefined}, clamps fractional step, disables hidden input, and forwards aria-labelledby", () => {
    const onValueChange = mock((_date: Date | undefined) => {});
    const { rerender, container } = render(
      <>
        <span id="dtp-label">Meeting time</span>
        <DateTimePicker
          name="startsAt"
          step={0.5}
          aria-labelledby="dtp-label"
          defaultTime={{ hours: 10, minutes: 0 }}
          value={undefined}
          onValueChange={onValueChange}
        />
      </>,
    );

    const trigger = screen.getByRole("button", { name: "Meeting time" });
    expect(trigger.getAttribute("aria-labelledby")).toBe("dtp-label");
    fireEvent.click(trigger);

    const timeInput = screen.getByLabelText("Time") as HTMLInputElement;
    expect(timeInput.getAttribute("step")).toBe("1");

    // Selecting a day does not mutate internal state when parent keeps value={undefined}.
    fireEvent.click(screen.getByText("15"));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(trigger.textContent).toContain("Select date and time...");

    rerender(
      <>
        <span id="dtp-label">Meeting time</span>
        <DateTimePicker
          name="startsAt"
          disabled
          step={0.5}
          aria-labelledby="dtp-label"
          value={new Date(2025, 5, 15, 10, 0)}
          onValueChange={onValueChange}
        />
      </>,
    );

    const hidden = container.querySelector<HTMLInputElement>(
      'input[type="hidden"][name="startsAt"]',
    );
    expect(hidden?.disabled).toBe(true);
  });
});
