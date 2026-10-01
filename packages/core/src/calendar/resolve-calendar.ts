import {
  type CalendarSystem,
  createCalendarSystem,
  GREGORIAN_CALENDAR_SYSTEM,
  resolveCalendarId,
} from "@punctul/shared/date";

export interface ResolvedCalendar {
  /** Calendar id requested by the consumer/locale. */
  requestedId: string;
  /** Calendar used for rendering/formatting (Gregorian when unsupported). */
  system: CalendarSystem;
  /** Id to pass to Intl formatting. */
  formatId: string;
  /** True when the requested system could not be created. */
  fallback: boolean;
}

/**
 * Resolves a calendar request once for both Calendar and DatePicker. The
 * returned system is always usable; `fallback` lets callers mark unsupported
 * runtime/calendar pairs instead of silently pretending they are active.
 */
export function resolveCalendar(locale: string, calendar?: string): ResolvedCalendar {
  const requestedId = resolveCalendarId(locale, calendar);
  const system = createCalendarSystem(requestedId);
  return {
    requestedId,
    system: system ?? GREGORIAN_CALENDAR_SYSTEM,
    formatId: system ? requestedId : "gregory",
    fallback: system === null,
  };
}
