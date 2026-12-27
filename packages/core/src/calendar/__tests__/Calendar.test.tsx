import { describe, expect, it, mock } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Calendar } from "../index";

describe("<Calendar /> Component", () => {
  it("renders calendar with weekdays and given month", () => {
    const fixedDate = new Date(2025, 5, 15); // June 2025

    render(<Calendar defaultMonth={fixedDate} />);

    expect(screen.getByText(/June 2025/i)).toBeDefined();
    expect(screen.getAllByRole("columnheader").length).toBe(7);
  });

  it("omits data-density by default and emits it when passed explicitly", () => {
    const { container, rerender } = render(<Calendar defaultMonth={new Date(2025, 5, 1)} />);
    expect(container.querySelector(".shin-calendar")?.getAttribute("data-density")).toBeNull();

    rerender(<Calendar defaultMonth={new Date(2025, 5, 1)} density="compact" />);
    expect(container.querySelector(".shin-calendar")?.getAttribute("data-density")).toBe("compact");
  });

  it("renders when month is explicitly undefined", () => {
    render(<Calendar month={undefined} defaultMonth={new Date(2025, 5, 1)} />);

    expect(screen.getByText(/June 2025/i)).toBeDefined();
    expect(screen.getAllByRole("columnheader").length).toBe(7);
  });

  it("navigates previous and next months", () => {
    const fixedDate = new Date(2025, 5, 1); // June 2025

    render(<Calendar defaultMonth={fixedDate} />);

    expect(screen.getByText(/June 2025/i)).toBeDefined();

    // Click next month (July)
    const nextBtn = screen.getByLabelText("Next Month");
    expect(nextBtn.className).toContain("shin-button");
    expect(nextBtn.getAttribute("data-icon-only")).toBe("true");
    expect(nextBtn.getAttribute("data-variant")).toBe("ghost");
    fireEvent.click(nextBtn);
    expect(screen.getByText(/July 2025/i)).toBeDefined();

    // Click prev month (June)
    const prevBtn = screen.getByLabelText("Previous Month");
    fireEvent.click(prevBtn);
    expect(screen.getByText(/June 2025/i)).toBeDefined();
  });

  it("starts on the defaultSelected month when no defaultMonth is given", () => {
    render(<Calendar defaultSelected={new Date(2025, 0, 15)} />);

    expect(screen.getByText(/January 2025/i)).toBeDefined();
    expect(screen.getByRole("gridcell", { name: /January 15, 2025/i }).dataset.selected).toBe(
      "true",
    );
  });

  it("starts on the defaultSelected range start month", () => {
    render(
      <Calendar
        mode="range"
        defaultSelected={{ from: new Date(2024, 8, 10), to: new Date(2024, 8, 20) }}
      />,
    );

    expect(screen.getByText(/September 2024/i)).toBeDefined();
  });

  it("supports custom previous and next navigation labels", () => {
    render(
      <Calendar
        defaultMonth={new Date(2025, 5, 1)}
        previousLabel="Tháng trước"
        nextLabel="Tháng sau"
      />,
    );

    expect(screen.getByLabelText("Tháng trước")).toBeDefined();
    expect(screen.getByLabelText("Tháng sau")).toBeDefined();
  });

  it("selects a single date in single mode", () => {
    const handleSelect = mock(() => {});
    const fixedDate = new Date(2025, 5, 1); // June 2025

    render(<Calendar mode="single" defaultMonth={fixedDate} onSelect={handleSelect} />);

    // Click on June 15
    const day15 = screen.getByText("15");
    fireEvent.click(day15);

    expect(handleSelect).toHaveBeenCalled();
    const calls = handleSelect.mock.calls as unknown as Array<[Date]>;
    const calledDate = calls[0]?.[0];
    expect(calledDate?.getDate()).toBe(15);
    expect(calledDate?.getMonth()).toBe(5);
    expect(calledDate?.getFullYear()).toBe(2025);
  });

  it("selects date range in range mode", () => {
    const handleSelect = mock(() => {});
    const fixedDate = new Date(2025, 5, 1);

    render(<Calendar mode="range" defaultMonth={fixedDate} onSelect={handleSelect} />);

    // Click start date (June 10)
    fireEvent.click(screen.getByText("10"));
    expect(handleSelect).toHaveBeenCalledWith({
      from: expect.any(Date),
      to: undefined,
    });
  });

  it("starts a new range when user clicks after a range has already been selected", () => {
    const handleSelect = mock(() => {});
    const fixedDate = new Date(2025, 5, 1);
    const existingRange = {
      from: new Date(2025, 5, 5),
      to: new Date(2025, 5, 10),
    };

    render(
      <Calendar
        mode="range"
        defaultMonth={fixedDate}
        selected={existingRange}
        onSelect={handleSelect}
      />,
    );

    // Click June 20 to start a brand new range
    fireEvent.click(screen.getByText("20"));
    expect(handleSelect).toHaveBeenCalled();
    const calls = handleSelect.mock.calls as unknown as Array<[{ from: Date; to?: Date }]>;
    const calledRange = calls[0]?.[0];
    expect(calledRange?.from.getDate()).toBe(20);
    expect(calledRange?.to).toBeUndefined();
  });

  it("supports uncontrolled range selection", () => {
    const fixedDate = new Date(2025, 5, 1);

    render(<Calendar mode="range" defaultMonth={fixedDate} />);

    const day10 = screen.getByText("10");
    const day15 = screen.getByText("15");

    // Click 10
    fireEvent.click(day10);
    expect(day10.dataset.selected).toBe("true");

    // Click 15
    fireEvent.click(day15);
    expect(day15.dataset.selected).toBe("true");

    // Intermediate days should be in-range
    const day12 = screen.getByText("12");
    expect(day12.dataset.inRange).toBe("true");

    // Click 25 to start a new range
    const day25 = screen.getByText("25");
    fireEvent.click(day25);
    expect(day25.dataset.selected).toBe("true");
    // Old day 10 should no longer be selected
    expect(day10.dataset.selected).toBeUndefined();
  });

  it("selects multiple dates in multiple mode", () => {
    const handleSelect = mock(() => {});
    const fixedDate = new Date(2025, 5, 1);

    render(<Calendar mode="multiple" defaultMonth={fixedDate} onSelect={handleSelect} />);

    fireEvent.click(screen.getByText("18"));
    expect(handleSelect).toHaveBeenCalled();
  });

  it("maps horizontal arrow keys to the visual direction in RTL", () => {
    render(<Calendar dir="rtl" defaultMonth={new Date(2025, 5, 1)} firstDayOfWeek={1} />);

    const day10 = screen.getByText("10");
    act(() => {
      day10.focus();
    });
    fireEvent.focus(day10);

    fireEvent.keyDown(day10, { key: "ArrowLeft" });
    expect(document.activeElement?.textContent).toBe("11");

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("10");
  });

  it("respects an inner dir=ltr override nested inside a dir=rtl container", () => {
    render(
      <div dir="rtl">
        <div dir="ltr">
          <Calendar defaultMonth={new Date(2025, 5, 1)} firstDayOfWeek={1} />
        </div>
      </div>,
    );

    const day10 = screen.getByText("10");
    act(() => {
      day10.focus();
    });
    fireEvent.focus(day10);

    fireEvent.keyDown(day10, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("11");
  });

  it("maps horizontal arrow keys in RTL month and year level grids", () => {
    render(
      <Calendar
        dir="rtl"
        captionLayout="level"
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    const july = screen.getByRole("gridcell", { name: "July 2025" });
    act(() => {
      july.focus();
    });
    fireEvent.focus(july);

    fireEvent.keyDown(july, { key: "ArrowLeft" });
    expect(document.activeElement?.getAttribute("aria-label")).toBe("August 2025");
  });

  it("disables Today when today is outside the selectable bounds", () => {
    render(
      <Calendar
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
        minDate={new Date(2025, 5, 20)}
        showTodayButton
      />,
    );

    const todayButton = screen.getByRole("button", { name: "Today" }) as HTMLButtonElement;
    expect(todayButton.disabled).toBe(true);
  });

  it("supports arrow key navigation across the day grid", () => {
    const fixedDate = new Date(2025, 5, 1);
    render(<Calendar defaultMonth={fixedDate} firstDayOfWeek={1} />);

    const day10 = screen.getByText("10");
    act(() => {
      day10.focus();
    });
    // happy-dom does not dispatch focusin for programmatic focus; notify React explicitly.
    fireEvent.focus(day10);

    fireEvent.keyDown(day10, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("11");

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "ArrowDown",
    });
    expect(document.activeElement?.textContent).toBe("18");

    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "ArrowLeft",
    });
    expect(document.activeElement?.textContent).toBe("17");

    fireEvent.keyDown(document.activeElement as HTMLElement, { key: "Home" });
    expect(document.activeElement?.textContent).toBe("16");

    // Ctrl/Cmd + PageDown jumps a year while keeping the day.
    fireEvent.keyDown(document.activeElement as HTMLElement, {
      key: "PageDown",
      ctrlKey: true,
    });
    expect(screen.getByText(/June 2026/)).toBeDefined();
  });
});

