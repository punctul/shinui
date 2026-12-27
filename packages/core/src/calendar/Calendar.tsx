"use client";

import { useMounted } from "@punctul/primitives/sensors";
import { KEYS } from "@punctul/shared/constants";
import {
  type CalendarMonthFormat,
  GREGORIAN_CALENDAR_SYSTEM,
  getLocaleWeekInfo,
  isDateAfter,
  isDateBefore,
  isSameDay,
} from "@punctul/shared/date";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { type KeyboardEvent, useCallback, useEffect, useId, useMemo, useState } from "react";
import { CalendarDayGrid } from "./CalendarDayGrid";
import { CalendarFooter } from "./CalendarFooter";
import {
  CalendarHeader,
  type CalendarMonthOptionItem,
  type CalendarYearOptionItem,
} from "./CalendarHeader";
import { CalendarLevelGrid, type CalendarLevelItem } from "./CalendarLevelGrid";
import { CALENDAR_YEARS_PER_PAGE } from "./calendar-constants";
import { resolveCalendar } from "./resolve-calendar";
import type { AnyCalendarProps } from "./types";
import { type CalendarSelectionValue, useCalendar } from "./use-calendar";
import { useCalendarView } from "./use-calendar-view";

/**
 * ShinUI Calendar.
 * Pure Web Platform headless & styled calendar engine with 0 external dependencies.
 * Supports single date, multiple dates, and range selection in controlled & uncontrolled modes.
 */
