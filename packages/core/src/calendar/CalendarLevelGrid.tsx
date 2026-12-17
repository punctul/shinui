"use client";

import { useRovingFocus } from "@punctul/primitives/a11y";
import { KEYS } from "@punctul/shared/constants";
import { type KeyboardEvent, useEffect } from "react";
import { CALENDAR_LEVEL_COLUMNS, isRtlElement } from "./calendar-constants";

export interface CalendarLevelItem {
  value: number;
  label: string;
  disabled: boolean;
}

export interface CalendarLevelGridProps {
  items: readonly CalendarLevelItem[];
  selectedValue: number;
  currentValue: number | undefined;
  calendarId: string;
  fullLabel: (value: number) => string;
  onChoose: (value: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

/**
 * Internal month/year level grid. Owns roving focus and its own ARIA grid,
 * keeping the Calendar root free of keyboard bookkeeping.
 */
export function CalendarLevelGrid({
  items,
  selectedValue,
  currentValue,
  calendarId,
  fullLabel,
  onChoose,
  onKeyDown,
}: CalendarLevelGridProps) {
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.value === selectedValue),
  );
  const roving = useRovingFocus({
    itemCount: items.length,
    orientation: "grid",
    columns: CALENDAR_LEVEL_COLUMNS,
    loop: false,
    defaultFocusedIndex: selectedIndex,
  });

  const firstItemValue = items[0]?.value;
  useEffect(() => {
    void firstItemValue;
    roving.focusIndex(selectedIndex);
  }, [roving.focusIndex, selectedIndex, firstItemValue]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA grid for the month/year level
    <div
      className="shin-calendar-level"
      role="grid"
      aria-labelledby={calendarId}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: Math.ceil(items.length / CALENDAR_LEVEL_COLUMNS) }, (_, row) => (
        // biome-ignore lint/a11y/useSemanticElements: ARIA row inside the level grid
        // biome-ignore lint/a11y/useFocusableInteractive: non-focusable row in ARIA grid
        <div key={row} role="row" style={{ display: "contents" }}>
          {items
            .slice(
              row * CALENDAR_LEVEL_COLUMNS,
              row * CALENDAR_LEVEL_COLUMNS + CALENDAR_LEVEL_COLUMNS,
            )
            .map((item, column) => {
              const index = row * CALENDAR_LEVEL_COLUMNS + column;
              const itemProps = roving.getItemProps(index);
              return (
                /* biome-ignore lint/a11y/useSemanticElements: interactive button in ARIA grid */
                <button
                  key={item.value}
                  type="button"
                  role="gridcell"
                  className="shin-calendar-level-cell"
                  data-level-value={item.value}
                  data-selected={item.value === selectedValue ? "true" : undefined}
                  data-current={item.value === currentValue ? "true" : undefined}
                  aria-selected={item.value === selectedValue}
                  aria-current={item.value === currentValue ? "date" : undefined}
                  aria-label={fullLabel(item.value)}
                  aria-disabled={item.disabled || undefined}
                  {...itemProps}
                  onKeyDown={(event) => {
                    if (event.defaultPrevented) return;
                    const isRtl = isRtlElement(event.currentTarget);
                    if (isRtl && (event.key === KEYS.ArrowLeft || event.key === KEYS.ArrowRight)) {
                      event.preventDefault();
                      roving.focusIndex(index + (event.key === KEYS.ArrowLeft ? 1 : -1));
                      return;
                    }
                    itemProps.onKeyDown(event);
                  }}
                  onClick={() => {
                    if (!item.disabled) onChoose(item.value);
                  }}
                >
                  {item.label}
                </button>
              );
            })}
        </div>
      ))}
    </div>
  );
}