describe("Calendar caption layouts", () => {
  it("keeps roving focus on the visible month for a controlled selected value", () => {
    render(<Calendar selected={new Date(2025, 5, 15)} />);

    fireEvent.click(screen.getByLabelText("Next Month"));
    fireEvent.click(screen.getByLabelText("Next Month"));

    const august15 = screen.getByRole("gridcell", { name: /August 15, 2025/ });
    expect(august15.getAttribute("tabindex")).toBe("0");

    fireEvent.focus(august15);
    fireEvent.keyDown(august15, { key: "PageDown" });
    expect(screen.getByText(/September 2025/)).toBeDefined();
    expect(
      screen.getByRole("gridcell", { name: /September 15, 2025/ }).getAttribute("tabindex"),
    ).toBe("0");
  });

  it("keeps focus on the header pagination button across level-grid pages", () => {
    render(
      <Calendar
        captionLayout="level"
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "2025" }));

    const nextPage = screen.getByRole("button", { name: "Next 12 years" });
    nextPage.focus();
    fireEvent.click(nextPage);
    expect(screen.getByRole("grid", { name: /2028/ })).toBeDefined();
    expect(document.activeElement).toBe(nextPage);

    fireEvent.click(nextPage);
    expect(screen.getByRole("grid", { name: /2040/ })).toBeDefined();
    expect(document.activeElement).toBe(nextPage);
  });

  it("keeps year-grid focus while paging the level from the keyboard", () => {
    render(
      <Calendar
        captionLayout="level"
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    const selected = screen.getByRole("gridcell", { name: "2025" });
    expect(document.activeElement).toBe(selected);

    fireEvent.keyDown(selected, { key: "PageDown" });
    expect(screen.getByRole("grid", { name: /2028/ })).toBeDefined();
    expect(document.activeElement).toBe(screen.getByRole("gridcell", { name: "2037" }));
  });

  it("drills from the day grid to the month and year levels", () => {
    render(
      <Calendar
        captionLayout="level"
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    expect(screen.getByRole("grid", { name: "2025" })).toBeDefined();
    expect(screen.getByRole("gridcell", { name: "July 2025" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(screen.getByRole("grid", { name: /2016/ })).toBeDefined();
    fireEvent.click(screen.getByRole("gridcell", { name: "2024" }));

    // Selecting a year returns to the month level, not the day grid.
    expect(screen.getByRole("grid", { name: "2024" })).toBeDefined();
    fireEvent.click(screen.getByRole("gridcell", { name: "March 2024" }));
    expect(screen.getByRole("button", { name: "March 2024" })).toBeDefined();
  });

  it("supports a month-only dropdown", () => {
    render(
      <Calendar
        captionLayout="dropdown-months"
        defaultMonth={new Date(2025, 5, 1)}
        yearRange={[2024, 2026]}
      />,
    );
    expect(screen.getByLabelText("Select month")).toBeDefined();
    expect(screen.queryByLabelText("Select year")).toBeNull();
  });

  it("supports a year-only dropdown with reverse ordering", () => {
    render(
      <Calendar
        captionLayout="dropdown-years"
        defaultMonth={new Date(2025, 5, 1)}
        yearRange={[2024, 2026]}
        reverseYears
      />,
    );
    expect(screen.getByLabelText("Select year")).toBeDefined();
    expect(screen.queryByLabelText("Select month")).toBeNull();
    const years = screen.getAllByRole("option").map((option) => option.textContent);
    expect(years).toEqual(["2026", "2025", "2024"]);
  });

  it("keeps the year range stable and disables out-of-bounds months", () => {
    render(
      <Calendar
        captionLayout="dropdown"
        defaultMonth={new Date(2025, 5, 1)}
        minDate={new Date(2025, 5, 10)}
        maxDate={new Date(2025, 7, 20)}
        yearRange={[2024, 2026]}
      />,
    );

    const yearSelect = screen.getByLabelText("Select year") as HTMLSelectElement;
    expect(yearSelect.options).toHaveLength(3);

    const monthSelect = screen.getByLabelText("Select month") as HTMLSelectElement;
    const may = monthSelect.options[4] as HTMLOptionElement;
    expect(may.disabled).toBe(true);
  });

  it("supports Shift+PageUp/PageDown for a year jump", () => {
    render(
      <Calendar
        defaultMonth={new Date(2025, 5, 1)}
        firstDayOfWeek={1}
        today={new Date(2025, 5, 15)}
      />,
    );
    const day15 = screen.getByRole("gridcell", { name: /Sunday, June 15, 2025/ });
    act(() => {
      day15.focus();
    });
    fireEvent.focus(day15);
    fireEvent.keyDown(day15, { key: "PageDown", shiftKey: true });
    expect(screen.getByText(/June 2026/)).toBeDefined();
  });

  it("shows a Today shortcut that returns to the day level", () => {
    render(
      <Calendar
        captionLayout="level"
        defaultMonth={new Date(2025, 0, 1)}
        today={new Date(2025, 5, 15)}
        showTodayButton
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "January 2025" }));
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(screen.getByRole("grid", { name: /2016/ })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByRole("button", { name: "June 2025" })).toBeDefined();
  });

  it("steps back from the year and month levels with Escape", () => {
    render(
      <Calendar
        captionLayout="level"
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "June 2025" }));
    expect(screen.getByRole("grid", { name: "2025" })).toBeDefined();
    fireEvent.keyDown(screen.getByRole("grid", { name: "2025" }), { key: "Escape" });
    expect(screen.getByRole("gridcell", { name: /June 15, 2025/ })).toBeDefined();
  });

  it("labels day cells with their full localized date", () => {
    render(<Calendar defaultMonth={new Date(2025, 5, 1)} locale="en-US" />);
    expect(screen.getByRole("gridcell", { name: /Sunday, June 15, 2025/ })).toBeDefined();
  });

  it("derives the first day of week from the locale", () => {
    render(<Calendar defaultMonth={new Date(2025, 5, 1)} locale="en-US" />);
    expect(screen.getAllByRole("columnheader")[0]?.textContent).toBe("Sun");
  });
});