export function Calendar(props: AnyCalendarProps) {
  const mode = props.mode ?? "single";
  const {
    density,
    locale = "default",
    firstDayOfWeek,
    calendar,
    minDate,
    maxDate,
    disabled: userDisabled,
    month: controlledMonth,
    defaultMonth,
    onMonthChange,
    selected: selectedProp,
    defaultSelected: defaultSelectedProp,
    onSelect: onSelectProp,
    today: todayProp,
    captionLayout = "label",
    yearRange,
    reverseYears = false,
    monthFormat,
    yearFormat = "numeric",
    showTodayButton = false,
    todayLabel = "Today",
    previousLabel,
    nextLabel,
    label = "Calendar",
    monthLabel = "Select month",
    yearLabel = "Select year",
    className,
    ...restProps
  } = props;

  const mounted = useMounted();
  const [clientToday, setClientToday] = useState<Date | undefined>(undefined);
  useEffect(() => {
    if (todayProp) return;
    setClientToday(new Date());
  }, [todayProp]);
  const today = todayProp ?? clientToday;
  // Keep SSR/hydration deterministic: use a stable locale until mounted, then
  // switch to the consumer/browser locale.
  const resolvedLocale = mounted ? locale : "en-US";

  // Calendar arithmetic is runtime-dependent for Temporal-backed systems
  // (Bun/Chrome/Firefox support it, Safari currently does not). Render the
  // deterministic Gregorian surface during SSR and the hydration pass, then
  // switch to the requested system after mount so server and client markup
  // cannot diverge.
  const resolvedCalendar = useMemo(
    () => resolveCalendar(resolvedLocale, calendar),
    [resolvedLocale, calendar],
  );
  const calendarSystem = mounted ? resolvedCalendar.system : GREGORIAN_CALENDAR_SYSTEM;
  const activeCalendarId = mounted ? resolvedCalendar.requestedId : "gregory";
  const calendarFallback = mounted && resolvedCalendar.fallback;
  const resolvedFirstDay = firstDayOfWeek ?? getLocaleWeekInfo(resolvedLocale).firstDay;
  const effectiveMonthFormat: CalendarMonthFormat =
    monthFormat ?? (captionLayout === "level" ? "short" : "long");

  const {
    currentMonth,
    setCurrentMonth,
    prevMonth,
    nextMonth,
    selected,
    selectDate,
    isSelected,
    isInRange,
    isDayDisabled,
    setHoveredDate,
    weekdays,
    weekdaysFull,
    gridDays,
    focusedDate,
    setFocusedDate,
    focusDate,
    focusRequest,
    moveFocusByPage,
    toDateKey,
    visibleDate,
  } = useCalendar({
    mode,
    locale: resolvedLocale,
    firstDayOfWeek: resolvedFirstDay,
    calendarSystem,
    today,
    selectedControlled: Object.hasOwn(props, "selected"),
    monthControlled: props.month !== undefined,
    minDate,
    maxDate,
    disabled: userDisabled,
    month: controlledMonth,
    defaultMonth,
    onMonthChange,
    selected: selectedProp as CalendarSelectionValue,
    defaultSelected: defaultSelectedProp as CalendarSelectionValue,
    onSelect: onSelectProp as ((val: CalendarSelectionValue) => void) | undefined,
  });

  const { view, setView } = useCalendarView(captionLayout);
  const calendarId = useId();
  const [slideDirection, setSlideDirection] = useState<"prev" | "next" | undefined>(undefined);

  const isMonthDisabled = useCallback(
    (year: number, month: number): boolean => {
      if (!minDate && !maxDate) return false;
      const start = calendarSystem.toDate({ year, month, day: 1 });
      const end = calendarSystem.toDate({
        year,
        month,
        day: calendarSystem.getDaysInMonth(year, month),
      });
      if (minDate && isDateBefore(end, minDate)) return true;
      if (maxDate && isDateAfter(start, maxDate)) return true;
      return false;
    },
    [calendarSystem, maxDate, minDate],
  );

  const baseYear = today ? calendarSystem.getDate(today).year : visibleDate.year;
  const declaredYearRange = yearRange ?? ([baseYear - 100, baseYear + 10] as const);
  const rangeStart = Math.min(declaredYearRange[0], declaredYearRange[1]);
  const rangeEnd = Math.max(declaredYearRange[0], declaredYearRange[1]);
  // Keep the visible year selectable even when the consumer range is narrower.
  const yearFrom = Math.min(rangeStart, visibleDate.year);
  const yearTo = Math.max(rangeEnd, visibleDate.year);

  const isYearDisabled = useCallback(
    (year: number): boolean => {
      if (year < rangeStart || year > rangeEnd) return true;
      if (!minDate && !maxDate) return false;
      const months = calendarSystem.getMonthsInYear(year);
      for (let month = 1; month <= months; month += 1) {
        if (!isMonthDisabled(year, month)) return false;
      }
      return true;
    },
    [calendarSystem, isMonthDisabled, maxDate, minDate, rangeEnd, rangeStart],
  );

  const monthOptions = useMemo<CalendarMonthOptionItem[]>(
    () =>
      calendarSystem
        .getMonthOptions(visibleDate.year, resolvedLocale, effectiveMonthFormat)
        .map((option) => ({
          ...option,
          disabled: isMonthDisabled(visibleDate.year, option.value),
        })),
    [calendarSystem, effectiveMonthFormat, isMonthDisabled, resolvedLocale, visibleDate.year],
  );

  const showMonthSelect = captionLayout === "dropdown" || captionLayout === "dropdown-months";
  const showYearSelect = captionLayout === "dropdown" || captionLayout === "dropdown-years";

  const yearOptions = useMemo<CalendarYearOptionItem[]>(() => {
    if (!showYearSelect) return [];
    const years: CalendarYearOptionItem[] = [];
    const order = reverseYears ? -1 : 1;
    const start = reverseYears ? yearTo : yearFrom;
    for (let index = 0; index <= yearTo - yearFrom; index += 1) {
      const year = start + index * order;
      years.push({
        value: year,
        label: calendarSystem.formatYearValue(year, resolvedLocale, yearFormat),
        disabled: isYearDisabled(year),
      });
    }
    return years;
  }, [
    calendarSystem,
    isYearDisabled,
    resolvedLocale,
    reverseYears,
    showYearSelect,
    yearFormat,
    yearFrom,
    yearTo,
  ]);

  const yearPageStart =
    Math.floor(visibleDate.year / CALENDAR_YEARS_PER_PAGE) * CALENDAR_YEARS_PER_PAGE;
  const yearPageOptions = useMemo<CalendarLevelItem[]>(
    () =>
      Array.from({ length: CALENDAR_YEARS_PER_PAGE }, (_, index) => {
        const year = yearPageStart + index;
        return {
          value: year,
          label: calendarSystem.formatYearValue(year, resolvedLocale, yearFormat),
          disabled: isYearDisabled(year),
        };
      }),
    [calendarSystem, isYearDisabled, resolvedLocale, yearFormat, yearPageStart],
  );

  const todayParts = today ? calendarSystem.getDate(today) : undefined;

  const monthTarget = (year: number, month: number): Date => {
    const safeMonth = clamp(month, 1, calendarSystem.getMonthsInYear(year));
    const safeDay = Math.min(visibleDate.day, calendarSystem.getDaysInMonth(year, safeMonth));
    return calendarSystem.toDate({ year, month: safeMonth, day: safeDay });
  };

  const selectMonth = (month: number) => {
    setSlideDirection(month < visibleDate.month ? "prev" : "next");
    setCurrentMonth(calendarSystem.startOfMonth(monthTarget(visibleDate.year, month)));
  };

  const selectYear = (year: number) => {
    setSlideDirection(year < visibleDate.year ? "prev" : "next");
    setCurrentMonth(calendarSystem.startOfMonth(monthTarget(year, visibleDate.month)));
  };

  const chooseMonth = (month: number) => {
    const target = monthTarget(visibleDate.year, month);
    setSlideDirection(month < visibleDate.month ? "prev" : "next");
    setCurrentMonth(calendarSystem.startOfMonth(target));
    focusDate(target);
    setView("day");
  };

  const chooseYear = (year: number) => {
    const month = Math.min(visibleDate.month, calendarSystem.getMonthsInYear(year));
    const target = monthTarget(year, month);
    setSlideDirection(year < visibleDate.year ? "prev" : "next");
    setCurrentMonth(calendarSystem.startOfMonth(target));
    setView("month");
  };

  const step = (direction: 1 | -1) => {
    setSlideDirection(direction === 1 ? "next" : "prev");
    if (captionLayout === "level" && view === "year") {
      setCurrentMonth(
        calendarSystem.startOfMonth(
          calendarSystem.addYears(currentMonth, direction * CALENDAR_YEARS_PER_PAGE),
        ),
      );
      return;
    }
    if (captionLayout === "level" && view === "month") {
      setCurrentMonth(
        calendarSystem.startOfMonth(calendarSystem.addYears(currentMonth, direction)),
      );
      return;
    }
    if (direction === 1) nextMonth();
    else prevMonth();
  };

  const returnToDay = () => {
    const target =
      gridDays.find(({ date }) => isSameDay(date, focusedDate))?.date ?? gridDays[0]?.date;
    setView("day");
    if (target) focusDate(target);
  };

  const todayDisabled = today ? isDayDisabled(today) : false;

  const currentRangeStart = (() => {
    if (captionLayout === "level" && view === "year") {
      return calendarSystem.toDate({ year: yearPageStart, month: 1, day: 1 });
    }
    if (captionLayout === "level" && view === "month") {
      return calendarSystem.toDate({ year: visibleDate.year, month: 1, day: 1 });
    }
    return calendarSystem.toDate({ year: visibleDate.year, month: visibleDate.month, day: 1 });
  })();

  const currentRangeEnd = (() => {
    if (captionLayout === "level" && view === "year") {
      const endYear = yearPageStart + CALENDAR_YEARS_PER_PAGE - 1;
      const endMonth = calendarSystem.getMonthsInYear(endYear);
      return calendarSystem.toDate({
        year: endYear,
        month: endMonth,
        day: calendarSystem.getDaysInMonth(endYear, endMonth),
      });
    }
    if (captionLayout === "level" && view === "month") {
      const endMonth = calendarSystem.getMonthsInYear(visibleDate.year);
      return calendarSystem.toDate({
        year: visibleDate.year,
        month: endMonth,
        day: calendarSystem.getDaysInMonth(visibleDate.year, endMonth),
      });
    }
    return calendarSystem.toDate({
      year: visibleDate.year,
      month: visibleDate.month,
      day: calendarSystem.getDaysInMonth(visibleDate.year, visibleDate.month),
    });
  })();

  const previousDisabled = minDate ? !isDateBefore(minDate, currentRangeStart) : false;
  const nextDisabled = maxDate ? !isDateAfter(maxDate, currentRangeEnd) : false;

  const handleToday = () => {
    const target = today ?? new Date();
    if (isDayDisabled(target)) return;
    setSlideDirection(undefined);
    setCurrentMonth(calendarSystem.startOfMonth(target));
    focusDate(target);
    setView("day");
  };

  const handleMonthLevelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === KEYS.Escape) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation?.();
      returnToDay();
      return;
    }
    if (event.key === KEYS.PageUp || event.key === KEYS.PageDown) {
      event.preventDefault();
      const delta = event.key === KEYS.PageUp ? -1 : 1;
      setCurrentMonth(calendarSystem.startOfMonth(calendarSystem.addYears(currentMonth, delta)));
    }
  };

  const handleYearLevelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === KEYS.Escape) {
      event.preventDefault();
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation?.();
      setView("month");
      return;
    }
    if (event.key === KEYS.PageUp || event.key === KEYS.PageDown) {
      event.preventDefault();
      const delta = event.key === KEYS.PageUp ? -1 : 1;
      setCurrentMonth(
        calendarSystem.startOfMonth(
          calendarSystem.addYears(currentMonth, delta * CALENDAR_YEARS_PER_PAGE),
        ),
      );
    }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA group for the calendar container
    <div
      className={cn("shin-calendar", className)}
      data-density={density}
      data-calendar={activeCalendarId}
      data-calendar-fallback={calendarFallback ? "true" : undefined}
      data-caption-layout={captionLayout}
      data-view={captionLayout === "level" ? view : undefined}
      role="group"
      aria-label={label}
      {...restProps}
    >
      <CalendarHeader
        density={density}
        captionLayout={captionLayout}
        view={view}
        currentMonth={currentMonth}
        visibleDate={visibleDate}
        calendarSystem={calendarSystem}
        locale={resolvedLocale}
        calendarId={calendarId}
        yearFormat={yearFormat}
        monthOptions={monthOptions}
        yearOptions={yearOptions}
        showMonthSelect={showMonthSelect}
        showYearSelect={showYearSelect}
        monthLabel={monthLabel}
        yearLabel={yearLabel}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        previousDisabled={previousDisabled}
        nextDisabled={nextDisabled}
        onStep={step}
        onSelectMonth={selectMonth}
        onSelectYear={selectYear}
        onSetView={setView}
      />

      {captionLayout === "level" && view === "month" ? (
        <CalendarLevelGrid
          key="month"
          items={monthOptions}
          selectedValue={visibleDate.month}
          currentValue={todayParts?.year === visibleDate.year ? todayParts.month : undefined}
          calendarId={calendarId}
          fullLabel={(month) =>
            calendarSystem.formatMonthYear(
              calendarSystem.toDate({ year: visibleDate.year, month, day: 1 }),
              resolvedLocale,
            )
          }
          onChoose={chooseMonth}
          onKeyDown={handleMonthLevelKeyDown}
        />
      ) : captionLayout === "level" && view === "year" ? (
        <CalendarLevelGrid
          key="year"
          items={yearPageOptions}
          selectedValue={visibleDate.year}
          currentValue={todayParts?.year}
          calendarId={calendarId}
          fullLabel={(year) => calendarSystem.formatYearValue(year, resolvedLocale, yearFormat)}
          onChoose={chooseYear}
          onKeyDown={handleYearLevelKeyDown}
        />
      ) : (
        <CalendarDayGrid
          mode={mode}
          selected={selected}
          gridDays={gridDays}
          focusedDate={focusedDate}
          focusRequest={focusRequest}
          slideDirection={slideDirection}
          weekdays={weekdays}
          weekdaysFull={weekdaysFull}
          calendarId={calendarId}
          calendarSystem={calendarSystem}
          locale={resolvedLocale}
          setFocusedDate={setFocusedDate}
          isSelected={isSelected}
          isInRange={isInRange}
          isDayDisabled={isDayDisabled}
          setHoveredDate={setHoveredDate}
          onSelectDate={selectDate}
          onFocusDate={focusDate}
          onMoveFocusByPage={moveFocusByPage}
          toDateKey={toDateKey}
        />
      )}

      <CalendarFooter
        density={density}
        showTodayButton={showTodayButton}
        todayLabel={todayLabel}
        todayDisabled={todayDisabled}
        onToday={handleToday}
      />
    </div>
  );
}
