"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Keeps collapsed detail rows mounted for one CSS exit window before unmounting.
 * Uses a per-row timer map so rapid collapse -> re-expand -> collapse cancels
 * the stale timer instead of clearing the active closing state early.
 */
export function useRowExpandClose(
  isExpanded: (rowId: string | number) => boolean,
  toggleRowExpanded: (rowId: string | number) => void,
  exitWindowMs: number,
) {
  const [closingRowIds, setClosingRowIds] = useState<ReadonlySet<string | number>>(new Set());
  const timersRef = useRef<Map<string | number, ReturnType<typeof setTimeout>>>(new Map());
  // Keep the latest isExpanded behind a ref so the toggle handler identity stays
  // stable across expansion changes and memoized rows are not invalidated.
  const isExpandedRef = useRef(isExpanded);
  isExpandedRef.current = isExpanded;

  const clearRowTimer = useCallback((rowId: string | number) => {
    const existing = timersRef.current.get(rowId);
    if (existing !== undefined) {
      clearTimeout(existing);
      timersRef.current.delete(rowId);
    }
  }, []);

  const scheduleExpandClose = useCallback(
    (rowId: string | number) => {
      clearRowTimer(rowId);
      setClosingRowIds((prev) => {
        if (prev.has(rowId)) return prev;
        const next = new Set(prev);
        next.add(rowId);
        return next;
      });
      const timer = setTimeout(() => {
        timersRef.current.delete(rowId);
        setClosingRowIds((prev) => {
          if (!prev.has(rowId)) return prev;
          const next = new Set(prev);
          next.delete(rowId);
          return next;
        });
      }, exitWindowMs);
      timersRef.current.set(rowId, timer);
    },
    [clearRowTimer, exitWindowMs],
  );

  const handleToggleExpand = useCallback(
    (rowId: string | number) => {
      if (isExpandedRef.current(rowId)) {
        scheduleExpandClose(rowId);
      } else {
        clearRowTimer(rowId);
        setClosingRowIds((prev) => {
          if (!prev.has(rowId)) return prev;
          const next = new Set(prev);
          next.delete(rowId);
          return next;
        });
      }
      toggleRowExpanded(rowId);
    },
    [clearRowTimer, scheduleExpandClose, toggleRowExpanded],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  return { closingRowIds, handleToggleExpand };
}