describe("Calendar systems", () => {
  it("renders deterministic Gregorian markup during SSR", () => {
    const html = renderToString(
      <Calendar
        calendar="persian"
        locale="en-US"
        defaultMonth={new Date(2020, 0, 1)}
        today={new Date(2020, 0, 1)}
      />,
    );

    expect(html).toContain("January 2020");
    expect(html).not.toContain("Dey 1398");
    expect(html).toContain('data-calendar="gregory"');
  });

  it("renders the Buddhist year without changing the Gregorian grid", () => {
    render(
      <Calendar
        calendar="buddhist"
        locale="en-US"
        defaultMonth={new Date(2020, 0, 1)}
        today={new Date(2020, 0, 1)}
      />,
    );
    expect(screen.getByText(/2563/)).toBeDefined();
    expect(screen.getByRole("gridcell", { name: /January 1, 2563/ })).toBeDefined();
  });

  it("navigates non-Gregorian months with calendar arithmetic", () => {
    render(
      <Calendar
        calendar="persian"
        locale="en-US"
        defaultMonth={new Date(2020, 0, 1)}
        today={new Date(2020, 0, 1)}
      />,
    );

    fireEvent.click(screen.getByLabelText("Next Month"));
    expect(screen.getByText(/Bahman 1398/)).toBeDefined();
    fireEvent.click(screen.getByLabelText("Previous Month"));
    expect(screen.getByText(/Dey 1398/)).toBeDefined();
  });

  it("renders the Persian calendar month and grid boundaries", () => {
    render(
      <Calendar
        calendar="persian"
        locale="en-US"
        defaultMonth={new Date(2020, 0, 1)}
        today={new Date(2020, 0, 1)}
      />,
    );
    expect(screen.getByText(/Dey 1398/)).toBeDefined();
    // Persian Dey 1398 starts on 2019-12-22 while both the accessible name
    // and the visible day number use the active calendar.
    const deyFirst = screen.getByRole("gridcell", { name: /Dey 1, 1398/ });
    expect(deyFirst.textContent).toBe("1");
  });
});

