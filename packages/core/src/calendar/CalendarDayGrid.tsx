"use client";

import { useRovingFocus } from "@punctul/primitives/a11y";
import { KEYS } from "@punctul/shared/constants";
import { type CalendarDay, type CalendarSystem, isSameDay } from "@punctul/shared/date";
import { isRtlElement } from "@punctul/shared/dom";
import { type KeyboardEvent, useEffect, useRef } from "react";
import type { CalendarMode, DateRange } from "./types";
import type { CalendarSelectionValue } from "./use-calendar";

interface CalendarDayGridProps {
  mode: CalendarMode;
  selected: CalendarSelectionValue;
  gridDays: readonly CalendarDay[];
  focusedDate: Date;
  focusRequest: number;
  slideDirection?: "prev" | "next" | undefined;
  weekdays: readonly string[];
  weekdaysFull: readonly string[];
  calendarId: string;
  calendarSystem: CalendarSystem;
  locale: string;
  setFocusedDate: (date: Date) => void;
  isSelected: (date: Date) => boolean;
  isInRange: (date: Date) => boolean;
  isDayDisabled: (date: Date) => boolean;
  setHoveredDate: (date: Date | null) => void;
  onSelectDate: (date: Date) => void;
  onFocusDate: (date: Date) => void;
  onMoveFocusByPage: (direction: 1 | -1, unit: "month" | "year") => void;
  toDateKey: (date: Date) => string;
}

/**
 * Internal day grid. Arrow/Home/End navigation comes from the shared
 * `useRovingFocus` primitive; page keys remain the calendar-specific APG layer.
 */
