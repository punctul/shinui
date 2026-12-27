import { KEYS } from "@punctul/shared/constants";
import { isRtlElement } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { useCallback, useEffect, useRef, useState } from "react";

export type RovingOrientation = "horizontal" | "vertical" | "both" | "grid";

export interface UseRovingFocusOptions {
  /** Total number of focusable items */
  itemCount: number;
  /** Keyboard navigation direction (default: "vertical") */
  orientation?: RovingOrientation;
  /** Columns per row in "grid" orientation (stride for ArrowUp/ArrowDown). */
  columns?: number | undefined;
  /** Whether to wrap around when reaching start/end (default: true) */
  loop?: boolean;
  /** Initially focused index (default: 0) */
  defaultFocusedIndex?: number;
  /** Callback fired when focused index changes */
  onFocusedIndexChange?: (index: number) => void;
  /**
   * "dom" (default) moves DOM focus with the roving index; "virtual" keeps the
   * active index in state only (aria-activedescendant patterns).
   */
  focusMode?: "dom" | "virtual";
}

export interface UseRovingFocusReturn {
  focusedIndex: number;
  setFocusedIndex: (index: number) => void;
  focusIndex: (index: number, options?: FocusOptions) => void;
  getItemProps: (index: number) => {
    tabIndex: number;
    ref: (node: HTMLElement | null) => void;
    onKeyDown: (event: React.KeyboardEvent) => void;
    onFocus: () => void;
  };
}

export type RovingKeyMove =
  | { type: "delta"; delta: number; gridVertical?: boolean }
  | { type: "home" }
  | { type: "end" }
  | { type: "row-home" }
  | { type: "row-end" };

/**
 * Pure keyboard-to-move mapping shared by every roving-focus consumer.
 * List orientations navigate one item at a time with Home/End jumping to the
 * list ends; "grid" strides by `columns` and Home/End jump to the row bounds
 * (WAI-ARIA grid pattern). Returns null for keys the pattern does not handle.
 */
export function getRovingKeyMove(
  key: string,
  {
    orientation,
    columns,
  }: {
    orientation: RovingOrientation;
    columns?: number | undefined;
  },
): RovingKeyMove | null {
  if (orientation === "grid") {
    const stride = columns && columns > 0 ? columns : 1;
    if (key === KEYS.ArrowLeft) return { type: "delta", delta: -1 };
    if (key === KEYS.ArrowRight) return { type: "delta", delta: 1 };
    if (key === KEYS.ArrowUp) return { type: "delta", delta: -stride, gridVertical: true };
    if (key === KEYS.ArrowDown) return { type: "delta", delta: stride, gridVertical: true };
    if (key === KEYS.Home) return { type: "row-home" };
    if (key === KEYS.End) return { type: "row-end" };
    return null;
  }

  const isVertical = orientation === "vertical" || orientation === "both";
  const isHorizontal = orientation === "horizontal" || orientation === "both";

  if (isVertical && key === KEYS.ArrowDown) return { type: "delta", delta: 1 };
  if (isVertical && key === KEYS.ArrowUp) return { type: "delta", delta: -1 };
  if (isHorizontal && key === KEYS.ArrowRight) return { type: "delta", delta: 1 };
  if (isHorizontal && key === KEYS.ArrowLeft) return { type: "delta", delta: -1 };
  if (key === KEYS.Home) return { type: "home" };
  if (key === KEYS.End) return { type: "end" };
  return null;
}

/**
 * WAI-ARIA Roving Tabindex hook for accessible keyboard navigation.
 * Handles Arrow keys, Home, End navigation with automatic node focusing.
 */
