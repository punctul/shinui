"use client";

import { prefersReducedMotion } from "@punctul/primitives/motion";
import { type PointerEvent, type RefObject, useCallback, useEffect, useRef } from "react";

export interface UseSwipeDismissOptions {
  /** Whether the gesture is currently active. */
  enabled: boolean;
  /** Target element whose inline style & attributes are mutated (defaults to `event.currentTarget`). */
  targetRef?: RefObject<HTMLElement | null> | undefined;
  /** Primary drag axis. */
  axis: "x" | "y";
  /** Allowed direction along `axis`. */
  direction: "positive" | "negative" | "any";
  /** Distance (px) required to commit dismissal on slow release. */
  thresholdPx: number;
  /** Minimum distance (px) required when committing via fling velocity (> 0.55 px/ms). */
  minFlingDistancePx?: number | undefined;
  /** Exit animation duration (ms) before calling `onDismiss`. */
  exitMs?: number | undefined;
  /** Optional selector that must match the pointerdown target (e.g. sheet grab handle). */
  dragZoneSelector?: string | undefined;
  /** Data attribute set on the dismissed element during the exit animation. */
  dismissedAttr: string;
  /** Called per frame with the clamped drag delta (px). */
  onDragFrame: (el: HTMLElement, delta: number, axis: "x" | "y") => void;
  /** Called when the threshold is crossed to apply the off-screen exit styles. */
  onCommitExit: (el: HTMLElement, delta: number, axis: "x" | "y") => void;
  /** Called to clear inline styles on cancel, snap-back, or rejected controlled close. */
  onResetStyles: (el: HTMLElement) => void;
  /** Called after the exit timer fires. */
  onDismiss: () => void;
  /**
   * Optional predicate checked one frame after `onDismiss`. When it returns
   * `true` (e.g. a controlled Modal that stayed open), inline exit styles are
   * cleared so the element snaps back instead of getting stuck off-screen.
   */
  isStillOpen?: (() => boolean) | undefined;
}

interface ActiveGesture {
  pointerId: number;
  startX: number;
  startY: number;
  lastPos: number;
  lastTime: number;
  velocity: number;
  delta: number;
  locked: boolean;
}

const INTERACTIVE_SELECTOR = "button, a, input, select, textarea";
const AXIS_LOCK_PX = 8;
const FLING_VELOCITY_PX_PER_MS = 0.55;

/**
 * Shared swipe/drag-to-dismiss pointer gesture engine used by `Modal` drawers
 * and `ToastCard`. Handles axis locking, velocity flings, rAF batching, pointer
 * capture / `lostpointercapture`, reduced-motion exit timing, and snap-back if
 * a controlled parent declines dismissal.
 */
