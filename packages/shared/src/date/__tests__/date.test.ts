import { describe, expect, it } from "bun:test";
import {
  createCalendarSystem,
  formatDateInput,
  formatDateTimeInput,
  formatMonthYear,
  formatTimeInput,
  getCalendarGrid,
  getLocaleWeekInfo,
  getTimeParts,
  getWeekdays,
  isDateAfter,
  isDateBefore,
  isDateInRange,
  isSameDay,
  isSameMonth,
  parseTimeInput,
  resolveCalendarId,
  roundTimeToStep,
  withTime,
} from "../index";

describe("@punctul/shared/date", () => {
  const d1 = new Date(2026, 4, 15); // May 15, 2026
  const d2 = new Date(2026, 4, 15, 10, 30); // Same day, different time
  const d3 = new Date(2026, 4, 20); // May 20, 2026
  const d4 = new Date(2026, 5, 1); // June 1, 2026

  it("isSameDay accurately compares dates regardless of hours/minutes", () => {
    expect(isSameDay(d1, d2)).toBe(true);
    expect(isSameDay(d1, d3)).toBe(false);
    expect(isSameDay(undefined, d1)).toBe(false);
  });

  it("isSameMonth checks same year and month", () => {
    expect(isSameMonth(d1, d3)).toBe(true);
    expect(isSameMonth(d1, d4)).toBe(false);
  });

  it("isDateInRange checks bounds inclusive", () => {
    expect(isDateInRange(d1, d1, d3)).toBe(true);
    expect(isDateInRange(new Date(2026, 4, 18), d1, d3)).toBe(true);
    expect(isDateInRange(d4, d1, d3)).toBe(false);
    expect(isDateInRange(d1, undefined, d3)).toBe(false);
  });

  it("isDateBefore and isDateAfter compare properly", () => {
    expect(isDateBefore(d1, d3)).toBe(true);
    expect(isDateBefore(d3, d1)).toBe(false);
    expect(isDateAfter(d3, d1)).toBe(true);
  });

  it("formatMonthYear formats with Intl", () => {
    const formatted = formatMonthYear(new Date(2026, 0, 1), "en-US");
    expect(formatted.toLowerCase()).toContain("january");
    expect(formatted).toContain("2026");
  });

  it("formats local time and datetime input values", () => {
    const date = new Date(2026, 5, 15, 9, 5, 3);
    expect(formatTimeInput(date)).toBe("09:05");
    expect(formatTimeInput(date, true)).toBe("09:05:03");
    expect(formatDateTimeInput(date)).toBe("2026-06-15T09:05");
    expect(formatDateTimeInput(date, true)).toBe("2026-06-15T09:05:03");
  });

  it("parses time input values strictly", () => {
    expect(parseTimeInput("09:05")).toEqual({ hours: 9, minutes: 5, seconds: 0 });
    expect(parseTimeInput("23:59:58")).toEqual({ hours: 23, minutes: 59, seconds: 58 });
    expect(parseTimeInput("9:05")).toEqual({ hours: 9, minutes: 5, seconds: 0 });
    expect(parseTimeInput("24:00")).toBeNull();
    expect(parseTimeInput("09:60")).toBeNull();
    expect(parseTimeInput("09:05:60")).toBeNull();
    expect(parseTimeInput("9:5")).toBeNull();
    expect(parseTimeInput("")).toBeNull();
  });

  it("combines a date with time and reads time parts", () => {
    const date = new Date(2026, 5, 15, 1, 2, 3);
    expect(getTimeParts(date)).toEqual({ hours: 1, minutes: 2, seconds: 3 });

    const combined = withTime(date, { hours: 14, minutes: 30 });
    expect(combined.getFullYear()).toBe(2026);
    expect(combined.getMonth()).toBe(5);
    expect(combined.getDate()).toBe(15);
    expect(combined.getHours()).toBe(14);
    expect(combined.getMinutes()).toBe(30);
    expect(combined.getSeconds()).toBe(0);
  });

  it("rounds times down to the configured step", () => {
    expect(roundTimeToStep({ hours: 9, minutes: 7, seconds: 45 }, 60)).toEqual({
      hours: 9,
      minutes: 7,
      seconds: 0,
    });
    expect(roundTimeToStep({ hours: 9, minutes: 7, seconds: 45 }, 300)).toEqual({
      hours: 9,
      minutes: 5,
      seconds: 0,
    });
    expect(roundTimeToStep({ hours: 9, minutes: 7, seconds: 45 }, Number.NaN)).toEqual({
      hours: 9,
      minutes: 7,
      seconds: 0,
    });
    expect(
      roundTimeToStep({ hours: 9, minutes: 7, seconds: 45 }, Number.POSITIVE_INFINITY),
    ).toEqual({
      hours: 9,
      minutes: 7,
      seconds: 0,
    });
    expect(roundTimeToStep({ hours: 9, minutes: 7, seconds: 45 }, 900)).toEqual({
      hours: 9,
      minutes: 0,
      seconds: 0,
    });
    expect(roundTimeToStep({ hours: 23, minutes: 59 }, 3600)).toEqual({
      hours: 23,
      minutes: 0,
      seconds: 0,
    });
  });

  it("getWeekdays returns 7 days starting from Monday or Sunday", () => {
    const monFirst = getWeekdays("en-US", 1);
    expect(monFirst.length).toBe(7);
    const sunFirst = getWeekdays("en-US", 0);
    expect(sunFirst.length).toBe(7);
  });

  it("getCalendarGrid returns full grid multiples of 7", () => {
    const grid = getCalendarGrid(2026, 4, 1); // May 2026
    expect(grid.length % 7).toBe(0);
    const currentMonthDays = grid.filter((d) => d.isCurrentMonth);
    expect(currentMonthDays.length).toBe(31);
  });

  it("supports any week-start day, not only Monday and Sunday", () => {
    const saturdayFirst = getWeekdays("en-US", 6);
    expect(saturdayFirst[0]).toContain("Sat");

    const grid = getCalendarGrid(2026, 4, 0); // May 2026, Sunday first
    expect(grid[0]?.date.getDay()).toBe(0);
  });

  it("reads locale week info and resolves preferred calendars", () => {
    expect(getLocaleWeekInfo("en-US").firstDay).toBe(0);
    expect(getLocaleWeekInfo("vi-VN").firstDay).toBe(1);
    expect(resolveCalendarId("fa-IR", "auto")).toBe("persian");
    expect(resolveCalendarId("en-US")).toBe("gregory");
    expect(resolveCalendarId("default", "auto")).toBe(
      resolveCalendarId(new Intl.DateTimeFormat().resolvedOptions().locale, "auto"),
    );
  });

  it("supports solar calendars without Temporal", () => {
    const buddhist = createCalendarSystem("buddhist");
    expect(buddhist).not.toBeNull();
    expect(buddhist?.getDate(new Date(2020, 0, 1)).year).toBe(2563);
    expect(buddhist?.formatYear(new Date(2020, 0, 1), "en-US")).toContain("2563");
  });

  it("formats the Japanese era of the actual date, not January 1", () => {
    const japanese = createCalendarSystem("japanese");
    expect(japanese).not.toBeNull();
    // May 2019 is Reiwa 1; January 1 of 2019 was still Heisei 31.
    expect(japanese?.formatYear(new Date(2019, 4, 1), "en-US")).toContain("Reiwa");
    expect(japanese?.formatYear(new Date(2019, 4, 1), "en-US")).not.toContain("Heisei");
  });

  it("labels Japanese transition years with every era they span", () => {
    const japanese = createCalendarSystem("japanese");
    expect(japanese).not.toBeNull();
    expect(japanese?.formatYear(new Date(2019, 0, 1), "en-US")).toContain("Heisei");
    expect(japanese?.formatYear(new Date(2019, 4, 1), "en-US")).toContain("Reiwa");

    const transitionLabel = japanese?.formatYearValue(2019, "en-US") ?? "";
    expect(transitionLabel).toContain("Heisei");
    expect(transitionLabel).toContain("Reiwa");

    const stableLabel = japanese?.formatYearValue(2020, "en-US") ?? "";
    expect(stableLabel).toContain("Reiwa");
    expect(stableLabel).not.toContain("–");
  });

  it("supports leap months in lunisolar calendars", () => {
    const hebrew = createCalendarSystem("hebrew");
    expect(hebrew).not.toBeNull();
    expect(hebrew?.getMonthsInYear(5782)).toBe(13);
    expect(hebrew?.getMonthOptions(5782, "en-US", "short")).toHaveLength(13);
    expect(hebrew?.formatMonthYear(new Date(2022, 0, 1), "en-US")).toContain("5782");
  });

  it("uses Temporal for non-Gregorian calendar arithmetic", () => {
    const persian = createCalendarSystem("persian");
    expect(persian).not.toBeNull();

    const januaryFirst = new Date(2020, 0, 1);
    expect(persian?.getDate(januaryFirst)).toEqual({ year: 1398, month: 10, day: 11 });

    const grid = persian?.getGrid(januaryFirst, 0, januaryFirst) ?? [];
    const currentMonthDays = grid.filter((day) => day.isCurrentMonth);
    expect(currentMonthDays).toHaveLength(30);
    expect(currentMonthDays[0]?.date.getMonth()).toBe(11);
    expect(currentMonthDays[0]?.date.getDate()).toBe(22);
  });

  it("handles prototype IDs, two-digit years, month-end/leap clamping, and roc", () => {
    expect(createCalendarSystem("toString")).toBeNull();
    expect(createCalendarSystem("constructor")).toBeNull();

    const greg = createCalendarSystem("gregory")!;
    expect(greg.getDaysInMonth(0, 2)).toBe(29);
    const year50 = greg.toDate({ year: 50, month: 1, day: 15 });
    expect(greg.addMonths(year50, 1).getFullYear()).toBe(50);
    expect(formatDateInput(year50)).toBe("0050-01-15");

    const grid50 = getCalendarGrid(50, 0, 1);
    expect(grid50.find((d) => d.isCurrentMonth)?.date.getFullYear()).toBe(50);

    const jan31 = greg.toDate({ year: 2026, month: 1, day: 31 });
    expect(greg.getDate(greg.addMonths(jan31, 1))).toEqual({ year: 2026, month: 2, day: 28 });

    const feb29 = greg.toDate({ year: 2024, month: 2, day: 29 });
    expect(greg.getDate(greg.addYears(feb29, 1))).toEqual({ year: 2025, month: 2, day: 28 });

    const roc = createCalendarSystem("roc")!;
    expect(roc.getDate(new Date(2026, 0, 1)).year).toBe(115);
  });
});
