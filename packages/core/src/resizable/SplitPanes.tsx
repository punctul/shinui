"use client";

import { useMeasure, useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { isRtlElement } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { SplitPanesProps } from "./types";

/** Hairline thickness of the separator bar in layout; also subtracted when
 * deriving the default max. The grab buffer is ::before padding, never layout. */
const HANDLE_THICKNESS = 1;
const KEYBOARD_STEP = 16;

/**
 * ShinUI SplitPanes.
 * Two-pane resizable split with a draggable, keyboard-accessible separator
 * (WAI-ARIA separator pattern: arrows resize, Home/End jump to the clamps,
 * double-click resets). The separator renders as a hairline padded by an
 * invisible 16px grab buffer (WCAG 2.5.8 target size); pointer drags move the
 * selected pane directly, and committed sizes are reported through `onResize`.
 */
export function SplitPanes({
  orientation = "horizontal",
  defaultSize = 340,
  size: controlledSize,
  onSizeChange,
  minSize = 120,
  maxSize,
  onResize,
  onResizeStart,
  resizePane = "first",
  stackBelow,
  handleLabel = "Resize panes",
  first,
  second,
  className,
  style,
  ...props
}: SplitPanesProps) {
  const isHorizontal = orientation === "horizontal";
  const resizeFirst = resizePane === "first";
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [measureRef, bounds] = useMeasure<HTMLDivElement>();
  const mergedContainerRef = useMergedRefs(containerRef, measureRef);
  const dragRef = useRef<{
    pointerId: number;
    startPointer: number;
    startSize: number;
    direction: 1 | -1;
  } | null>(null);
  const frameRef = useRef<number | null>(null);
  const pendingSizeRef = useRef<number | null>(null);
  const firstPaneId = useId();
  const secondPaneId = useId();

  const [size, setSize] = useControllableState<number>({
    value: controlledSize,
    defaultValue: defaultSize,
    onChange: onSizeChange,
  });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
      pendingSizeRef.current = null;
    };
  }, []);

  const isRtlHorizontal = () => (isHorizontal ? isRtlElement(containerRef.current) : false);

  const containerSize = isHorizontal ? bounds.width : bounds.height;

  const clampSize = useCallback(
    (next: number) => {
      const crossSize = containerSize;
      // Before the container has real layout (SSR, tests), only `maxSize`
      // bounds the pane; once measurable (> 0), clamp strictly to the container.
      const hasMeasuredWidth = crossSize > 0;
      const containerCap = hasMeasuredWidth
        ? Math.max(minSize, crossSize - HANDLE_THICKNESS - minSize)
        : Number.MAX_SAFE_INTEGER;
      const upper = Math.max(
        minSize,
        maxSize !== undefined ? Math.min(maxSize, containerCap) : containerCap,
      );
      return clamp(next, minSize, upper);
    },
    [containerSize, maxSize, minSize],
  );

  const hasMeasuredContainer = containerSize > 0;
  const resolvedMax = Math.max(
    minSize,
    maxSize !== undefined
      ? hasMeasuredContainer
        ? Math.min(maxSize, containerSize - HANDLE_THICKNESS - minSize)
        : maxSize
      : hasMeasuredContainer
        ? containerSize - HANDLE_THICKNESS - minSize
        : Math.max(defaultSize, size),
  );

  // Keep the resized pane inside the available space when the container
  // shrinks (window resize, sidebar toggle, split orientation change).
  // Skip clamping horizontal widths while `stackBelow` CSS has switched the
  // layout to a stacked vertical column so widening back preserves the width.
  useEffect(() => {
    if (
      stackBelow &&
      isHorizontal &&
      typeof window !== "undefined" &&
      containerRef.current &&
      window.getComputedStyle(containerRef.current).flexDirection === "column"
    ) {
      return;
    }
    const clamped = clampSize(size);
    if (clamped !== size) {
      setSize(clamped);
    }
  }, [clampSize, isHorizontal, setSize, size, stackBelow]);

  const commit = useCallback(
    (next: number) => {
      const clamped = clampSize(next);
      setSize(clamped);
      onResize?.(clamped);
    },
    [clampSize, onResize, setSize],
  );

  // Pointer capture APIs are guarded (`?.`): happy-dom and some SSR-ish
  // environments omit them; in real browsers the guard is a no-op that keeps
  // drag behavior identical. Mirrors `use-data-table.ts`.
  const releaseDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag && event.pointerId !== drag.pointerId) return;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    pendingSizeRef.current = null;
    const target = event.currentTarget;
    const pointerId = event.pointerId;
    if (pointerId !== undefined && target.hasPointerCapture?.(pointerId)) {
      target.releasePointerCapture?.(pointerId);
    }
    dragRef.current = null;
    setDragging(false);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || dragRef.current !== null) return;
    event.preventDefault();
    const pointerId = event.pointerId;
    if (pointerId !== undefined) {
      event.currentTarget.setPointerCapture?.(pointerId);
    }
    const direction = ((resizeFirst ? 1 : -1) * (isRtlHorizontal() ? -1 : 1)) as 1 | -1;
    dragRef.current = {
      pointerId,
      startPointer: isHorizontal ? event.clientX : event.clientY,
      startSize: size,
      direction,
    };
    onResizeStart?.();
    setDragging(true);
  };

  const scheduleSize = (next: number) => {
    pendingSizeRef.current = next;
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pending = pendingSizeRef.current;
      pendingSizeRef.current = null;
      if (pending !== null) setSize(pending);
    });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const delta = (isHorizontal ? event.clientX : event.clientY) - drag.startPointer;
    scheduleSize(clampSize(drag.startSize + delta * drag.direction));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag && event.pointerId !== drag.pointerId) return;
    if (drag) {
      // Cancel a pending frame so the committed size cannot be overwritten by
      // the last pointermove after release.
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      pendingSizeRef.current = null;
      const delta = (isHorizontal ? event.clientX : event.clientY) - drag.startPointer;
      const next = clampSize(drag.startSize + delta * drag.direction);
      setSize(next);
      onResize?.(next);
    }
    releaseDrag(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const decrease = isHorizontal ? KEYS.ArrowLeft : KEYS.ArrowUp;
    const increase = isHorizontal ? KEYS.ArrowRight : KEYS.ArrowDown;
    const key = event.key;

    if (key === decrease || key === increase) {
      event.preventDefault();
      const step = event.shiftKey ? KEYBOARD_STEP * 4 : KEYBOARD_STEP;
      const delta = key === increase ? step : -step;
      const direction = (resizeFirst ? 1 : -1) * (isRtlHorizontal() ? -1 : 1);
      commit(size + delta * direction);
      return;
    }

    if (key === KEYS.Home) {
      event.preventDefault();
      commit(minSize);
      return;
    }

    if (key === KEYS.End) {
      event.preventDefault();
      commit(resolvedMax);
      return;
    }

    if (key === KEYS.Enter) {
      event.preventDefault();
      commit(defaultSize);
    }
  };

  const splitStyle = {
    ...style,
    "--shin-split-size": `${size}px`,
  } as CSSProperties;

  return (
    <div
      ref={mergedContainerRef}
      data-orientation={orientation}
      data-dragging={dragging ? "true" : undefined}
      data-resize-pane={resizePane}
      data-stack-below={stackBelow}
      className={cn("shin-split-panes", className)}
      style={splitStyle}
      {...props}
    >
      <div
        id={firstPaneId}
        data-resized={resizeFirst ? "true" : undefined}
        className={cn("shin-split-pane", !resizeFirst && "shin-split-pane-fill")}
      >
        {first}
      </div>
      {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA separator pattern requires tabindex and keyboard handling, which <hr> cannot host */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        aria-label={handleLabel}
        aria-controls={`${firstPaneId} ${secondPaneId}`}
        aria-valuemin={minSize}
        aria-valuemax={resolvedMax}
        aria-valuenow={Math.round(size)}
        aria-valuetext={`${Math.round(size)} pixels`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={releaseDrag}
        onLostPointerCapture={releaseDrag}
        onKeyDown={handleKeyDown}
        onDoubleClick={() => commit(defaultSize)}
        className="shin-split-handle"
      />
      <div
        id={secondPaneId}
        data-resized={!resizeFirst ? "true" : undefined}
        className={cn("shin-split-pane", resizeFirst && "shin-split-pane-fill")}
      >
        {second}
      </div>
    </div>
  );
}
