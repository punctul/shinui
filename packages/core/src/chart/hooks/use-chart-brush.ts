"use client";

import { KEYS } from "@punctul/shared/constants";
import { clamp } from "@punctul/shared/math";
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import type { ChartPadding } from "../types";
import { createSVGProjector, type SVGProjector } from "../utils/chart-utils";

/** Visual axis used by the brush: X for line/area/vertical bars, Y for horizontal bars. */
type ChartBrushOrientation = "x" | "y";

export interface ChartBrushRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface UseChartBrushOptions {
  /** Enables pointer/keyboard brushing (typically when `onBrushChange` is provided). */
  enabled: boolean;
  /** Number of visible data points (visible domain slice). */
  count: number;
  /**
   * Maps a visible index to its coordinate along the brush orientation.
   * Cartesian charts pass their X scale; horizontal bar charts pass their
   * category scale (which runs vertically).
   */
  scaleX: (index: number) => number;
  pad: Required<ChartPadding>;
  width: number;
  height: number;
  /** Axis that carries the data index (default: "x"). */
  orientation?: ChartBrushOrientation | undefined;
  /** Absolute source index of the first visible point (xDomain start). */
  indexOffset?: number | undefined;
  /** Called with the selected absolute index domain, or null when cleared. */
  onBrushChange?: ((domain: [number, number] | null) => void) | undefined;
}

export interface UseChartBrushReturn {
  /** Active brush rectangle in SVG coordinates (null when idle). */
  rect: ChartBrushRect | null;
  /** Keyboard cursor index (null when the keyboard brush is idle). */
  cursor: number | null;
  /** Last committed absolute source-index domain (for announcements). */
  lastDomain: [number, number] | null;
  handlePointerDown: (event: PointerEvent<SVGSVGElement>) => void;
  handlePointerMove: (event: PointerEvent<SVGSVGElement>) => void;
  handlePointerUp: (event: PointerEvent<SVGSVGElement>) => void;
  handlePointerCancel: (event: PointerEvent<SVGSVGElement>) => void;
  /** Double-click clears the current domain. */
  handleDoubleClick: () => void;
  /**
   * Keyboard brushing: Axis arrows move the cursor, Shift+Arrow extends a
   * selection, Home/End jump to the edges, Enter/Space commits it and Escape
   * clears it (WCAG 2.1.1).
   */
  handleKeyDown: (event: KeyboardEvent<SVGSVGElement>) => void;
}

/**
 * Drag-to-select index range over the chart plot area. The chart remains
 * controlled: consumers apply the domain (e.g. slice data via `xDomain`).
 */
