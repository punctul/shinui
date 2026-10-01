import { KEYS } from "@punctul/shared/constants";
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
  | { type: "delta"; delta: number }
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
    if (key === KEYS.ArrowUp) return { type: "delta", delta: -stride };
    if (key === KEYS.ArrowDown) return { type: "delta", delta: stride };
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
      const move = getRovingKeyMove(event.key, { orientation, columns });
      if (!move || itemCount <= 0) return;

      let targetIndex: number | null = null;
      if (move.type === "delta") {
        targetIndex = index + move.delta;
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

  const focusedIndexRef = useRef(focusedIndex);
  focusedIndexRef.current = focusedIndex;
  const handleKeyDownRef = useRef(handleKeyDown);
  handleKeyDownRef.current = handleKeyDown;
  const onFocusedIndexChangeRef = useRef(onFocusedIndexChange);
  onFocusedIndexChangeRef.current = onFocusedIndexChange;

  // Stable per-index props (ref/handlers never change identity), so merged refs
  // and event handlers do not churn on every focus move.
  const stablePropsRef = useRef(
    new Map<
      number,
      {
        ref: (node: HTMLElement | null) => void;
        onKeyDown: (event: React.KeyboardEvent) => void;
        onFocus: () => void;
      }
    >(),
  );

  const getStableProps = useCallback((index: number) => {
    let entry = stablePropsRef.current.get(index);
    if (!entry) {
      entry = {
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
            setFocusedState(index);
            onFocusedIndexChangeRef.current?.(index);
          }
        },
      };
      stablePropsRef.current.set(index, entry);
    }
    return entry;
  }, []);

  const getItemProps = useCallback(
    (index: number) => {
      const stable = getStableProps(index);
      return {
        tabIndex: index === focusedIndex ? 0 : -1,
        ref: stable.ref,
        onKeyDown: stable.onKeyDown,
        onFocus: stable.onFocus,
      };
    },
    [focusedIndex, getStableProps],
  );

  // Drop cached props/elements for indices that no longer exist so a shrinking
  // list (or a virtualized window) cannot leak entries, and keep the roving tab
  // stop in range (otherwise no item would get `tabIndex=0`).
  useEffect(() => {
    for (const key of stablePropsRef.current.keys()) {
      if (key >= itemCount) stablePropsRef.current.delete(key);
    }
    for (const key of elementsRef.current.keys()) {
      if (key >= itemCount) elementsRef.current.delete(key);
    }
    if (itemCount > 0) {
      setFocusedState((prev) =>
        prev >= itemCount || prev < 0 ? clamp(prev, 0, itemCount - 1) : prev,
      );
    }
  }, [itemCount]);

  return {
    focusedIndex,
    setFocusedIndex,
    focusIndex,
    getItemProps,
  };
}