describe("Calendar deterministic today", () => {
  it("marks only the injected today instead of reading the wall clock", () => {
    const { container } = render(
      <Calendar defaultMonth={new Date(2025, 5, 1)} today={new Date(2025, 5, 10)} />,
    );

    const todayCell = container.querySelector('[data-date="2025-5-10"]');
    expect(todayCell?.getAttribute("data-today")).toBe("true");
    expect(container.querySelectorAll('[data-today="true"]').length).toBe(1);
  });

  it("opens on the current year when controlled selection is empty", () => {
    const currentYear = String(new Date().getFullYear());
    const { rerender } = render(<Calendar mode="multiple" selected={[]} />);
    expect(screen.getByText(new RegExp(currentYear))).toBeDefined();

    rerender(<Calendar mode="range" selected={{ from: undefined, to: undefined }} />);
    expect(screen.getByText(new RegExp(currentYear))).toBeDefined();
  });

  it("disables previous and next navigation buttons at minDate and maxDate boundaries", () => {
    render(
      <Calendar
        defaultMonth={new Date(2025, 5, 1)}
        today={new Date(2025, 5, 15)}
        minDate={new Date(2025, 5, 1)}
        maxDate={new Date(2025, 5, 30)}
      />,
    );

    expect((screen.getByLabelText("Previous Month") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByLabelText("Next Month") as HTMLButtonElement).disabled).toBe(true);
  });
});