export function useRovingFocus({
  itemCount,
  orientation = "vertical",
  columns,
  loop = true,
  defaultFocusedIndex = 0,
  onFocusedIndexChange,
  focusMode = "dom",
}: UseRovingFocusOptions): UseRovingFocusReturn {
  const [focusedIndex, setFocusedState] = useState<number>(defaultFocusedIndex);
  const focusedIndexRef = useRef(focusedIndex);
  focusedIndexRef.current = focusedIndex;
  const onFocusedIndexChangeRef = useRef(onFocusedIndexChange);
  onFocusedIndexChangeRef.current = onFocusedIndexChange;
  const elementsRef = useRef<Map<number, HTMLElement>>(new Map());

  const normalizeIndex = useCallback(
    (index: number): number => {
      if (itemCount <= 0) return index;
      if (loop) {
        return ((index % itemCount) + itemCount) % itemCount;
      }
      return clamp(index, 0, itemCount - 1);
    },
    [itemCount, loop],
  );

  const setFocusedIndex = useCallback(
    (index: number) => {
      if (itemCount <= 0) return;

      const nextIndex = normalizeIndex(index);
      // Update the ref synchronously so a following DOM `.focus()` in
      // `focusIndex` does not double-fire through the item's `onFocus`.
      focusedIndexRef.current = nextIndex;
      setFocusedState(nextIndex);
      onFocusedIndexChange?.(nextIndex);
    },
    [itemCount, normalizeIndex, onFocusedIndexChange],
  );

  const focusIndex = useCallback(
    (index: number, options?: FocusOptions) => {
      setFocusedIndex(index);
      if (focusMode === "virtual") return;
      const element = elementsRef.current.get(normalizeIndex(index));
      if (element) {
        element.focus(options);
      }
    },
    [setFocusedIndex, normalizeIndex, focusMode],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent, index: number) => {
      let key = event.key;
      if (
        (orientation === "horizontal" || orientation === "both" || orientation === "grid") &&
        isRtlElement(event.currentTarget)
      ) {
        if (key === KEYS.ArrowLeft) key = KEYS.ArrowRight;
        else if (key === KEYS.ArrowRight) key = KEYS.ArrowLeft;
      }
      const move = getRovingKeyMove(key, { orientation, columns });
      if (!move || itemCount <= 0) return;

      let targetIndex: number | null = null;
      if (move.type === "delta") {
        const next = index + move.delta;
        if (move.gridVertical) {
          // Grid vertical moves must stay in the same column: do nothing when
          // the target falls outside the list (partial last row) instead of
          // wrapping/clamping into another column.
          event.preventDefault();
          if (next < 0 || next >= itemCount) return;
          focusIndex(next);
          return;
        }
        targetIndex = next;
      } else if (move.type === "home") {
        targetIndex = 0;
      } else if (move.type === "end") {
        targetIndex = itemCount - 1;
      } else if (move.type === "row-home") {
        const stride = columns && columns > 0 ? columns : 1;
        targetIndex = Math.floor(index / stride) * stride;
      } else if (move.type === "row-end") {
        const stride = columns && columns > 0 ? columns : 1;
        targetIndex = Math.min(Math.floor(index / stride) * stride + stride - 1, itemCount - 1);
      }

      if (targetIndex !== null) {
        event.preventDefault();
        focusIndex(targetIndex);
      }
    },
    [orientation, columns, itemCount, focusIndex],
  );

  const handleKeyDownRef = useRef(handleKeyDown);
  handleKeyDownRef.current = handleKeyDown;

  // Build props directly from refs; no per-index cache so long virtualized
  // sessions cannot retain closures for every index ever rendered.
  const getItemProps = useCallback(
    (index: number) => ({
      tabIndex: index === focusedIndex ? 0 : -1,
      ref: (node: HTMLElement | null) => {
        if (node) {
          elementsRef.current.set(index, node);
        } else {
          elementsRef.current.delete(index);
        }
      },
      onKeyDown: (event: React.KeyboardEvent) => handleKeyDownRef.current(event, index),
      onFocus: () => {
        if (index !== focusedIndexRef.current) {
          focusedIndexRef.current = index;
          setFocusedState(index);
          onFocusedIndexChangeRef.current?.(index);
        }
      },
    }),
    [focusedIndex],
  );

  // Drop cached elements for indices that no longer exist so a shrinking list
  // cannot leak entries, and keep the roving tab stop in range (otherwise no
  // item would get `tabIndex=0`).
  useEffect(() => {
    for (const key of elementsRef.current.keys()) {
      if (key >= itemCount) elementsRef.current.delete(key);
    }
    if (itemCount > 0) {
      const prev = focusedIndexRef.current;
      if (prev >= itemCount || prev < 0) {
        const clamped = clamp(prev, 0, itemCount - 1);
        focusedIndexRef.current = clamped;
        setFocusedState(clamped);
        onFocusedIndexChangeRef.current?.(clamped);
      }
    }
  }, [itemCount]);

  return {
    focusedIndex,
    setFocusedIndex,
    focusIndex,
    getItemProps,
  };
}