export function useChartBrush({
  enabled,
  count,
  scaleX,
  pad,
  width,
  height,
  orientation = "x",
  indexOffset = 0,
  onBrushChange,
}: UseChartBrushOptions): UseChartBrushReturn {
  const [rect, setRect] = useState<ChartBrushRect | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [lastDomain, setLastDomain] = useState<[number, number] | null>(null);
  const startRef = useRef<number | null>(null);
  const endRef = useRef<number | null>(null);
  const anchorRef = useRef<number | null>(null);
  const cursorRef = useRef<number | null>(null);
  const projectorRef = useRef<SVGProjector | null>(null);

  const commitDomain = (domain: [number, number] | null) => {
    const absolute =
      domain === null
        ? null
        : ([indexOffset + domain[0], indexOffset + domain[1]] as [number, number]);
    setLastDomain(absolute);
    onBrushChange?.(absolute);
  };

  // Disabling mid-gesture must not leave a stuck rect or resumed drag.
  const wasEnabledRef = useRef(enabled);
  useEffect(() => {
    if (wasEnabledRef.current && !enabled) {
      startRef.current = null;
      endRef.current = null;
      anchorRef.current = null;
      cursorRef.current = null;
      projectorRef.current = null;
      setRect(null);
      setCursor(null);
      setLastDomain(null);
    }
    wasEnabledRef.current = enabled;
  }, [enabled]);

  const plotLeft = pad.left;
  const plotRight = Math.max(pad.left, width - pad.right);
  const plotTop = pad.top;
  const plotBottom = Math.max(pad.top, height - pad.bottom);

  const clientToIndex = (clientX: number, clientY: number, svg: SVGSVGElement): number => {
    const project = projectorRef.current ?? createSVGProjector(svg);
    const point = project(clientX, clientY);
    const start = orientation === "y" ? plotTop : plotLeft;
    const end = orientation === "y" ? plotBottom : plotRight;
    const position = orientation === "y" ? point.y : point.x;
    const clamped = clamp(position, start, end);
    const ratio = (clamped - start) / Math.max(1, end - start);
    return Math.round(ratio * Math.max(count - 1, 0));
  };

  const rectBetween = (fromIndex: number, toIndex: number): ChartBrushRect => {
    const from = Math.min(fromIndex, toIndex);
    const to = Math.max(fromIndex, toIndex);
    const p1 = scaleX(from);
    const p2 = scaleX(to);

    if (orientation === "y") {
      return {
        x: plotLeft,
        y: Math.min(p1, p2),
        width: Math.max(1, plotRight - plotLeft),
        height: Math.max(1, Math.abs(p2 - p1)),
      };
    }

    return {
      x: Math.min(p1, p2),
      y: plotTop,
      width: Math.max(1, Math.abs(p2 - p1)),
      height: Math.max(1, plotBottom - plotTop),
    };
  };

  const clear = (notify: boolean) => {
    startRef.current = null;
    endRef.current = null;
    anchorRef.current = null;
    cursorRef.current = null;
    projectorRef.current = null;
    setRect(null);
    setCursor(null);
    if (notify) {
      commitDomain(null);
    }
  };

  const activePointerIdRef = useRef<number | null>(null);

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (!enabled || count < 2 || event.button !== 0) return;
    activePointerIdRef.current = event.pointerId;
    projectorRef.current = createSVGProjector(event.currentTarget);
    // A pointer drag starts a fresh selection; drop any half-built keyboard
    // selection so a later Enter cannot commit the stale keyboard range.
    cursorRef.current = null;
    anchorRef.current = null;
    setCursor(null);
    const index = clientToIndex(event.clientX, event.clientY, event.currentTarget);
    startRef.current = index;
    endRef.current = index;
    setRect(rectBetween(index, index));
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Capture may be unsupported on synthetic/non-DOM targets.
    }
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (startRef.current === null || !enabled) return;
    if (activePointerIdRef.current !== null && event.pointerId !== activePointerIdRef.current) {
      return;
    }
    const index = clientToIndex(event.clientX, event.clientY, event.currentTarget);
    if (index === endRef.current) return;
    endRef.current = index;
    setRect(rectBetween(startRef.current, index));
  };

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (startRef.current === null || !enabled) return;
    if (activePointerIdRef.current !== null && event.pointerId !== activePointerIdRef.current) {
      return;
    }
    activePointerIdRef.current = null;
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore NotFoundError when capture was already lost.
    }

    const start = startRef.current;
    const end = endRef.current ?? start;
    startRef.current = null;
    endRef.current = null;
    projectorRef.current = null;
    setRect(null);

    const from = Math.min(start, end);
    const to = Math.max(start, end);
    // A click (no meaningful drag) clears the current zoom domain.
    commitDomain(to - from >= 1 ? [from, to] : null);
  };

  const handlePointerCancel = () => {
    clear(false);
  };

  const handleDoubleClick = () => {
    if (enabled) clear(true);
  };

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    if (!enabled || count < 2) return;

    const isPrev = orientation === "y" ? event.key === KEYS.ArrowUp : event.key === KEYS.ArrowLeft;
    const isNext =
      orientation === "y" ? event.key === KEYS.ArrowDown : event.key === KEYS.ArrowRight;
    const isArrow = isPrev || isNext;
    const isEdge = event.key === KEYS.Home || event.key === KEYS.End;

    if (isArrow || isEdge) {
      event.preventDefault();
      const current = cursorRef.current;
      const next = isEdge
        ? event.key === KEYS.Home
          ? 0
          : count - 1
        : current === null
          ? isNext
            ? 0
            : count - 1
          : clamp(current + (isNext ? 1 : -1), 0, count - 1);
      cursorRef.current = next;
      setCursor(next);

      if (event.shiftKey) {
        const anchor = anchorRef.current ?? current ?? next;
        anchorRef.current = anchor;
        setRect(rectBetween(anchor, next));
      } else {
        anchorRef.current = null;
        setRect(null);
      }
      return;
    }

    if (event.key === KEYS.Enter || event.key === KEYS.Space) {
      event.preventDefault();
      const anchor = anchorRef.current;
      const current = cursorRef.current;
      if (anchor !== null && current !== null && Math.abs(current - anchor) >= 1) {
        const from = Math.min(anchor, current);
        const to = Math.max(anchor, current);
        clear(false);
        commitDomain([from, to]);
      } else {
        clear(true);
      }
      return;
    }

    if (event.key === KEYS.Escape) {
      event.preventDefault();
      clear(true);
    }
  };

  return {
    rect,
    cursor,
    lastDomain,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleDoubleClick,
    handleKeyDown,
  };
}
