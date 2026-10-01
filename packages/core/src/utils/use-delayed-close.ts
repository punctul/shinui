"use client";

import { useCallback, useEffect, useRef } from "react";

export interface UseDelayedCloseResult {
  /** Cancels a pending graceful close. */
  cancelClose: () => void;
  /** Schedules a graceful close after `delay` ms, replacing any pending timer. */
  scheduleClose: () => void;
}

/**
 * Shared grace-period close timer for hover-driven floating surfaces. Keeps the
 * surface hoverable while the pointer travels from the trigger to the content,
 * and clears the timer on unmount.
 */
export function useDelayedClose(delay: number, close: () => void): UseDelayedCloseResult {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Keep the latest callback without making `scheduleClose` change identity on
  // every render; consumers store it in context and in event props.
  const closeRef = useRef(close);
  closeRef.current = close;

  const cancelClose = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      closeRef.current();
    }, delay);
  }, [cancelClose, delay]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  return { cancelClose, scheduleClose };
}
