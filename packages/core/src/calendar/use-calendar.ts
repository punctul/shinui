"use client";

import { useMounted } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import {
  type CalendarDay,
  type CalendarSystem,
  type CalendarWeekStart,
  createCalendarSystem,
  GREGORIAN_CALENDAR_SYSTEM,
  getWeekdays,
  isDateAfter,
  isDateBefore,
  isDateInRange,
  isSameDay,
} from "@punctul/shared/date";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CalendarMode, DateRange } from "./types";

export type CalendarSelectionValue = Date | DateRange | Date[] | undefined;

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** First selected date from any calendar selection shape, for initial month. */
function selectedAnchor(value: CalendarSelectionValue | undefined): Date | undefined {
  if (value instanceof Date) return value;
  if (Array.isArray(value)) return value[0];
  if (typeof value === "object" && value !== null && "from" in value) {
    return value.from instanceof Date ? value.from : undefined;
  }
  return undefined;
}

export interface UseCalendarOptions {
  mode?: CalendarMode | undefined;
  selected?: CalendarSelectionValue;
  defaultSelected?: CalendarSelectionValue;
  onSelect?: ((val: CalendarSelectionValue) => void) | undefined;
  month?: Date | undefined;
  defaultMonth?: Date | undefined;
  onMonthChange?: ((month: Date) => void) | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: ((date: Date) => boolean) | undefined;
  locale?: string | undefined;
  firstDayOfWeek?: CalendarWeekStart | undefined;
  /** Calendar system identifier (default: Gregorian). */
  calendar?: string | undefined;
  /** Pre-resolved calendar system, shared with the component. */
  calendarSystem?: CalendarSystem | undefined;
  /** Explicit "today" for deterministic SSR/tests. Omit to defer to the client. */
  today?: Date | undefined;
  /** Explicit controlled flags for values where `undefined` is meaningful. */
  selectedControlled?: boolean | undefined;
  monthControlled?: boolean | undefined;
}

export interface UseCalendarReturn {
  currentMonth: Date;
  setCurrentMonth: (month: Date | ((prev: Date) => Date)) => void;
  prevMonth: () => void;
  nextMonth: () => void;
  selected: CalendarSelectionValue;
  setSelected: (val: CalendarSelectionValue) => void;
  selectDate: (date: Date) => void;
  isSelected: (date: Date) => boolean;
  isInRange: (date: Date) => boolean;
  isDayDisabled: (date: Date) => boolean;
  hoveredDate: Date | null;
  setHoveredDate: (date: Date | null) => void;
  weekdays: string[];
  weekdaysFull: string[];
  gridDays: CalendarDay[];
  focusedDate: Date;
  setFocusedDate: (date: Date) => void;
  focusDate: (date: Date) => void;
  focusRequest: number;
  moveFocusByPage: (direction: 1 | -1, unit: "month" | "year") => void;
  toDateKey: (date: Date) => string;
  calendarSystem: CalendarSystem;
  visibleDate: { year: number; month: number; day: number };
  today?: Date | undefined;
}

/**
 * Headless hook managing calendar dates, grid generation, navigation,
 * selection (single, multiple, range), hover states, and keyboard roving focus.
 */