export function useSwipeDismiss({
  enabled,
  targetRef,
  axis,
  direction,
  thresholdPx,
  minFlingDistancePx = 32,
  exitMs = 150,
  dragZoneSelector,
  dismissedAttr,
  onDragFrame,
  onCommitExit,
  onResetStyles,
  onDismiss,
  isStillOpen,
}: UseSwipeDismissOptions) {
  const gestureRef = useRef<ActiveGesture | null>(null);
  const frameRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: HTMLElement; delta: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapBackFrameRef = useRef<number | null>(null);

  const callbacksRef = useRef({
    onDragFrame,
    onCommitExit,
    onResetStyles,
    onDismiss,
    isStillOpen,
  });
  callbacksRef.current = {
    onDragFrame,
    onCommitExit,
    onResetStyles,
    onDismiss,
    isStillOpen,
  };

  const cancelFrame = () => {
    pendingRef.current = null;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  };

  const cancelPendingExit = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (snapBackFrameRef.current !== null) {
      cancelAnimationFrame(snapBackFrameRef.current);
      snapBackFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      pendingRef.current = null;
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (snapBackFrameRef.current !== null) {
        cancelAnimationFrame(snapBackFrameRef.current);
        snapBackFrameRef.current = null;
      }
    };
  }, []);

  const resolveEl = (currentTarget: HTMLElement): HTMLElement =>
    targetRef?.current ?? currentTarget;

  const resetGesture = (currentTarget: HTMLElement) => {
    gestureRef.current = null;
    cancelFrame();
    const el = resolveEl(currentTarget);
    el.style.userSelect = "";
    el.style.transition = "";
    callbacksRef.current.onResetStyles(el);
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (gestureRef.current || timerRef.current !== null) return;
    const target = event.target;
    if (target instanceof Element && target.closest(INTERACTIVE_SELECTOR)) return;
    if (dragZoneSelector && !(target instanceof Element && target.closest(dragZoneSelector))) {
      return;
    }

    const pos = axis === "x" ? event.clientX : event.clientY;
    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastPos: pos,
      lastTime: performance.now(),
      velocity: 0,
      delta: 0,
      locked: false,
    };
    resolveEl(event.currentTarget).style.userSelect = "none";
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const rawDx = event.clientX - gesture.startX;
    const rawDy = event.clientY - gesture.startY;
    const el = resolveEl(event.currentTarget);

    if (!gesture.locked) {
      if (Math.abs(rawDx) < AXIS_LOCK_PX && Math.abs(rawDy) < AXIS_LOCK_PX) return;
      const offAxis =
        axis === "x" ? Math.abs(rawDy) > Math.abs(rawDx) : Math.abs(rawDx) > Math.abs(rawDy);
      if (offAxis) {
        gestureRef.current = null;
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
          event.currentTarget.releasePointerCapture?.(event.pointerId);
        }
        el.style.userSelect = "";
        return;
      }
      gesture.locked = true;
    }

    const pos = axis === "x" ? event.clientX : event.clientY;
    const now = performance.now();
    const dt = Math.max(1, now - gesture.lastTime);
    gesture.velocity = (pos - gesture.lastPos) / dt;
    gesture.lastPos = pos;
    gesture.lastTime = now;

    const rawDelta = axis === "x" ? rawDx : rawDy;
    gesture.delta =
      direction === "positive"
        ? Math.max(0, rawDelta)
        : direction === "negative"
          ? Math.min(0, rawDelta)
          : rawDelta;

    pendingRef.current = { el, delta: gesture.delta };
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (!pending) return;
      pending.el.style.transition = "none";
      callbacksRef.current.onDragFrame(pending.el, pending.delta, axis);
    });
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const gesture = gestureRef.current;
    if (gesture && event.pointerId !== gesture.pointerId) return;
    gestureRef.current = null;
    cancelFrame();
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }
    const el = resolveEl(event.currentTarget);
    el.style.userSelect = "";
    if (!gesture) return;
    el.style.transition = "";

    const flingSpeed =
      direction === "positive"
        ? gesture.velocity
        : direction === "negative"
          ? -gesture.velocity
          : gesture.delta >= 0
            ? gesture.velocity
            : -gesture.velocity;
    const absDelta = Math.abs(gesture.delta);

    if (
      absDelta > thresholdPx ||
      (flingSpeed > FLING_VELOCITY_PX_PER_MS && absDelta >= minFlingDistancePx)
    ) {
      el.setAttribute(dismissedAttr, "true");
      callbacksRef.current.onCommitExit(el, gesture.delta, axis);
      timerRef.current = setTimeout(
        () => {
          timerRef.current = null;
          callbacksRef.current.onDismiss();
          if (callbacksRef.current.isStillOpen) {
            snapBackFrameRef.current = requestAnimationFrame(() => {
              snapBackFrameRef.current = null;
              if (callbacksRef.current.isStillOpen?.()) {
                el.removeAttribute(dismissedAttr);
                callbacksRef.current.onResetStyles(el);
              }
            });
          }
        },
        prefersReducedMotion() ? 0 : exitMs,
      );
    } else {
      callbacksRef.current.onResetStyles(el);
    }
  };

  const onPointerCancel = (event: PointerEvent<HTMLElement>) => {
    const gesture = gestureRef.current;
    if (gesture && event.pointerId !== gesture.pointerId) return;
    resetGesture(event.currentTarget);
  };

  const onLostPointerCapture = (event: PointerEvent<HTMLElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    resetGesture(event.currentTarget);
  };

  return {
    cancelPendingExit,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
    },
  };
}
