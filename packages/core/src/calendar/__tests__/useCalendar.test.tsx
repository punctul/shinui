import { describe, expect, it, mock } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useCalendar } from "../use-calendar";

describe("useCalendar hook", () => {
  it("initializes with current month and generates weekdays and grid days", () => {
    const fixedDate = new Date(2025, 4, 15); // May 2025
    const { result } = renderHook(() =>
      useCalendar({
        defaultMonth: fixedDate,
      }),
    );

    expect(result.current.currentMonth.getFullYear()).toBe(2025);
    expect(result.current.currentMonth.getMonth()).toBe(4);
    expect(result.current.weekdays.length).toBe(7);
    expect(result.current.gridDays.length).toBeGreaterThan(27);
  });

  it("navigates months correctly with prevMonth and nextMonth", () => {
    const fixedDate = new Date(2025, 4, 1); // May 2025
    const { result } = renderHook(() =>
      useCalendar({
        defaultMonth: fixedDate,
      }),
    );

    act(() => {
      result.current.nextMonth();
    });
    expect(result.current.currentMonth.getMonth()).toBe(5); // June

    act(() => {
      result.current.prevMonth();
    });
    expect(result.current.currentMonth.getMonth()).toBe(4); // May
  });

  it("handles single date selection", () => {
    const onSelect = mock();
    const { result } = renderHook(() =>
      useCalendar({
        mode: "single",
        onSelect,
      }),
    );

    const targetDate = new Date(2025, 4, 20);

    act(() => {
      result.current.selectDate(targetDate);
    });

    expect(result.current.isSelected(targetDate)).toBe(true);
    expect(onSelect).toHaveBeenCalledWith(targetDate);
  });

  it("handles date range selection and inRange preview", () => {
    const { result } = renderHook(() =>
      useCalendar({
        mode: "range",
      }),
    );

    const startDate = new Date(2025, 4, 10);
    const middleDate = new Date(2025, 4, 15);
    const endDate = new Date(2025, 4, 20);

    // Select start date
    act(() => {
      result.current.selectDate(startDate);
    });

    // Hover over middle date
    act(() => {
      result.current.setHoveredDate(endDate);
    });

    expect(result.current.isInRange(middleDate)).toBe(true);

    // Select end date
    act(() => {
      result.current.selectDate(endDate);
    });

    expect(result.current.isSelected(startDate)).toBe(true);
    expect(result.current.isSelected(endDate)).toBe(true);
    expect(result.current.isInRange(middleDate)).toBe(true);
  });

  it("respects minDate and maxDate constraints", () => {
    const minDate = new Date(2025, 4, 10);
    const maxDate = new Date(2025, 4, 25);
    const { result } = renderHook(() =>
      useCalendar({
        minDate,
        maxDate,
      }),
    );

    expect(result.current.isDayDisabled(new Date(2025, 4, 5))).toBe(true);
    expect(result.current.isDayDisabled(new Date(2025, 4, 15))).toBe(false);
    expect(result.current.isDayDisabled(new Date(2025, 4, 30))).toBe(true);
  });

  it("syncs focusedDate into the new month when controlled selected anchors focus", () => {
    const selected = new Date(2025, 5, 15);
    const { result } = renderHook(() => useCalendar({ selected }));

    act(() => {
      result.current.nextMonth();
    });
    expect(result.current.currentMonth.getMonth()).toBe(6);
    expect(result.current.focusedDate.getMonth()).toBe(6);
    expect(result.current.focusedDate.getDate()).toBe(15);

    act(() => {
      result.current.nextMonth();
    });
    expect(result.current.focusedDate.getMonth()).toBe(7);
    expect(result.current.focusedDate.getDate()).toBe(15);
  });

  it("defers the client month fallback without emitting onMonthChange on mount", () => {
    const onMonthChange = mock();
    const { result } = renderHook(() => useCalendar({ onMonthChange }));

    expect(onMonthChange).not.toHaveBeenCalled();
    const initial = result.current.currentMonth;

    act(() => {
      result.current.nextMonth();
    });
    expect(onMonthChange).toHaveBeenCalledTimes(1);
    const changed = onMonthChange.mock.calls[0]?.[0] as Date;
    const expected = new Date(initial.getFullYear(), initial.getMonth() + 1, 1);
    expect(changed.getFullYear()).toBe(expected.getFullYear());
    expect(changed.getMonth()).toBe(expected.getMonth());
  });

  it("lets an explicit setCurrentMonth replace the client month fallback", () => {
    const onMonthChange = mock();
    const { result } = renderHook(() => useCalendar({ onMonthChange }));
    const target = new Date(2025, 0, 1);

    act(() => {
      result.current.setCurrentMonth(target);
    });
    expect(result.current.currentMonth.getFullYear()).toBe(2025);
    expect(result.current.currentMonth.getMonth()).toBe(0);
    expect(onMonthChange).toHaveBeenCalledWith(target);
  });
});
