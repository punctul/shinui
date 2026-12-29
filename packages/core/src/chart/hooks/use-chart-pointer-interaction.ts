"use client";

import { useDismiss } from "@punctul/primitives/a11y";
import { KEYS } from "@punctul/shared/constants";
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { createSVGProjector, type SVGProjector } from "../utils/chart-utils";

interface UseChartPointerInteractionOptions {
  interactive: boolean;
  count: number;
  orientation?: "x" | "y" | undefined;
  /** Resolve SVG viewBox coordinates (x, y) to the hovered item index or null. */
  resolveIndex: (x: number, y: number) => number | null;
  /** Called whenever the active hover index changes (or clears to null). */
  onHoverIndexChange: (index: number | null) => void;
  /** Enable outside-press dismissal while a tooltip/hover state is open. */
  isActive: boolean;
  /** Optional shared SVG ref (merged with forwarded ref in chart components). */
  svgRef?: RefObject<SVGSVGElement | null> | undefined;
  /** Process moves synchronously when `requestAnimationFrame` is unavailable. */
  fallbackSyncWithoutRaf?: boolean;
}

/**
 * Shared pointer, mouse, touch-dismiss, rAF-throttling, and keyboard navigation
 * controller for interactive SVG charts.
 */
export function useChartPointerInteraction({
  interactive,
  count,
  orientation = "x",
  resolveIndex,
  onHoverIndexChange,
  isActive,
  svgRef: externalSvgRef,
  fallbackSyncWithoutRaf = false,
}: UseChartPointerInteractionOptions) {
  const internalSvgRef = useRef<SVGSVGElement | null>(null);
  const svgRef = externalSvgRef ?? internalSvgRef;
  const hoverIndexRef = useRef<number | null>(null);
  // Cache the client->viewBox projector for a gesture so move events avoid
  // forcing layout reads on every frame.
  const projectorRef = useRef<SVGProjector | null>(null);
  const frameRef = useRef<number | null>(null);
  const pendingRef = useRef<{
    clientX: number;
    clientY: number;
    svg: SVGSVGElement;
  } | null>(null);
  const isPointerActiveRef = useRef(false);

  const resolveIndexRef = useRef(resolveIndex);
  resolveIndexRef.current = resolveIndex;
  const onHoverIndexChangeRef = useRef(onHoverIndexChange);
  onHoverIndexChangeRef.current = onHoverIndexChange;

  const cancelPendingFrame = useCallback(() => {
    pendingRef.current = null;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const applyHover = useCallback((index: number | null) => {
    if (index === hoverIndexRef.current) return;
    hoverIndexRef.current = index;
    onHoverIndexChangeRef.current(index);
  }, []);

  const clearHover = useCallback(() => {
    isPointerActiveRef.current = false;
    cancelPendingFrame();
    projectorRef.current = null;
    if (hoverIndexRef.current !== null) {
      hoverIndexRef.current = null;
    }
    onHoverIndexChangeRef.current(null);
  }, [cancelPendingFrame]);

  useEffect(() => cancelPendingFrame, [cancelPendingFrame]);

  // A cached client-to-SVG matrix includes the element's viewport position, so
  // it is wrong after any scroll or resize. Drop it; the next move rebuilds it.
  useEffect(() => {
    if (!interactive || typeof window === "undefined") return;
    const invalidate = () => {
      projectorRef.current = null;
    };
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate);
    return () => {
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
    };
  }, [interactive]);

  // Drop stale hover when the plotted dataset shrinks below the current index.
  useEffect(() => {
    const current = hoverIndexRef.current;
    if (current !== null && current >= count) {
      clearHover();
    }
  }, [count, clearHover]);

  // Tap outside an open chart inspection closes it (touch equivalent of pointerleave).
  useDismiss({
    ref: svgRef,
    enabled: interactive && isActive,
    escapeKey: false,
    onDismiss: clearHover,
  });

  const processMove = (clientX: number, clientY: number, svg: SVGSVGElement) => {
    let project = projectorRef.current;
    if (!project) {
      project = createSVGProjector(svg);
      projectorRef.current = project;
    }
    const point = project(clientX, clientY);
    applyHover(resolveIndexRef.current(point.x, point.y));
  };

  const scheduleHover = (clientX: number, clientY: number, svg: SVGSVGElement) => {
    pendingRef.current = { clientX, clientY, svg };
    if (fallbackSyncWithoutRaf && typeof requestAnimationFrame === "undefined") {
      pendingRef.current = null;
      processMove(clientX, clientY, svg);
      return;
    }
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (!pending) return;
      processMove(pending.clientX, pending.clientY, pending.svg);
    });
  };

  const handleMouseEnter = (e: MouseEvent<SVGSVGElement>) => {
    if (!interactive || isPointerActiveRef.current) return;
    svgRef.current = e.currentTarget;
    projectorRef.current = createSVGProjector(e.currentTarget);
  };

  const handleMouseMove = (e: MouseEvent<SVGSVGElement>) => {
    if (!interactive || count === 0 || isPointerActiveRef.current) return;
    svgRef.current = e.currentTarget;
    scheduleHover(e.clientX, e.clientY, e.currentTarget);
  };

  const handleMouseLeave = () => {
    clearHover();
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if (!interactive || count === 0) return;
    svgRef.current = e.currentTarget;
    if (e.pointerType !== "mouse") {
      isPointerActiveRef.current = true;
    }
    cancelPendingFrame();
    projectorRef.current = createSVGProjector(e.currentTarget);
    processMove(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!interactive || count === 0) return;
    svgRef.current = e.currentTarget;
    if (e.pointerType !== "mouse") {
      isPointerActiveRef.current = true;
    }
    scheduleHover(e.clientX, e.clientY, e.currentTarget);
  };

  const handlePointerUp = () => {
    // Keep any tapped inspection open until the next outside tap.
    isPointerActiveRef.current = false;
  };

  const handlePointerCancel = () => {
    clearHover();
  };

  const handlePointerLeave = (event: PointerEvent<SVGSVGElement>) => {
    isPointerActiveRef.current = false;
    // Touch lift emits pointerleave; keep the tapped point pinned until an outside tap.
    if (event.pointerType === "touch") return;
    clearHover();
  };

  const handleKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!interactive || count === 0) return;
    svgRef.current = e.currentTarget;
    const nextKey = orientation === "y" ? KEYS.ArrowDown : KEYS.ArrowRight;
    const prevKey = orientation === "y" ? KEYS.ArrowUp : KEYS.ArrowLeft;
    if (e.key === nextKey || e.key === KEYS.ArrowRight) {
      e.preventDefault();
      const next =
        hoverIndexRef.current === null ? 0 : Math.min(count - 1, hoverIndexRef.current + 1);
      applyHover(next);
    } else if (e.key === prevKey || e.key === KEYS.ArrowLeft) {
      e.preventDefault();
      const prev =
        hoverIndexRef.current === null ? count - 1 : Math.max(0, hoverIndexRef.current - 1);
      applyHover(prev);
    } else if (e.key === KEYS.Home) {
      e.preventDefault();
      applyHover(0);
    } else if (e.key === KEYS.End) {
      e.preventDefault();
      applyHover(count - 1);
    } else if (e.key === KEYS.Escape) {
      if (hoverIndexRef.current !== null) {
        e.preventDefault();
        e.stopPropagation();
        clearHover();
      }
    }
  };

  const svgProps = {
    onMouseEnter: handleMouseEnter,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancel,
    onPointerLeave: handlePointerLeave,
    onKeyDown: handleKeyDown,
  };

  return {
    svgRef,
    hoverIndexRef,
    cancelPendingFrame,
    clearHover,
    handleMouseEnter,
    handleMouseMove,
    handleMouseLeave,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handlePointerLeave,
    handleKeyDown,
    svgProps,
  };
}
