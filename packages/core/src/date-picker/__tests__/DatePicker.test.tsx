import { describe, expect, it, mock, spyOn } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "../../button";
import { DatePicker, RangeDatePicker } from "../index";

describe("<DatePicker /> Component", () => {
  it("renders trigger with placeholder and opens popover on click", () => {
    render(<DatePicker placeholder="Pick a date..." />);

    const trigger = screen.getByRole("button", { name: /Pick a date/i });
    expect(trigger).toBeDefined();
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(screen.getByText("Pick a date...")).toBeDefined();

    // Click trigger to open
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByRole("grid")).toBeDefined();
  });

  it("forwards the variant skin to single and range triggers", () => {
    const { rerender } = render(<DatePicker variant="filled" placeholder="Pick a date..." />);
    expect(screen.getByRole("button", { name: /Pick a date/i }).getAttribute("data-variant")).toBe(
      "filled",
    );

    rerender(<RangeDatePicker variant="flush" aria-label="Range" />);
    expect(screen.getByRole("button", { name: /Range/i }).getAttribute("data-variant")).toBe(
      "flush",
    );
  });

  it("omits data-density by default and emits it when passed explicitly", () => {
    const { container, rerender } = render(<DatePicker placeholder="Pick a date..." />);
    expect(container.querySelector(".shin-date-picker")?.getAttribute("data-density")).toBeNull();

    rerender(<DatePicker placeholder="Pick a date..." density="compact" />);
    expect(container.querySelector(".shin-date-picker")?.getAttribute("data-density")).toBe(
      "compact",
    );
  });

  it("moves focus into the calendar without scrolling the page on open", () => {
    const focusSpy = spyOn(window.HTMLElement.prototype, "focus");
    try {
      render(<DatePicker placeholder="Pick a date..." />);
      fireEvent.click(screen.getByRole("button", { name: /Pick a date/i }));

      // The portalled calendar is not positioned before floating-ui resolves,
      // so focus must not scroll the page towards its pre-position location.
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    } finally {
      focusSpy.mockRestore();
    }
  });

  it("selects a date and updates value", () => {
    const onValueChange = mock(() => {});
    const fixedDate = new Date(2025, 5, 1);

    render(<DatePicker defaultValue={fixedDate} onValueChange={onValueChange} />);

    const trigger = screen.getByRole("button", { name: /Jun 1, 2025/i });
    expect(screen.getByText(/Jun 1, 2025/i)).toBeDefined();

    // Open popover
    fireEvent.click(trigger);

    // Click June 15
    const day15 = screen.getByText("15");
    fireEvent.click(day15);

    expect(onValueChange).toHaveBeenCalled();
  });

  it("writes local calendar days into hidden form inputs", () => {
    const { container } = render(<DatePicker name="start" defaultValue={new Date(2025, 5, 15)} />);

    const input = container.querySelector<HTMLInputElement>('input[type="hidden"][name="start"]');
    expect(input?.value).toBe("2025-06-15");
  });

  it("writes both range endpoints into hidden form inputs", () => {
    const { container } = render(
      <DatePicker
        mode="range"
        name="period"
        defaultValue={{ from: new Date(2025, 5, 1), to: new Date(2025, 5, 15) }}
      />,
    );

    const from = container.querySelector<HTMLInputElement>('input[type="hidden"][name="period"]');
    const to = container.querySelector<HTMLInputElement>('input[type="hidden"][name="period-end"]');
    expect(from?.value).toBe("2025-06-01");
    expect(to?.value).toBe("2025-06-15");
  });

  it("formats the trigger in the selected calendar system", () => {
    render(<DatePicker calendar="buddhist" locale="en-US" defaultValue={new Date(2020, 0, 1)} />);

    expect(screen.getByText(/2563/)).toBeDefined();
  });

  it("clears selected date when clear button is clicked", () => {
    const onValueChange = mock(() => {});
    const fixedDate = new Date(2025, 5, 1);

    render(<DatePicker defaultValue={fixedDate} onValueChange={onValueChange} />);

    const clearBtn = screen.getByLabelText("Clear date");
    fireEvent.click(clearBtn);

    expect(onValueChange).toHaveBeenCalledWith(undefined);
  });

  it("render (element form) uses an arbitrary element and forwards default content", () => {
    render(<DatePicker render={<button type="button" data-testid="custom-date-trigger" />} />);

    const trigger = screen.getByTestId("custom-date-trigger");
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.textContent).toContain("Select date...");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeDefined();
    expect(screen.getByRole("grid")).toBeDefined();
  });

  it("render mode forwards outer children over the default content", () => {
    render(
      <DatePicker render={<button type="button" data-testid="custom-date-trigger" />}>
        Custom label
      </DatePicker>,
    );

    expect(screen.getByTestId("custom-date-trigger").textContent).toBe("Custom label");
  });

  it("render element with its own children keeps them and skips default content", () => {
    render(
      <DatePicker
        render={
          <button type="button" data-testid="custom-date-trigger">
            Own date
          </button>
        }
      />,
    );

    const trigger = screen.getByTestId("custom-date-trigger");
    expect(trigger.textContent).toBe("Own date");
    expect(trigger.querySelector(".shin-date-picker-icon")).toBeNull();
  });

  it("render element owns its skin when reusing Button", () => {
    render(
      <DatePicker
        render={<Button variant="outline" data-testid="custom-date-trigger" className="own" />}
      />,
    );

    const trigger = screen.getByTestId("custom-date-trigger");
    expect(trigger.className).toContain("shin-button");
    expect(trigger.className).not.toContain("shin-date-picker-trigger");
    expect(trigger.className).not.toContain("shin-control");
    expect(trigger.className).toContain("own");
  });

  it("render (function form) receives merged props and toggles the calendar", () => {
    render(
      <DatePicker
        render={(props) => (
          <button type="button" data-testid="fn-date-trigger" onClick={props.onClick}>
            {props.children}
          </button>
        )}
      />,
    );

    fireEvent.click(screen.getByTestId("fn-date-trigger"));
    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("range mode supports render with default range content", () => {
    render(
      <DatePicker mode="range" render={<button type="button" data-testid="range-trigger" />} />,
    );

    const trigger = screen.getByTestId("range-trigger");
    expect(trigger.textContent).toContain("Select date range...");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeDefined();
  });
});

