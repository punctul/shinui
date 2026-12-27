/**
 * Calendar-system abstraction for ShinUI.
 *
 * The default calendar is Gregorian. Solar calendars that share the Gregorian
 * month structure (Buddhist, Japanese era, ROC) are supported without any
 * dependency. Other calendars (Persian, Islamic, Hebrew, Coptic, …) use the
 * native Temporal API when the runtime provides it, and fall back to Gregorian
 * otherwise. `Intl` is used for formatting only; it is never used to infer
 * calendar arithmetic.
 */

export type CalendarWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type CalendarMonthFormat = "numeric" | "2-digit" | "long" | "short" | "narrow";
export type CalendarYearFormat = "numeric" | "2-digit";

export interface CalendarDateParts {
  year: number;
  /** 1-based month in the active calendar. */
  month: number;
  day: number;
}

export interface CalendarDay {
  date: Date;
  /** Day number in the active calendar (1-based). */
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

export interface CalendarMonthOption {
  /** 1-based month in the active calendar. */
  value: number;
  label: string;
}

export interface CalendarSystem {
  readonly id: string;
  /** Convert a local Gregorian Date into the active calendar's fields. */
  getDate(date: Date): CalendarDateParts;
  /** Convert the active calendar's fields into a local Gregorian Date. */
  toDate(parts: CalendarDateParts): Date;
  getDaysInMonth(year: number, month: number): number;
  getMonthsInYear(year: number): number;
  startOfMonth(date: Date): Date;
  addMonths(date: Date, amount: number): Date;
  addYears(date: Date, amount: number): Date;
  isSameMonth(a: Date, b: Date): boolean;
  getGrid(date: Date, firstDayOfWeek: CalendarWeekStart, today?: Date): CalendarDay[];
  getMonthOptions(
    year: number,
    locale: string,
    format?: CalendarMonthFormat,
  ): CalendarMonthOption[];
  formatMonthYear(date: Date, locale: string): string;
  formatYear(date: Date, locale: string, format?: CalendarYearFormat): string;
  formatYearValue(year: number, locale: string, format?: CalendarYearFormat): string;
  formatFullDate(date: Date, locale: string): string;
}

interface TemporalPlainDate {
  readonly calendarId: string;
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly monthsInYear: number;
  readonly daysInMonth: number;
  withCalendar(calendar: string): TemporalPlainDate;
  with(fields: { year?: number; month?: number; day?: number }): TemporalPlainDate;
  add(duration: { days?: number; months?: number; years?: number }): TemporalPlainDate;
  toLocaleString(locale?: string | string[], options?: Intl.DateTimeFormatOptions): string;
}

interface TemporalPlainDateConstructor {
  from(
    input: string | { year: number; month: number; day: number; calendar?: string },
  ): TemporalPlainDate;
}

interface TemporalGlobal {
  readonly PlainDate: TemporalPlainDateConstructor;
}

const SOLAR_CALENDARS: Readonly<Record<string, { calendar: string; yearOffset: number }>> = {
  gregory: { calendar: "gregory", yearOffset: 0 },
  buddhist: { calendar: "buddhist", yearOffset: 543 },
  japanese: { calendar: "japanese", yearOffset: 0 },
  roc: { calendar: "roc", yearOffset: -1911 },
};

function getTemporal(): TemporalGlobal | null {
  const candidate = (globalThis as { Temporal?: unknown }).Temporal;
  if (!candidate || typeof candidate !== "object") return null;
  const plainDate = (candidate as { PlainDate?: unknown }).PlainDate;
  if (!plainDate || (typeof plainDate !== "object" && typeof plainDate !== "function")) {
    return null;
  }
  if (typeof (plainDate as { from?: unknown }).from !== "function") return null;
  return candidate as TemporalGlobal;
}

const FORMATTER_CACHE_LIMIT = 200;
const formatterCache = new Map<string, Intl.DateTimeFormat>();

/**
 * Returns a cached `Intl.DateTimeFormat` for a locale/options pair.
 * Formatter construction is expensive; reuse is what keeps repeated formatting
 * in render paths cheap for calendars, date pickers, and weekday headers.
 */
export function getCachedDateTimeFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    if (formatterCache.size >= FORMATTER_CACHE_LIMIT) {
      const oldest = formatterCache.keys().next().value;
      if (oldest !== undefined) formatterCache.delete(oldest);
    }
    formatter = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter;
}

function localDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date;
}

/** True when both dates fall on the same local calendar day. */
export function isSameDay(d1?: Date, d2?: Date): boolean {
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function buildGrid(
  firstOfMonth: Date,
  daysInMonth: number,
  firstDayOfWeek: CalendarWeekStart,
  today: Date | undefined,
  resolve: (date: Date) => { dayNumber: number; isCurrentMonth: boolean },
): CalendarDay[] {
  const offset = (firstOfMonth.getDay() - firstDayOfWeek + 7) % 7;
  const total = Math.ceil((offset + daysInMonth) / 7) * 7;
  const start = new Date(firstOfMonth);
  start.setDate(firstOfMonth.getDate() - offset);

  const days: CalendarDay[] = [];
  for (let index = 0; index < total; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const parts = resolve(date);
    days.push({
      date,
      dayNumber: parts.dayNumber,
      isCurrentMonth: index >= offset && index < offset + daysInMonth && parts.isCurrentMonth,
      isToday: today ? isSameDay(date, today) : false,
    });
  }
  return days;
}

class SolarCalendarSystem implements CalendarSystem {
  constructor(
    readonly id: string,
    private readonly intlCalendar: string,
    /** Added to the Gregorian year to produce the calendar year. */
    private readonly yearOffset: number,
  ) {}

  getDate(date: Date): CalendarDateParts {
    return {
      year: date.getFullYear() + this.yearOffset,
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  }

  toDate(parts: CalendarDateParts): Date {
    return localDate(parts.year - this.yearOffset, parts.month, parts.day);
  }

  getDaysInMonth(year: number, month: number): number {
    return localDate(year - this.yearOffset, month + 1, 0).getDate();
  }

  getMonthsInYear(): number {
    return 12;
  }

  startOfMonth(date: Date): Date {
    const parts = this.getDate(date);
    return this.toDate({ year: parts.year, month: parts.month, day: 1 });
  }

  addMonths(date: Date, amount: number): Date {
    const parts = this.getDate(date);
    const shifted = localDate(parts.year - this.yearOffset, parts.month + amount, 1);
    const year = shifted.getFullYear() + this.yearOffset;
    const month = shifted.getMonth() + 1;
    const day = Math.min(parts.day, this.getDaysInMonth(year, month));
    return this.toDate({ year, month, day });
  }

  addYears(date: Date, amount: number): Date {
    const parts = this.getDate(date);
    const year = parts.year + amount;
    const day = Math.min(parts.day, this.getDaysInMonth(year, parts.month));
    return this.toDate({ year, month: parts.month, day });
  }

  isSameMonth(a: Date, b: Date): boolean {
    const left = this.getDate(a);
    const right = this.getDate(b);
    return left.year === right.year && left.month === right.month;
  }

  getGrid(date: Date, firstDayOfWeek: CalendarWeekStart, today?: Date): CalendarDay[] {
    const parts = this.getDate(date);
    const first = this.toDate({ year: parts.year, month: parts.month, day: 1 });
    return buildGrid(
      first,
      this.getDaysInMonth(parts.year, parts.month),
      firstDayOfWeek,
      today,
      (day) => {
        const value = this.getDate(day);
        return {
          dayNumber: value.day,
          isCurrentMonth: value.year === parts.year && value.month === parts.month,
        };
      },
    );
  }

  getMonthOptions(year: number, locale: string, format: CalendarMonthFormat = "short") {
    return Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      return { value: month, label: this.formatMonth(year, month, locale, format) };
    });
  }

  formatMonth(year: number, month: number, locale: string, format: CalendarMonthFormat): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.intlCalendar,
      month: format,
    }).format(this.toDate({ year, month, day: 1 }));
  }

  formatMonthYear(date: Date, locale: string): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.intlCalendar,
      month: "long",
      year: "numeric",
    }).format(date);
  }

  private formatYearDate(date: Date, locale: string, format: CalendarYearFormat): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.intlCalendar,
      year: format,
      ...(this.intlCalendar === "japanese" ? { era: "short" as const } : {}),
    }).format(date);
  }

  formatYear(date: Date, locale: string, format: CalendarYearFormat = "numeric"): string {
    // Format the actual date: Japanese era years start mid-year, so formatting
    // January 1 of the same Gregorian year would report the previous era.
    return this.formatYearDate(date, locale, format);
  }

  formatYearValue(year: number, locale: string, format: CalendarYearFormat = "numeric"): string {
    const start = this.toDate({ year, month: 1, day: 1 });
    if (this.intlCalendar !== "japanese") {
      return this.formatYearDate(start, locale, format);
    }
    // A Gregorian year can span two Japanese eras; show both so the year label
    // agrees with month headers for every month of a transition year.
    const end = this.toDate({ year, month: 12, day: 31 });
    const startLabel = this.formatYearDate(start, locale, format);
    const endLabel = this.formatYearDate(end, locale, format);
    return startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`;
  }

  formatFullDate(date: Date, locale: string): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.intlCalendar,
      dateStyle: "full",
    }).format(date);
  }
}

class TemporalCalendarSystem implements CalendarSystem {
  constructor(
    readonly id: string,
    private readonly temporal: TemporalGlobal,
  ) {}

  private toTemporal(parts: CalendarDateParts): TemporalPlainDate {
    return this.temporal.PlainDate.from({
      year: parts.year,
      month: parts.month,
      day: parts.day,
      calendar: this.id,
    });
  }

  private fromDate(date: Date): TemporalPlainDate {
    return this.temporal.PlainDate.from({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    }).withCalendar(this.id);
  }

  getDate(date: Date): CalendarDateParts {
    const value = this.fromDate(date);
    return { year: value.year, month: value.month, day: value.day };
  }

  toDate(parts: CalendarDateParts): Date {
    const iso = this.toTemporal(parts).withCalendar("iso8601");
    return localDate(iso.year, iso.month, iso.day);
  }

  getDaysInMonth(year: number, month: number): number {
    return this.toTemporal({ year, month, day: 1 }).daysInMonth;
  }

  getMonthsInYear(year: number): number {
    return this.toTemporal({ year, month: 1, day: 1 }).monthsInYear;
  }

  startOfMonth(date: Date): Date {
    const parts = this.getDate(date);
    return this.toDate({ year: parts.year, month: parts.month, day: 1 });
  }

  addMonths(date: Date, amount: number): Date {
    const next = this.fromDate(date).add({ months: amount }).withCalendar("iso8601");
    return localDate(next.year, next.month, next.day);
  }

  addYears(date: Date, amount: number): Date {
    const next = this.fromDate(date).add({ years: amount }).withCalendar("iso8601");
    return localDate(next.year, next.month, next.day);
  }

  isSameMonth(a: Date, b: Date): boolean {
    const left = this.getDate(a);
    const right = this.getDate(b);
    return left.year === right.year && left.month === right.month;
  }

  getGrid(date: Date, firstDayOfWeek: CalendarWeekStart, today?: Date): CalendarDay[] {
    const parts = this.getDate(date);
    const first = this.toDate({ year: parts.year, month: parts.month, day: 1 });
    return buildGrid(
      first,
      this.getDaysInMonth(parts.year, parts.month),
      firstDayOfWeek,
      today,
      (day) => {
        const value = this.getDate(day);
        return {
          dayNumber: value.day,
          isCurrentMonth: value.year === parts.year && value.month === parts.month,
        };
      },
    );
  }

  getMonthOptions(year: number, locale: string, format: CalendarMonthFormat = "short") {
    const months = this.getMonthsInYear(year);
    return Array.from({ length: months }, (_, index) => {
      const month = index + 1;
      return {
        value: month,
        label: getCachedDateTimeFormat(locale, {
          calendar: this.id,
          month: format,
        }).format(this.toDate({ year, month, day: 1 })),
      };
    });
  }

  formatMonthYear(date: Date, locale: string): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.id,
      month: "long",
      year: "numeric",
    }).format(date);
  }

  private formatYearDate(date: Date, locale: string, format: CalendarYearFormat): string {
    return getCachedDateTimeFormat(locale, {
      calendar: this.id,
      year: format,
    }).format(date);
  }

  formatYear(date: Date, locale: string, format: CalendarYearFormat = "numeric"): string {
    // Format the actual date: era years can start mid-year (see the solar version).
    return this.formatYearDate(date, locale, format);
  }

  formatYearValue(year: number, locale: string, format: CalendarYearFormat = "numeric"): string {
    return this.formatYearDate(this.toDate({ year, month: 1, day: 1 }), locale, format);
  }

  formatFullDate(date: Date, locale: string): string {
    return getCachedDateTimeFormat(locale, { calendar: this.id, dateStyle: "full" }).format(date);
  }
}

/** Shared Gregorian system; never null and safe as a fallback. */
export const GREGORIAN_CALENDAR_SYSTEM: CalendarSystem = new SolarCalendarSystem(
  "gregory",
  "gregory",
  0,
);

/**
 * Creates a calendar system for the given BCP 47 calendar identifier.
 * Returns `null` when the runtime cannot provide calendar arithmetic for it.
 */
export function createCalendarSystem(id: string): CalendarSystem | null {
  const normalized = id === "iso8601" ? "gregory" : id;
  if (normalized === "gregory") return GREGORIAN_CALENDAR_SYSTEM;
  const solar = Object.hasOwn(SOLAR_CALENDARS, normalized)
    ? SOLAR_CALENDARS[normalized]
    : undefined;
  if (solar) {
    return new SolarCalendarSystem(normalized, solar.calendar, solar.yearOffset);
  }

  const temporal = getTemporal();
  if (!temporal) return null;
  try {
    temporal.PlainDate.from({
      year: 2020,
      month: 1,
      day: 1,
      calendar: normalized,
    });
    return new TemporalCalendarSystem(normalized, temporal);
  } catch {
    return null;
  }
}

/**
 * Resolves the calendar identifier for a locale.
 *
 * - An explicit identifier wins.
 * - `"auto"` follows the locale's preferred calendar (CLDR), falling back to
 *   the default calendar of `Intl.DateTimeFormat`.
 * - Omitted keeps Gregorian for backwards compatibility.
 */
export function resolveCalendarId(locale: string, calendar?: string): string {
  if (calendar && calendar !== "auto") return calendar;
  if (calendar !== "auto") return "gregory";

  const tag = locale === "default" ? new Intl.DateTimeFormat().resolvedOptions().locale : locale;

  try {
    const localeInfo = new Intl.Locale(tag) as Intl.Locale & {
      getCalendars?: () => string[];
    };
    const calendars = localeInfo.getCalendars?.();
    if (calendars?.[0]) return calendars[0];
  } catch {
    // Ignore malformed locales and fall through to Intl.DateTimeFormat.
  }

  try {
    return new Intl.DateTimeFormat(tag).resolvedOptions().calendar;
  } catch {
    return "gregory";
  }
}

export interface LocaleWeekInfo {
  /** 0 = Sunday … 6 = Saturday, matching `Date#getDay`. */
  firstDay: CalendarWeekStart;
  /** 0 = Sunday … 6 = Saturday. */
  weekend: number[];
}

