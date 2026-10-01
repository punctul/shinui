/**
 * Zero-dependency pure JavaScript Date arithmetic & Intl helpers for ShinUI.
 */

export * from "./calendar-system";

import { type CalendarWeekStart, getCachedDateTimeFormat } from "./calendar-system";

export function isSameMonth(d1?: Date, d2?: Date): boolean {
  if (!d1 || !d2) return false;
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
}

export function isDateInRange(date: Date, from?: Date, to?: Date): boolean {
  if (!from || !to) return false;
  const time = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const fromTime = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const toTime = new Date(to.getFullYear(), to.getMonth(), to.getDate()).getTime();
  return time >= fromTime && time <= toTime;
}

export function isDateBefore(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime();
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime();
  return t1 < t2;
}

export function isDateAfter(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime();
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime();
  return t1 > t2;
}

export function formatMonthYear(date: Date, locale = "default"): string {
  return getCachedDateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a Date as a local-time `YYYY-MM-DD` value suitable for
 * `<input type="date">` and FormData.
 *
 * Never use `toISOString().slice(0, 10)` for calendar dates: it converts local
 * midnight to UTC, which shifts the day backwards in positive UTC offsets.
 */
export function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface TimeParts {
  hours: number;
  minutes: number;
  seconds?: number;
}

export function getTimeParts(date: Date): TimeParts {
  return {
    hours: date.getHours(),
    minutes: date.getMinutes(),
    seconds: date.getSeconds(),
  };
}

/**
 * Formats the local time of a Date as `HH:mm`, or `HH:mm:ss` when requested.
 * Suitable for the `value`/`min`/`max` of a native `<input type="time">`.
 */
export function formatTimeInput(date: Date, includeSeconds = false): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  if (!includeSeconds) return `${hours}:${minutes}`;
  return `${hours}:${minutes}:${String(date.getSeconds()).padStart(2, "0")}`;
}

/**
 * Formats a Date as a local-time `YYYY-MM-DDTHH:mm[:ss]` value suitable for
 * `<input type="datetime-local">` and FormData.
 *
 * Kept in local time for the same reason as `formatDateInput`: `toISOString`
 * would shift the wall-clock time across UTC offsets.
 */
export function formatDateTimeInput(date: Date, includeSeconds = false): string {
  return `${formatDateInput(date)}T${formatTimeInput(date, includeSeconds)}`;
}

const TIME_INPUT_PATTERN = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/;

/** Parses an `HH:mm[:ss]` time input value; returns `null` for invalid values. */
export function parseTimeInput(value: string): TimeParts | null {
  const match = TIME_INPUT_PATTERN.exec(value);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] === undefined ? 0 : Number(match[3]);
  if (hours > 23 || minutes > 59 || seconds > 59) return null;

  return { hours, minutes, seconds };
}

/** Combines the local calendar day of `date` with `time`. */
export function withTime(date: Date, time: TimeParts): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.hours,
    time.minutes,
    time.seconds ?? 0,
    0,
  );
}

/** Floors a time to the nearest step in seconds, wrapping at 24 hours. */
export function roundTimeToStep(time: TimeParts, stepSeconds: number): TimeParts {
  const step = Number.isFinite(stepSeconds)
    ? Math.min(86400, Math.max(1, Math.trunc(stepSeconds)))
    : 60;
  const total = time.hours * 3600 + time.minutes * 60 + (time.seconds ?? 0);
  const rounded = Math.floor(total / step) * step;

  return {
    hours: Math.floor(rounded / 3600) % 24,
    minutes: Math.floor((rounded % 3600) / 60),
    seconds: rounded % 60,
  };
}

export function getWeekdays(
  locale = "default",
  firstDayOfWeek: CalendarWeekStart = 1,
  format: "short" | "long" | "narrow" = "short",
): string[] {
  const baseDate = new Date(2023, 0, 1); // Sunday Jan 1, 2023
  const days: string[] = [];
  const formatter = getCachedDateTimeFormat(locale, { weekday: format });

  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + firstDayOfWeek + i);
    days.push(formatter.format(d));
  }
  return days;
}
