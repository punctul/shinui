import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Form } from "../../form";
import { DatePicker, RangeDatePicker } from "../index";

function getInput(name = "Start date"): HTMLInputElement {
  return screen.getByRole("textbox", { name }) as HTMLInputElement;
}

describe("DatePicker editable typed date entry", () => {
  it("renders a textbox with formatted value and calendar toggle instead of the trigger button", () => {
    render(
      <DatePicker
        editable
        defaultValue={new Date(2025, 5, 15)}
        placeholder="Pick a date..."
        aria-label="Start date"
      />,
    );

    const input = getInput();
    expect(input.className).toContain("shin-date-picker-input");
    expect(input.value).toBe("2025-06-15");
    expect(input.getAttribute("placeholder")).toBe("Pick a date...");
    expect(screen.queryByRole("button", { name: /Jun 15, 2025/i })).toBeNull();
    expect(screen.getByRole("button", { name: "Open calendar" })).toBeDefined();
    expect(screen.getByLabelText("Clear date")).toBeDefined();
  });

  it("omits the editable textbox by default and keeps range rendering unchanged", () => {
    const { unmount } = render(<DatePicker placeholder="Select date..." />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: /Select date/i })).toBeDefined();
    unmount();

    render(<RangeDatePicker aria-label="Reporting range" placeholder="Select range..." />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: /Reporting range/i })).toBeDefined();
  });

  it("commits typed ISO text on Enter as a local date without UTC shifting", () => {
    const onValueChange = mock((_date?: Date) => {});
    const { container } = render(
      <DatePicker editable name="start" aria-label="Start date" onValueChange={onValueChange} />,
    );
    const input = getInput();

    fireEvent.change(input, { target: { value: "2025-06-15" } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const committed = onValueChange.mock.calls[0]?.[0] as Date;
    expect(committed.getFullYear()).toBe(2025);
    expect(committed.getMonth()).toBe(5);
    expect(committed.getDate()).toBe(15);
    expect(committed.getHours()).toBe(0);
    expect(input.value).toBe("2025-06-15");
    expect(
      container.querySelector<HTMLInputElement>('input[type="hidden"][name="start"]')?.value,
    ).toBe("2025-06-15");
  });

  it("closes an open popup when Enter commits", () => {
    const onOpenChange = mock((_open: boolean) => {});
    render(<DatePicker editable open onOpenChange={onOpenChange} aria-label="Start date" />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "2025-06-15" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("commits a valid typed date on blur", () => {
    const onValueChange = mock((_date?: Date) => {});
    render(<DatePicker editable aria-label="Start date" onValueChange={onValueChange} />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "2025-07-04" } });
    fireEvent.blur(input);

    expect(onValueChange).toHaveBeenCalledTimes(1);
    const committed = onValueChange.mock.calls[0]?.[0] as Date;
    expect([committed.getFullYear(), committed.getMonth(), committed.getDate()]).toEqual([
      2025, 6, 4,
    ]);
    expect(input.value).toBe("2025-07-04");
  });

  it("keeps invalid draft text, marks the field invalid, and skips onValueChange", () => {
    const onValueChange = mock((_date?: Date) => {});
    const { container } = render(
      <DatePicker
        editable
        label="Meeting date"
        description="Pick a weekday."
        onValueChange={onValueChange}
        aria-label="Start date"
      />,
    );
    const input = getInput("Meeting date");

    fireEvent.change(input, { target: { value: "not-a-date" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onValueChange).not.toHaveBeenCalled();
    expect(input.value).toBe("not-a-date");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(container.querySelector(".shin-date-picker")?.getAttribute("data-invalid")).toBe("true");
    expect(
      container.querySelector(".shin-date-picker-input-control")?.getAttribute("data-invalid"),
    ).toBe("true");
    expect(container.querySelector(".shin-date-picker-field")?.getAttribute("data-invalid")).toBe(
      "true",
    );
  });

  it("blocks form submission when an editable DatePicker has invalid draft text over an old value", () => {
    const onSubmit = mock();
    render(
      <Form onSubmit={onSubmit}>
        <DatePicker
          editable
          name="start"
          defaultValue={new Date(2025, 5, 15)}
          aria-label="Start date"
        />
        <button type="submit">Go</button>
      </Form>,
    );
    const input = getInput();

    fireEvent.change(input, { target: { value: "not-a-date" } });
    fireEvent.blur(input);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));

    expect(input.validity.customError).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "2025-07-04" } });
    fireEvent.blur(input);
    expect(input.validity.customError).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("rejects malformed and impossible calendar dates with the default parser", () => {
    for (const value of ["2026-02-31", "2026-2-3", "2026-13-01", "2026-00-10", "2026-01-00"]) {
      const onValueChange = mock((_date?: Date) => {});
      const { unmount } = render(
        <DatePicker editable aria-label="Start date" onValueChange={onValueChange} />,
      );
      const input = getInput();
      fireEvent.change(input, { target: { value } });
      fireEvent.blur(input);
      expect(input.value).toBe(value);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(onValueChange).not.toHaveBeenCalled();
      unmount();
    }
  });

  it("rejects dates outside minDate/maxDate or disabled by the predicate", () => {
    const onValueChange = mock((_date?: Date) => {});
    render(
      <DatePicker
        editable
        aria-label="Start date"
        minDate={new Date(2025, 5, 10)}
        maxDate={new Date(2025, 5, 20)}
        disabled={(date) => date.getDate() === 15}
        onValueChange={onValueChange}
      />,
    );
    const input = getInput();

    for (const value of ["2025-06-09", "2025-06-21", "2025-06-15"]) {
      fireEvent.change(input, { target: { value } });
      fireEvent.keyDown(input, { key: "Enter" });
      expect(input.value).toBe(value);
      expect(input.getAttribute("aria-invalid")).toBe("true");
      expect(onValueChange).not.toHaveBeenCalled();
    }

    fireEvent.change(input, { target: { value: "2025-06-10" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    const committed = onValueChange.mock.calls[0]?.[0] as Date;
    expect(committed.getDate()).toBe(10);
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("reverts the draft to the committed value and clears invalid state on Escape", () => {
    render(<DatePicker editable defaultValue={new Date(2025, 5, 15)} aria-label="Start date" />);
    const input = getInput();

    fireEvent.change(input, { target: { value: "bad" } });
    fireEvent.blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("2025-06-15");
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("reverts the draft when Escape closes an open calendar", () => {
    render(
      <DatePicker
        editable
        defaultOpen
        defaultValue={new Date(2025, 5, 15)}
        aria-label="Start date"
      />,
    );
    const input = getInput();

    fireEvent.change(input, { target: { value: "bad" } });
    fireEvent.blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(input.value).toBe("2025-06-15");
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("clears the selection when the text is emptied and commits undefined", () => {
    const onValueChange = mock((_date?: Date) => {});
    render(
      <DatePicker
        editable
        defaultValue={new Date(2025, 5, 15)}
        onValueChange={onValueChange}
        aria-label="Start date"
      />,
    );
    const input = getInput();

    fireEvent.change(input, { target: { value: "" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledWith(undefined);
    expect(input.value).toBe("");
    expect(screen.queryByLabelText("Clear date")).toBeNull();
  });

  it("clears the input text when the clear button is clicked", () => {
    const onValueChange = mock((_date?: Date) => {});
    render(
      <DatePicker
        editable
        defaultValue={new Date(2025, 5, 15)}
        onValueChange={onValueChange}
        aria-label="Start date"
      />,
    );
    const input = getInput();

    fireEvent.click(screen.getByLabelText("Clear date"));
    expect(onValueChange).toHaveBeenCalledWith(undefined);
    expect(input.value).toBe("");
  });

  it("uses custom formatInput and parseInput", () => {
    const parseInput = mock((text: string): Date | null => {
      const [year, month, day] = text.split(".").map(Number);
      if (year === undefined || month === undefined || day === undefined) return null;
      if ([year, month, day].some((part) => Number.isNaN(part))) return null;
      return new Date(year, month - 1, day);
    });
    const formatInput = (date: Date) =>
      `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
    const onValueChange = mock((_date?: Date) => {});
    render(
      <DatePicker
        editable
        defaultValue={new Date(2025, 5, 15)}
        formatInput={formatInput}
        parseInput={parseInput}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("2025.6.15");

    fireEvent.change(input, { target: { value: "2025.7.4" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(parseInput).toHaveBeenCalledWith("2025.7.4");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(input.value).toBe("2025.7.4");
  });

  it("opens the calendar from the toggle button and updates the input on selection", () => {
    render(<DatePicker editable defaultValue={new Date(2025, 5, 15)} aria-label="Start date" />);
    const input = getInput();
    const toggle = screen.getByRole("button", { name: "Open calendar" });
    expect(toggle.getAttribute("aria-haspopup")).toBe("dialog");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBeNull();

    fireEvent.click(toggle);
    const dialog = screen.getByRole("dialog");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-controls")).toBe(dialog.id);

    fireEvent.click(screen.getByRole("gridcell", { name: /June 20, 2025/ }));
    expect(input.value).toBe("2025-06-20");
  });

  it("opens the calendar with ArrowDown or ArrowUp in the input", () => {
    const { unmount } = render(<DatePicker editable aria-label="Start date" />);
    const input = getInput();
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getByRole("dialog")).toBeDefined();
    unmount();

    render(<DatePicker editable aria-label="Start date" />);
    fireEvent.keyDown(getInput(), { key: "ArrowUp" });
    expect(screen.getByRole("dialog")).toBeDefined();
  });

  it("uses custom openCalendarLabel for the toggle button", () => {
    render(<DatePicker editable openCalendarLabel="Open date chooser" />);
    expect(screen.getByRole("button", { name: "Open date chooser" })).toBeDefined();
  });

  it("wires label, description, required, and error state to the input", () => {
    const validRender = render(
      <DatePicker editable label="Meeting date" description="Choose a weekday." required />,
    );
    const input = getInput("Meeting date");
    const label = screen.getByText("Meeting date");
    const description = screen.getByText("Choose a weekday.");
    expect(label.getAttribute("for")).toBe(input.id);
    expect(input.id).toBeTruthy();
    expect(input.getAttribute("aria-labelledby")).toContain(label.id);
    expect(input.getAttribute("aria-describedby")).toContain(description.id);
    expect(input.getAttribute("aria-required")).toBe("true");
    expect(input.required).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(validRender.container.querySelector(".shin-date-picker-field")).not.toBeNull();
    validRender.unmount();

    const errorRender = render(
      <DatePicker
        editable
        label="Meeting date"
        description="Choose a weekday."
        error="Date is required"
      />,
    );
    const errorInput = getInput("Meeting date");
    const error = screen.getByRole("alert");
    expect(errorInput.getAttribute("aria-describedby")).toBe(error.id);
    expect(errorInput.getAttribute("aria-invalid")).toBe("true");
    expect(
      errorRender.container.querySelector(".shin-date-picker")?.getAttribute("data-invalid"),
    ).toBe("true");
  });

  it("disables the editable input and toggle button when disabled", () => {
    render(
      <DatePicker editable disabled defaultValue={new Date(2025, 5, 15)} label="Meeting date" />,
    );
    const input = getInput("Meeting date") as HTMLInputElement;
    const toggle = screen.getByRole("button", { name: "Open calendar" }) as HTMLButtonElement;
    expect(input.disabled).toBe(true);
    expect(toggle.disabled).toBe(true);
    expect(screen.queryByLabelText("Clear date")).toBeNull();
  });

  it("syncs the draft and clears invalid state when the controlled value changes", () => {
    const onValueChange = mock((_date?: Date) => {});
    const { rerender } = render(
      <DatePicker
        editable
        aria-label="Start date"
        value={new Date(2025, 5, 15)}
        onValueChange={onValueChange}
      />,
    );
    const input = getInput();

    fireEvent.change(input, { target: { value: "bad" } });
    fireEvent.blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");

    rerender(
      <DatePicker
        editable
        aria-label="Start date"
        value={new Date(2025, 5, 16)}
        onValueChange={onValueChange}
      />,
    );
    expect(input.value).toBe("2025-06-16");
    expect(input.getAttribute("aria-invalid")).toBeNull();

    fireEvent.change(input, { target: { value: "still bad" } });
    fireEvent.blur(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    rerender(
      <DatePicker
        editable
        aria-label="Start date"
        value={new Date(2025, 5, 16)}
        onValueChange={onValueChange}
      />,
    );
    expect(input.value).toBe("2025-06-16");
    expect(input.getAttribute("aria-invalid")).toBeNull();
  });

  it("ignores custom render and children trigger overrides while editable", () => {
    render(
      <DatePicker
        editable
        aria-label="Start date"
        render={<button type="button" data-testid="custom-trigger" />}
      >
        Custom content
      </DatePicker>,
    );
    expect(screen.queryByTestId("custom-trigger")).toBeNull();
    expect(screen.queryByText("Custom content")).toBeNull();
    expect(getInput()).toBeDefined();
  });

  it("restores defaultValue and clears draft text on native form reset", () => {
    render(
      <form data-testid="date-form">
        <DatePicker
          editable
          name="start"
          defaultValue={new Date(2025, 5, 15)}
          aria-label="Start date"
        />
      </form>,
    );
    const form = screen.getByTestId("date-form");
    const input = getInput();

    fireEvent.change(input, { target: { value: "2025-06-20" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe("2025-06-20");

    fireEvent.reset(form);
    expect(input.value).toBe("2025-06-15");
  });
});