describe("DatePicker controlled clearing", () => {
  it("clears the display when a controlled value becomes undefined", () => {
    const onValueChange = mock();
    const fixedDate = new Date(2025, 5, 1);
    const { rerender } = render(<DatePicker value={fixedDate} onValueChange={onValueChange} />);

    fireEvent.click(screen.getByLabelText("Clear date"));
    expect(onValueChange).toHaveBeenCalledWith(undefined);

    rerender(<DatePicker value={undefined} onValueChange={onValueChange} />);
    expect(screen.getByText("Select date...")).toBeDefined();
    expect(screen.queryByText(/Jun 1, 2025/)).toBeNull();
  });

  it("exposes a dedicated RangeDatePicker without requiring a mode prop", () => {
    render(<RangeDatePicker aria-label="Reporting range" />);

    const trigger = screen.getByRole("button", { name: /Reporting range/ });
    expect(trigger.textContent).toContain("Select date range...");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("accepts the compatibility mode prop on the dedicated range picker", () => {
    render(<RangeDatePicker mode="range" aria-label="Compatible range" />);

    expect(screen.getByRole("button", { name: /Compatible range/ })).toBeDefined();
  });

  it("stays controlled when initialized with value={undefined} and forwards aria-labelledby", () => {
    const onValueChange = mock();
    const { container } = render(
      <>
        <span id="dp-label">Start date</span>
        <DatePicker
          name="start"
          disabled
          aria-labelledby="dp-label"
          value={undefined}
          onValueChange={onValueChange}
        />
      </>,
    );

    const trigger = screen.getByRole("button", { name: "Start date" });
    expect(trigger.getAttribute("aria-labelledby")).toBe("dp-label");
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"][name="start"]');
    expect(hidden?.disabled).toBe(true);
  });

  it("does not leak mode, formatDate, formatRange, or closeOnSelect onto the root DOM element", () => {
    const { container, rerender } = render(
      <DatePicker
        aria-label="Single"
        formatDate={(date) => date.toISOString()}
        closeOnSelect={false}
      />,
    );
    const root = container.querySelector(".shin-date-picker");
    expect(root?.hasAttribute("mode")).toBe(false);
    expect(root?.hasAttribute("formatDate")).toBe(false);
    expect(root?.hasAttribute("formatdate")).toBe(false);
    expect(root?.hasAttribute("closeOnSelect")).toBe(false);
    expect(root?.hasAttribute("closeonselect")).toBe(false);

    rerender(
      <RangeDatePicker mode="range" aria-label="Range" formatRange={() => "Custom range"} />,
    );
    const rangeRoot = container.querySelector(".shin-date-picker");
    expect(rangeRoot?.hasAttribute("mode")).toBe(false);
    expect(rangeRoot?.hasAttribute("formatRange")).toBe(false);
    expect(rangeRoot?.hasAttribute("formatrange")).toBe(false);
  });

  it("restores the defaultValue on native form reset", () => {
    render(
      <form data-testid="date-form">
        <DatePicker name="start" defaultValue={new Date(2025, 5, 15)} />
      </form>,
    );

    const form = screen.getByTestId("date-form");
    const hidden = () => form.querySelector<HTMLInputElement>('input[type="hidden"][name="start"]');
    expect(hidden()?.value).toBe("2025-06-15");

    fireEvent.click(screen.getByRole("button", { name: /Jun 15, 2025/ }));
    fireEvent.click(screen.getByRole("gridcell", { name: /June 20, 2025/ }));
    expect(hidden()?.value).toBe("2025-06-20");

    fireEvent.reset(form);
    expect(hidden()?.value).toBe("2025-06-15");
  });
});

describe("DatePicker field contract", () => {
  it("renders label, description, and required wiring on DatePicker", () => {
    const { container } = render(
      <DatePicker label="Meeting date" description="Choose a weekday." required />,
    );

    const trigger = screen.getByRole("button", { name: "Meeting date" });
    const label = screen.getByText("Meeting date");
    const description = screen.getByText("Choose a weekday.");
    expect(label.tagName).toBe("LABEL");
    expect(label.getAttribute("for")).toBe(trigger.id);
    expect(trigger.getAttribute("aria-labelledby")).toContain(label.id);
    expect(trigger.getAttribute("aria-describedby")).toContain(description.id);
    expect(trigger.getAttribute("aria-required")).toBe("true");
    expect(trigger.getAttribute("aria-invalid")).toBeNull();
    expect(container.querySelector(".shin-date-picker-field")).not.toBeNull();
  });

  it("renders error with precedence over description and marks the trigger invalid", () => {
    const { container } = render(
      <DatePicker label="Meeting date" description="Choose a weekday." error="Date is required" />,
    );

    const trigger = screen.getByRole("button", { name: "Meeting date" });
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Date is required");
    expect(screen.queryByText("Choose a weekday.")).toBeNull();
    expect(trigger.getAttribute("aria-describedby")).toBe(error.id);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("data-invalid")).toBe("true");
    expect(container.querySelector(".shin-date-picker")?.getAttribute("data-invalid")).toBe("true");
    expect(container.querySelector(".shin-date-picker-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("supports label, description, and error on RangeDatePicker", () => {
    const { container, rerender } = render(
      <RangeDatePicker label="Trip dates" description="Pick a start and end date." />,
    );
    const trigger = screen.getByRole("button", { name: "Trip dates" });
    expect(trigger.getAttribute("aria-describedby")).toContain(
      screen.getByText("Pick a start and end date.").id,
    );

    rerender(
      <RangeDatePicker
        label="Trip dates"
        description="Pick a start and end date."
        error="Invalid range"
      />,
    );
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("Invalid range");
    expect(screen.queryByText("Pick a start and end date.")).toBeNull();
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-date-picker-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("keeps aria-label and clear-button labels working without field props", () => {
    render(
      <DatePicker
        aria-label="Meeting date"
        placeholder="Pick a date..."
        defaultValue={new Date(2025, 5, 1)}
      />,
    );
    const trigger = screen.getByRole("button", { name: /Meeting date: Jun 1, 2025/ });
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
    expect(screen.getByRole("button", { name: "Clear date" })).toBeDefined();
  });

  it("inherits wrapper density on the portaled calendar popup when omitted", () => {
    const { unmount } = render(
      <div data-density="compact">
        <DatePicker placeholder="Scoped date..." />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Scoped date/i }));
    expect(document.querySelector(".shin-date-picker-content")?.getAttribute("data-density")).toBe(
      "compact",
    );
    expect(screen.getByRole("grid").closest("[data-density]")).toBe(
      document.querySelector(".shin-date-picker-content"),
    );
    unmount();

    const outside = render(<DatePicker placeholder="Plain date..." />);
    fireEvent.click(screen.getByRole("button", { name: /Plain date/i }));
    expect(
      document.querySelector(".shin-date-picker-content")?.getAttribute("data-density"),
    ).toBeNull();
    outside.unmount();

    render(
      <div data-density="compact">
        <RangeDatePicker density="ultra" aria-label="Scoped range" />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: /Scoped range/i }));
    expect(document.querySelector(".shin-date-picker-content")?.getAttribute("data-density")).toBe(
      "ultra",
    );
  });

  it("preserves form reset and density inheritance when a caller passes ref", () => {
    const externalRef = { current: null as HTMLDivElement | null };
    const { container } = render(
      <div data-density="compact">
        <form>
          <DatePicker ref={externalRef} placeholder="With ref" name="date" />
        </form>
      </div>,
    );
    expect(externalRef.current).toBe(container.querySelector(".shin-date-picker"));

    fireEvent.click(screen.getByRole("button", { name: /With ref/i }));
    expect(document.querySelector(".shin-date-picker-content")?.getAttribute("data-density")).toBe(
      "compact",
    );
    fireEvent.reset(container.querySelector("form")!);
  });

  it("clears invalid editable draft on form reset even when controlled", () => {
    const { container } = render(
      <form>
        <DatePicker
          editable
          value={new Date(2026, 0, 15)}
          onValueChange={() => {}}
          aria-label="Controlled editable date"
        />
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "Controlled editable date" });
    fireEvent.change(input, { target: { value: "not-a-date" } });
    fireEvent.blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    fireEvent.reset(container.querySelector("form")!);
    expect(input.getAttribute("aria-invalid")).not.toBe("true");
  });
});