export function CalendarDayGrid({
  mode,
  selected,
  gridDays,
  focusedDate,
  focusRequest,
  slideDirection,
  weekdays,
  weekdaysFull,
  calendarId,
  calendarSystem,
  locale,
  setFocusedDate,
  isSelected,
  isInRange,
  isDayDisabled,
  setHoveredDate,
  onSelectDate,
  onFocusDate,
  onMoveFocusByPage,
  toDateKey,
}: CalendarDayGridProps) {
  const focusedIndex = Math.max(
    0,
    gridDays.findIndex(({ date }) => isSameDay(date, focusedDate)),
  );
  const roving = useRovingFocus({
    itemCount: gridDays.length,
    orientation: "grid",
    columns: 7,
    loop: false,
    defaultFocusedIndex: focusedIndex,
  });

  useEffect(() => {
    roving.setFocusedIndex(focusedIndex);
  }, [focusedIndex, roving.setFocusedIndex]);

  const lastFocusRequest = useRef(0);
  useEffect(() => {
    if (focusRequest === 0 || focusRequest === lastFocusRequest.current) return;
    lastFocusRequest.current = focusRequest;
    roving.focusIndex(focusedIndex);
  }, [focusRequest, focusedIndex, roving.focusIndex]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== KEYS.PageUp && event.key !== KEYS.PageDown) return;
    event.preventDefault();
    const direction = event.key === KEYS.PageUp ? -1 : 1;
    const yearJump = event.shiftKey || event.ctrlKey || event.metaKey;
    onMoveFocusByPage(direction, yearJump ? "year" : "month");
  };

  const rangeSelected = selected as DateRange | undefined;
  const hasRangeSpan =
    mode === "range" &&
    Boolean(rangeSelected?.from) &&
    gridDays.some(
      ({ date }) =>
        (isInRange(date) && !isSelected(date)) ||
        (Boolean(rangeSelected?.to) && !isSameDay(date, rangeSelected?.from)),
    );

  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA grid for calendar days
    <div
      className="shin-calendar-grid"
      role="grid"
      aria-labelledby={calendarId}
      aria-multiselectable={mode === "range" || mode === "multiple" ? true : undefined}
      onKeyDown={handleKeyDown}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA row for weekday headers */}
      {/* biome-ignore lint/a11y/useFocusableInteractive: non-focusable row in ARIA grid */}
      <div className="shin-calendar-weekdays" role="row">
        {weekdays.map((weekday, index) => (
          /* biome-ignore lint/a11y/useSemanticElements: ARIA grid columnheader */
          /* biome-ignore lint/a11y/useFocusableInteractive: non-focusable weekday columnheader in ARIA grid */
          <div
            key={`${weekday}-${index}`}
            className="shin-calendar-weekday"
            role="columnheader"
            aria-label={weekdaysFull[index]}
          >
            {weekday}
          </div>
        ))}
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: ARIA rowgroup inside the div-based calendar grid */}
      <div
        key={toDateKey(gridDays[0]?.date ?? focusedDate)}
        className="shin-calendar-days"
        data-direction={slideDirection}
        data-range-active={hasRangeSpan ? "true" : undefined}
        role="rowgroup"
        onMouseLeave={() => {
          if (mode === "range") {
            setHoveredDate(null);
          }
        }}
      >
        {Array.from({ length: Math.ceil(gridDays.length / 7) }, (_, weekIndex) =>
          gridDays.slice(weekIndex * 7, weekIndex * 7 + 7),
        ).map((week, weekIndex) => (
          /* biome-ignore lint/a11y/useSemanticElements: ARIA row inside the calendar grid */
          /* biome-ignore lint/a11y/useFocusableInteractive: non-focusable row in ARIA grid */
          <div key={weekIndex} role="row" style={{ display: "contents" }}>
            {week.map(({ date, dayNumber, isCurrentMonth, isToday }, columnIndex) => {
              const index = weekIndex * 7 + columnIndex;
              const itemProps = roving.getItemProps(index);
              const disabled = isDayDisabled(date);
              const daySelected = isSelected(date);
              const inRange = isInRange(date);
              const isRangeStart =
                mode === "range" && isSameDay(date, (selected as DateRange | undefined)?.from);
              const isRangeEnd =
                mode === "range" && isSameDay(date, (selected as DateRange | undefined)?.to);

              return (
                /* biome-ignore lint/a11y/useSemanticElements: interactive button in ARIA grid */
                <button
                  key={Number.isNaN(date.getTime()) ? `invalid-${index}` : toDateKey(date)}
                  type="button"
                  role="gridcell"
                  data-date={toDateKey(date)}
                  data-focused={index === focusedIndex ? "true" : undefined}
                  aria-label={calendarSystem.formatFullDate(date, locale)}
                  aria-selected={daySelected}
                  aria-current={isToday ? "date" : undefined}
                  aria-disabled={disabled || undefined}
                  data-outside={!isCurrentMonth ? "true" : undefined}
                  data-today={isToday ? "true" : undefined}
                  data-selected={daySelected ? "true" : undefined}
                  data-range-start={isRangeStart ? "true" : undefined}
                  data-range-end={isRangeEnd ? "true" : undefined}
                  data-in-range={inRange && !daySelected ? "true" : undefined}
                  data-disabled={disabled ? "true" : undefined}
                  title={disabled ? "Unavailable" : undefined}
                  className="shin-calendar-day"
                  {...itemProps}
                  onKeyDown={(event) => {
                    const isRtl = isRtlElement(event.currentTarget);
                    const prevColKey = isRtl ? KEYS.ArrowRight : KEYS.ArrowLeft;
                    const nextColKey = isRtl ? KEYS.ArrowLeft : KEYS.ArrowRight;

                    if (event.key === prevColKey) {
                      event.preventDefault();
                      if (index === 0) {
                        const prev = new Date(date);
                        prev.setDate(prev.getDate() - 1);
                        onFocusDate(prev);
                      } else {
                        roving.focusIndex(index - 1);
                      }
                      return;
                    }
                    if (event.key === nextColKey) {
                      event.preventDefault();
                      if (index === gridDays.length - 1) {
                        const next = new Date(date);
                        next.setDate(next.getDate() + 1);
                        onFocusDate(next);
                      } else {
                        roving.focusIndex(index + 1);
                      }
                      return;
                    }
                    if (index < 7 && event.key === KEYS.ArrowUp) {
                      event.preventDefault();
                      const prev = new Date(date);
                      prev.setDate(prev.getDate() - 7);
                      onFocusDate(prev);
                      return;
                    }
                    if (index >= gridDays.length - 7 && event.key === KEYS.ArrowDown) {
                      event.preventDefault();
                      const next = new Date(date);
                      next.setDate(next.getDate() + 7);
                      onFocusDate(next);
                      return;
                    }
                    itemProps.onKeyDown(event);
                  }}
                  onFocus={() => {
                    itemProps.onFocus();
                    setFocusedDate(date);
                    if (
                      mode === "range" &&
                      (selected as DateRange | undefined)?.from &&
                      !(selected as DateRange | undefined)?.to
                    ) {
                      setHoveredDate(date);
                    }
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "mouse") return;
                    if (
                      mode === "range" &&
                      (selected as DateRange | undefined)?.from &&
                      !(selected as DateRange | undefined)?.to
                    ) {
                      setHoveredDate(date);
                    }
                  }}
                  onClick={() => onSelectDate(date)}
                >
                  {dayNumber}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