/**
 * Reads the locale's first day of week and weekend from `Intl.Locale`.
 * Feature-detects both the method (current standard) and the legacy accessor.
 * Falls back to Monday/Saturday–Sunday when the runtime has no locale info.
 */
export function getLocaleWeekInfo(locale: string): LocaleWeekInfo {
  try {
    const tag = locale === "default" ? new Intl.DateTimeFormat().resolvedOptions().locale : locale;
    const localeInfo = new Intl.Locale(tag) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number; weekend: number[] };
      weekInfo?: { firstDay: number; weekend: number[] };
    };
    const info =
      typeof localeInfo.getWeekInfo === "function" ? localeInfo.getWeekInfo() : localeInfo.weekInfo;
    if (info) {
      return {
        firstDay: (info.firstDay % 7) as CalendarWeekStart,
        weekend: info.weekend.map((day) => day % 7),
      };
    }
  } catch {
    // Fall through to the conservative default.
  }

  return { firstDay: 1, weekend: [6, 0] };
}

/** Gregorian grid helper retained for direct consumers. */
export function getCalendarGrid(
  year: number,
  month: number,
  firstDayOfWeek: CalendarWeekStart = 1,
  today?: Date | undefined,
): CalendarDay[] {
  const firstOfMonth = localDate(year, month + 1, 1);
  const daysInMonth = localDate(year, month + 2, 0).getDate();
  return buildGrid(firstOfMonth, daysInMonth, firstDayOfWeek, today, (date) => ({
    dayNumber: date.getDate(),
    isCurrentMonth: date.getFullYear() === year && date.getMonth() === month,
  }));
}
