"use client";

import { useRovingFocus } from "@punctul/primitives/a11y";
import { type KeyboardEvent, useEffect, useRef } from "react";
import { CALENDAR_LEVEL_COLUMNS } from "./calendar-constants";

export interface CalendarLevelItem {
  value: number;
  label: string;
  disabled: boolean;
}

interface CalendarLevelGridProps {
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
  const gridRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  // Capture focus before commit: replacing the focused cell drops it from the DOM.
  const gridBeforeCommit = gridRef.current;
  const focusInsideBeforeCommit =
    typeof document !== "undefined" && gridBeforeCommit?.contains(document.activeElement) === true;
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-running on focus changes would yank focus back to the selected cell
  useEffect(() => {
    void firstItemValue;
    if (!mountedRef.current) {
      mountedRef.current = true;
      roving.focusIndex(selectedIndex);
      return;
    }
    const grid = gridRef.current;
    if (focusInsideBeforeCommit || grid?.contains(document.activeElement)) {
      roving.focusIndex(selectedIndex);
    }
  }, [roving.focusIndex, selectedIndex, firstItemValue]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA grid for the month/year level
    <div
      ref={gridRef}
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
