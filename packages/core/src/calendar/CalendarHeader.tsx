import type { CalendarDateParts, CalendarSystem, CalendarYearFormat } from "@punctul/shared/date";
import { cn } from "@punctul/shared/style";
import type { ShinDensity } from "@punctul/tokens";
import { Button } from "../button";
import { NativeSelect } from "../select/native";
import { CALENDAR_YEARS_PER_PAGE } from "./calendar-constants";
import type { CalendarCaptionLayout } from "./types";
import type { CalendarView } from "./use-calendar-view";

export interface CalendarMonthOptionItem {
  value: number;
  label: string;
  disabled: boolean;
}

export interface CalendarYearOptionItem {
  value: number;
  label: string;
  disabled: boolean;
}

interface CalendarHeaderProps {
  density: ShinDensity | undefined;
  captionLayout: CalendarCaptionLayout;
  view: CalendarView;
  currentMonth: Date;
  visibleDate: CalendarDateParts;
  calendarSystem: CalendarSystem;
  locale: string;
  calendarId: string;
  yearFormat: CalendarYearFormat;
  monthOptions: readonly CalendarMonthOptionItem[];
  yearOptions: readonly CalendarYearOptionItem[];
  showMonthSelect: boolean;
  showYearSelect: boolean;
  monthLabel: string;
  yearLabel: string;
  previousLabel?: string | undefined;
  nextLabel?: string | undefined;
  previousDisabled?: boolean | undefined;
  nextDisabled?: boolean | undefined;
  onStep: (direction: 1 | -1) => void;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
  onSetView: (view: CalendarView) => void;
}

/**
 * Internal Calendar header. Keeps label, native-select and level captions in
 * one place without branching the whole Calendar component.
 */
export function CalendarHeader({
  density,
  captionLayout,
  view,
  currentMonth,
  visibleDate,
  calendarSystem,
  locale,
  calendarId,
  yearFormat,
  monthOptions,
  yearOptions,
  showMonthSelect,
  showYearSelect,
  monthLabel,
  yearLabel,
  previousLabel,
  nextLabel,
  previousDisabled = false,
  nextDisabled = false,
  onStep,
  onSelectMonth,
  onSelectYear,
  onSetView,
}: CalendarHeaderProps) {
  const resolvedPreviousLabel =
    previousLabel ??
    (captionLayout === "level"
      ? view === "year"
        ? "Previous 12 years"
        : view === "month"
          ? "Previous Year"
          : "Previous Month"
      : "Previous Month");
  const resolvedNextLabel =
    nextLabel ??
    (captionLayout === "level"
      ? view === "year"
        ? "Next 12 years"
        : view === "month"
          ? "Next Year"
          : "Next Month"
      : "Next Month");

  const monthYearLabel = calendarSystem.formatMonthYear(currentMonth, locale);
  const monthLabelText = monthOptions[visibleDate.month - 1]?.label ?? monthYearLabel;

  const yearPageStart =
    Math.floor(visibleDate.year / CALENDAR_YEARS_PER_PAGE) * CALENDAR_YEARS_PER_PAGE;
  const levelLabel =
    view === "year"
      ? `${calendarSystem.formatYearValue(yearPageStart, locale, yearFormat)} – ${calendarSystem.formatYearValue(
          yearPageStart + CALENDAR_YEARS_PER_PAGE - 1,
          locale,
          yearFormat,
        )}`
      : view === "month"
        ? calendarSystem.formatYear(currentMonth, locale, yearFormat)
        : monthYearLabel;

  return (
    <div className="shin-calendar-header">
      <Button
        variant="ghost"
        density={density}
        iconOnly
        disabled={previousDisabled}
        aria-label={resolvedPreviousLabel}
        onClick={() => onStep(-1)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </Button>

      {captionLayout === "label" ? (
        <div className="shin-calendar-title" id={calendarId} aria-live="polite">
          {monthYearLabel}
        </div>
      ) : captionLayout === "level" ? (
        <div className="shin-calendar-caption shin-calendar-caption-level">
          {view === "day" ? (
            <Button variant="ghost" density={density} onClick={() => onSetView("month")}>
              {monthYearLabel}
            </Button>
          ) : view === "month" ? (
            <Button variant="ghost" density={density} onClick={() => onSetView("year")}>
              {calendarSystem.formatYear(currentMonth, locale, yearFormat)}
            </Button>
          ) : (
            <span className="shin-calendar-level-title">{levelLabel}</span>
          )}
          <span id={calendarId} className="shin-sr-text" aria-live="polite">
            {levelLabel}
          </span>
        </div>
      ) : (
        <div className="shin-calendar-caption">
          {showMonthSelect ? (
            <NativeSelect
              className="shin-calendar-select"
              density={density}
              aria-label={monthLabel}
              value={visibleDate.month}
              onChange={(event) => onSelectMonth(Number(event.target.value))}
            >
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          ) : (
            <span className="shin-calendar-title">{monthLabelText}</span>
          )}
          {showYearSelect ? (
            <NativeSelect
              className="shin-calendar-select"
              density={density}
              aria-label={yearLabel}
              value={visibleDate.year}
              onChange={(event) => onSelectYear(Number(event.target.value))}
            >
              {yearOptions.map((option) => (
                <option key={option.value} value={option.value} disabled={option.disabled}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>
          ) : (
            <span className={cn("shin-calendar-title", "shin-calendar-title-year")}>
              {calendarSystem.formatYear(currentMonth, locale, yearFormat)}
            </span>
          )}
          <span id={calendarId} className="shin-sr-text" aria-live="polite">
            {monthYearLabel}
          </span>
        </div>
      )}

      <Button
        variant="ghost"
        density={density}
        iconOnly
        disabled={nextDisabled}
        aria-label={resolvedNextLabel}
        onClick={() => onStep(1)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </Button>
    </div>
  );
}