export function useCalendar(options: UseCalendarOptions = {}): UseCalendarReturn {
  const {
    mode = "single",
    locale = "default",
    firstDayOfWeek = 1,
    calendar = "gregory",
    calendarSystem: providedCalendarSystem,
    minDate,
    maxDate,
    disabled: userDisabled,
    month: controlledMonth,
    defaultMonth,
    onMonthChange,
    selected: selectedProp,
    defaultSelected: defaultSelectedProp,
    onSelect: onSelectProp,
    today,
    selectedControlled,
    monthControlled,
  } = options;

  const calendarSystem = useMemo<CalendarSystem>(
    () => providedCalendarSystem ?? createCalendarSystem(calendar) ?? GREGORIAN_CALENDAR_SYSTEM,
    [calendar, providedCalendarSystem],
  );

  const [selected, setSelected] = useControllableState<CalendarSelectionValue>({
    value: selectedProp,
    defaultValue: defaultSelectedProp,
    onChange: onSelectProp,
    isControlled: selectedControlled,
  });

  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const mounted = useMounted();
  const selectedPropAnchor = selectedAnchor(selectedProp);
  const defaultSelectedAnchor = selectedAnchor(defaultSelectedProp);

  const initialMonth = useCallback((): Date => {
    if (controlledMonth) return controlledMonth;
    if (defaultMonth) return defaultMonth;
    const anchor = selectedPropAnchor ?? defaultSelectedAnchor;
    if (anchor) return anchor;
    // Deterministic pre-hydration month; the effect below switches to the
    // real "today" after hydration.
    return mounted ? new Date() : new Date(2000, 0, 1);
  }, [controlledMonth, defaultMonth, selectedPropAnchor, defaultSelectedAnchor, mounted]);

  const [currentMonthState, setCurrentMonthState] = useControllableState<Date>({
    value: controlledMonth,
    // Computed once: `initialMonth()` must not run on every render.
    defaultValue: useState(() => initialMonth())[0],
    onChange: onMonthChange,
    isControlled: monthControlled,
  });
  const [clientInitialMonth, setClientInitialMonth] = useState<Date | null>(null);
  const clientInitialMonthRef = useRef<Date | null>(null);
  clientInitialMonthRef.current = clientInitialMonth;
  const currentMonth =
    monthControlled || controlledMonth !== undefined
      ? currentMonthState
      : (clientInitialMonth ?? currentMonthState);
  const currentMonthRef = useRef(currentMonth);
  currentMonthRef.current = currentMonth;

  // Post-hydration fallback to the client's month without calling the
  // controlled setter, so mounting never emits `onMonthChange`.
  useEffect(() => {
    if (
      !mounted ||
      controlledMonth ||
      monthControlled ||
      defaultMonth ||
      selectedPropAnchor ||
      defaultSelectedAnchor
    ) {
      return;
    }
    setClientInitialMonth((prev) => prev ?? new Date());
  }, [
    mounted,
    controlledMonth,
    monthControlled,
    defaultMonth,
    selectedPropAnchor,
    defaultSelectedAnchor,
  ]);

  const setCurrentMonth = useCallback(
    (month: Date | ((prev: Date) => Date)) => {
      const next = typeof month === "function" ? month(currentMonthRef.current) : month;
      if (clientInitialMonthRef.current !== null && Object.is(next, currentMonthRef.current)) {
        return;
      }
      currentMonthRef.current = next;
      clientInitialMonthRef.current = null;
      setClientInitialMonth(null);
      setCurrentMonthState(next);
    },
    [setCurrentMonthState],
  );

  const visibleDate = calendarSystem.getDate(currentMonth);

  const prevMonth = useCallback(() => {
    setCurrentMonth(calendarSystem.startOfMonth(calendarSystem.addMonths(currentMonth, -1)));
  }, [calendarSystem, currentMonth, setCurrentMonth]);

  const nextMonth = useCallback(() => {
    setCurrentMonth(calendarSystem.startOfMonth(calendarSystem.addMonths(currentMonth, 1)));
  }, [calendarSystem, currentMonth, setCurrentMonth]);

  const weekdays = useMemo(
    () => getWeekdays(locale, firstDayOfWeek, "short"),
    [locale, firstDayOfWeek],
  );
  const weekdaysFull = useMemo(
    () => getWeekdays(locale, firstDayOfWeek, "long"),
    [locale, firstDayOfWeek],
  );

  const gridDays = useMemo(
    () => calendarSystem.getGrid(currentMonth, firstDayOfWeek, today),
    [calendarSystem, currentMonth, firstDayOfWeek, today],
  );

  const [focusRequest, setFocusRequest] = useState(0);
  const [focusedDate, setFocusedDate] = useState<Date>(() => {
    const selectedDate = selectedProp instanceof Date ? selectedProp : undefined;
    const base = selectedDate ?? currentMonth;
    return new Date(base.getFullYear(), base.getMonth(), base.getDate());
  });

  // Keep the roving focus inside the visible grid when the displayed month
  // changes (navigation, controlled month updates, or the post-hydration
  // fallback). Runs before the selected-sync effect so an external selection
  // change in the same commit still wins.
  const visibleMonthKey = `${visibleDate.year}-${visibleDate.month}`;
  const prevVisibleMonthRef = useRef(visibleMonthKey);
  useEffect(() => {
    if (prevVisibleMonthRef.current === visibleMonthKey) return;
    prevVisibleMonthRef.current = visibleMonthKey;
    const focusedParts = calendarSystem.getDate(focusedDate);
    const daysInMonth = calendarSystem.getDaysInMonth(visibleDate.year, visibleDate.month);
    const next = calendarSystem.toDate({
      year: visibleDate.year,
      month: visibleDate.month,
      day: Math.min(focusedParts.day, daysInMonth),
    });
    if (!isSameDay(next, focusedDate)) {
      setFocusedDate(next);
    }
  }, [calendarSystem, visibleMonthKey, visibleDate.year, visibleDate.month, focusedDate]);

  // Keep roving focus in sync when the selected value changes externally
  // (controlled `selected` prop), so the tab stop never points at a stale day.
  useEffect(() => {
    const next = selectedAnchor(selected);
    if (!next) return;
    setFocusedDate((prev) => (isSameDay(prev, next) ? prev : next));
  }, [selected]);

  const moveFocus = useCallback(
    (next: Date) => {
      setFocusedDate(next);
      if (!calendarSystem.isSameMonth(next, currentMonth)) {
        setCurrentMonth(calendarSystem.startOfMonth(next));
      }
      setFocusRequest((request) => request + 1);
    },
    [calendarSystem, currentMonth, setCurrentMonth],
  );

  const focusDate = useCallback(
    (date: Date) => {
      moveFocus(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
    },
    [moveFocus],
  );

  const isDayDisabled = useCallback(
    (date: Date): boolean => {
      if (minDate && isDateBefore(date, minDate) && !isSameDay(date, minDate)) return true;
      if (maxDate && isDateAfter(date, maxDate) && !isSameDay(date, maxDate)) return true;
      if (userDisabled?.(date)) return true;
      return false;
    },
    [minDate, maxDate, userDisabled],
  );

  // Skip disabled days so the roving tab stop never lands on a non-selectable day.
  const resolveEnabledDate = useCallback(
    (candidate: Date, direction: 1 | -1): Date => {
      if (!isDayDisabled(candidate)) return candidate;
      const probe = new Date(candidate);
      for (let i = 0; i < 366; i++) {
        probe.setDate(probe.getDate() + direction);
        if (!isDayDisabled(probe)) return new Date(probe);
      }
      return candidate;
    },
    [isDayDisabled],
  );

  const moveFocusByPage = useCallback(
    (direction: 1 | -1, unit: "month" | "year") => {
      const target =
        unit === "year"
          ? calendarSystem.addYears(focusedDate, direction)
          : calendarSystem.addMonths(focusedDate, direction);
      moveFocus(resolveEnabledDate(target, direction));
    },
    [calendarSystem, focusedDate, moveFocus, resolveEnabledDate],
  );

  const selectDate = useCallback(
    (date: Date) => {
      if (isDayDisabled(date)) return;

      if (!calendarSystem.isSameMonth(date, currentMonth)) {
        setCurrentMonth(calendarSystem.startOfMonth(date));
      }

      if (mode === "single") {
        setSelected(date);
      } else if (mode === "range") {
        const current = selected as DateRange | undefined;
        if (!current?.from || (current.from && current.to)) {
          setSelected({ from: date, to: undefined });
        } else if (current.from && !current.to) {
          if (isDateBefore(date, current.from)) {
            setSelected({ from: date, to: current.from });
          } else {
            setSelected({ from: current.from, to: date });
          }
        }
      } else if (mode === "multiple") {
        const currentList = Array.isArray(selected) ? selected : [];
        const exists = currentList.some((d) => isSameDay(d, date));
        if (exists) {
          setSelected(currentList.filter((d) => !isSameDay(d, date)));
        } else {
          setSelected([...currentList, date]);
        }
      }
    },
    [calendarSystem, currentMonth, isDayDisabled, mode, selected, setCurrentMonth, setSelected],
  );

  const isSelected = useCallback(
    (date: Date): boolean => {
      if (mode === "single") {
        return isSameDay(date, selected as Date | undefined);
      }
      if (mode === "range") {
        const range = selected as DateRange | undefined;
        return isSameDay(date, range?.from) || isSameDay(date, range?.to);
      }
      if (mode === "multiple") {
        const list = selected as Date[] | undefined;
        return list?.some((d) => isSameDay(d, date)) ?? false;
      }
      return false;
    },
    [mode, selected],
  );

  const isInRange = useCallback(
    (date: Date): boolean => {
      if (mode !== "range") return false;
      const range = selected as DateRange | undefined;
      if (range?.from && range?.to) {
        return isDateInRange(date, range.from, range.to);
      }
      if (range?.from && !range?.to && hoveredDate) {
        const start = isDateBefore(hoveredDate, range.from) ? hoveredDate : range.from;
        const end = isDateBefore(hoveredDate, range.from) ? range.from : hoveredDate;
        return isDateInRange(date, start, end);
      }
      return false;
    },
    [hoveredDate, mode, selected],
  );

  return {
    currentMonth,
    setCurrentMonth,
    prevMonth,
    nextMonth,
    selected,
    setSelected,
    selectDate,
    isSelected,
    isInRange,
    isDayDisabled,
    hoveredDate,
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
    calendarSystem,
    visibleDate,
    today,
  };
}
