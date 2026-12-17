import type {
  CalendarMonthFormat,
  CalendarWeekStart,
  CalendarYearFormat,
} from "@punctul/shared/date";
import type { ShinDensity } from "@punctul/tokens";
import type { ComponentProps } from "react";

export type CalendarDensity = ShinDensity;

export type CalendarMode = "single" | "multiple" | "range";

export type CalendarCaptionLayout =
  | "label"
  | "dropdown"
  | "dropdown-months"
  | "dropdown-years"
  | "level";

export interface DateRange {
  from?: Date | undefined;
  to?: Date | undefined;
}

export interface CalendarCaptionProps {
  /**
   * Header layout: a text label, native month/year selects, one partial select,
   * or the drill-up month/year level grids (default: "label").
   */
  captionLayout?: CalendarCaptionLayout | undefined;
  /**
   * Bounds for the year list, in the active calendar's year numbering
   * (defaults to today ±100/+10 years).
   */
  yearRange?: readonly [number, number] | undefined;
  /** Reverse the year list (newest first). */
  reverseYears?: boolean | undefined;
  /** Month label format used by dropdowns and the month level grid. */
  monthFormat?: CalendarMonthFormat | undefined;
  /** Year label format used by dropdowns and the year level grid. */
  yearFormat?: CalendarYearFormat | undefined;
  /** Show a "Today" shortcut below the calendar. */
  showTodayButton?: boolean | undefined;
  /** Text for the Today shortcut (default: "Today"). */
  todayLabel?: string | undefined;
  /** Accessible label for the previous navigation button (default depends on the active view). */
  previousLabel?: string | undefined;
  /** Accessible label for the next navigation button (default depends on the active view). */
  nextLabel?: string | undefined;
  /** Accessible label for the month dropdown (default: "Select month"). */
  monthLabel?: string | undefined;
  /** Accessible label for the year dropdown (default: "Select year"). */
  yearLabel?: string | undefined;
}

export interface CalendarProps
  extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue">,
    CalendarCaptionProps {
  mode?: "single" | undefined;
  selected?: Date | undefined;
  defaultSelected?: Date | undefined;
  onSelect?: ((date: Date | undefined) => void) | undefined;
  month?: Date | undefined;
  defaultMonth?: Date | undefined;
  onMonthChange?: ((month: Date) => void) | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: ((date: Date) => boolean) | undefined;
  locale?: string | undefined;
  density?: CalendarDensity | undefined;
  firstDayOfWeek?: CalendarWeekStart | undefined;
  /** Calendar system identifier, e.g. "buddhist", "persian", "japanese"; "auto" follows the locale. */
  calendar?: string | undefined;
  /** Accessible name for the calendar group (default: "Calendar"). */
  label?: string | undefined;
  /** Explicit "today" for deterministic SSR/tests. */
  today?: Date | undefined;
}

export interface RangeCalendarProps
  extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue">,
    CalendarCaptionProps {
  mode: "range";
  selected?: DateRange | undefined;
  defaultSelected?: DateRange | undefined;
  onSelect?: ((range: DateRange | undefined) => void) | undefined;
  month?: Date | undefined;
  defaultMonth?: Date | undefined;
  onMonthChange?: ((month: Date) => void) | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: ((date: Date) => boolean) | undefined;
  locale?: string | undefined;
  density?: CalendarDensity | undefined;
  firstDayOfWeek?: CalendarWeekStart | undefined;
  /** Calendar system identifier, e.g. "buddhist", "persian", "japanese"; "auto" follows the locale. */
  calendar?: string | undefined;
  /** Accessible name for the calendar group (default: "Calendar"). */
  label?: string | undefined;
  /** Explicit "today" for deterministic SSR/tests. */
  today?: Date | undefined;
}

export interface MultipleCalendarProps
  extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue">,
    CalendarCaptionProps {
  mode: "multiple";
  selected?: Date[] | undefined;
  defaultSelected?: Date[] | undefined;
  onSelect?: ((dates: Date[]) => void) | undefined;
  month?: Date | undefined;
  defaultMonth?: Date | undefined;
  onMonthChange?: ((month: Date) => void) | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: ((date: Date) => boolean) | undefined;
  locale?: string | undefined;
  density?: CalendarDensity | undefined;
  firstDayOfWeek?: CalendarWeekStart | undefined;
  /** Calendar system identifier, e.g. "buddhist", "persian", "japanese"; "auto" follows the locale. */
  calendar?: string | undefined;
  /** Accessible name for the calendar group (default: "Calendar"). */
  label?: string | undefined;
  /** Explicit "today" for deterministic SSR/tests. */
  today?: Date | undefined;
}

export type AnyCalendarProps = CalendarProps | RangeCalendarProps | MultipleCalendarProps;
