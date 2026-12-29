"use client";

import { useControllableState } from "@punctul/primitives/state";
import { composeEventHandlers } from "@punctul/shared/dom";
import { type FocusEvent, type PointerEvent, useCallback, useEffect, useRef } from "react";
import { useDelayedClose } from "./use-delayed-close";

interface UseHoverSurfaceOptions {
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  delayDuration: number;
  closeDelay: number;
  /** Keep the surface open while focus stays inside when opened via focus (e.g. HoverCard). */
  keepOpenWhileFocused?: boolean | undefined;
  /** Require `pointerType === "mouse"` to open on pointerenter (default: false; touch is always ignored). */
  enterRequiresMouse?: boolean | undefined;
  /** Optional predicate to bypass open delay (e.g. sibling tooltip warmup). */
  shouldSkipDelay?: (() => boolean) | undefined;
  /** Optional callback fired whenever the surface transitions from open to closed. */
  onClose?: (() => void) | undefined;
}

export interface HoverTriggerHandlers<T extends HTMLElement = HTMLElement> {
  onPointerDown?: ((event: PointerEvent<T>) => void) | undefined;
  onPointerEnter?: ((event: PointerEvent<T>) => void) | undefined;
  onPointerLeave?: ((event: PointerEvent<T>) => void) | undefined;
  onFocus?: ((event: FocusEvent<T>) => void) | undefined;
  onBlur?: ((event: FocusEvent<T>) => void) | undefined;
}

export interface HoverContentHandlers<T extends HTMLElement = HTMLElement> {
  onPointerEnter?: ((event: PointerEvent<T>) => void) | undefined;
  onPointerLeave?: ((event: PointerEvent<T>) => void) | undefined;
  onFocus?: ((event: FocusEvent<T>) => void) | undefined;
  onBlur?: ((event: FocusEvent<T>) => void) | undefined;
}

/**
 * Shared hover + keyboard-focus controller for floating preview surfaces
 * (`Tooltip` and `HoverCard`). Centralizes delayed open/close timers, mouse-click
 * focus-flash suppression, touch pin handling, and focus-vs-pointer ownership.
 */
export function useHoverSurface({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration,
  closeDelay,
  keepOpenWhileFocused = false,
  enterRequiresMouse = false,
  shouldSkipDelay,
  onClose,
}: UseHoverSurfaceOptions) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerDownRef = useRef(false);
  const openedByRef = useRef<"pointer" | "focus" | null>(null);
  const prevOpenRef = useRef(Boolean(open));

  const { cancelClose, scheduleClose } = useDelayedClose(closeDelay, () => setOpen(false));

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current !== null) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (prevOpenRef.current && !open) {
      openedByRef.current = null;
      onClose?.();
    }
    prevOpenRef.current = Boolean(open);
  }, [open, onClose]);

  useEffect(() => clearOpenTimer, [clearOpenTimer]);

  const focusIsInside = useCallback(() => {
    if (typeof document === "undefined") return false;
    const active = document.activeElement;
    return Boolean(
      active && (triggerRef.current?.contains(active) || contentRef.current?.contains(active)),
    );
  }, []);

  const openFromPointer = useCallback(() => {
    cancelClose();
    clearOpenTimer();
    if (!(keepOpenWhileFocused && openedByRef.current === "focus" && focusIsInside())) {
      openedByRef.current = "pointer";
    }
    if (delayDuration <= 0 || shouldSkipDelay?.()) {
      setOpen(true);
      return;
    }
    openTimerRef.current = setTimeout(() => {
      openTimerRef.current = null;
      setOpen(true);
    }, delayDuration);
  }, [
    cancelClose,
    clearOpenTimer,
    delayDuration,
    focusIsInside,
    keepOpenWhileFocused,
    shouldSkipDelay,
    setOpen,
  ]);

  const openFromFocus = useCallback(() => {
    cancelClose();
    clearOpenTimer();
    openedByRef.current = "focus";
    setOpen(true);
  }, [cancelClose, clearOpenTimer, setOpen]);

  const closeSurface = useCallback(
    (fromBlur = false) => {
      clearOpenTimer();
      if (!fromBlur && keepOpenWhileFocused && openedByRef.current === "focus" && focusIsInside()) {
        return;
      }
      if (fromBlur) {
        openedByRef.current = null;
        cancelClose();
        setOpen(false);
        return;
      }
      scheduleClose();
    },
    [cancelClose, clearOpenTimer, focusIsInside, keepOpenWhileFocused, scheduleClose, setOpen],
  );

  const getTriggerHandlers = useCallback(
    <T extends HTMLElement>(overrides?: HoverTriggerHandlers<T>) => ({
      onPointerDown: composeEventHandlers(overrides?.onPointerDown, (event: PointerEvent<T>) => {
        if (event.pointerType === "mouse") {
          pointerDownRef.current = true;
          requestAnimationFrame(() => {
            pointerDownRef.current = false;
          });
        } else if (event.pointerType === "touch") {
          // Toggle hover surfaces on touch tap for non-link triggers so mobile
          // users (especially iOS Safari where button taps do not focus) can
          // still inspect tooltips and hover cards.
          const isLink = event.currentTarget.tagName === "A";
          if (!isLink) {
            cancelClose();
            clearOpenTimer();
            setOpen((prev) => !prev);
          }
        }
      }),
      onPointerEnter: composeEventHandlers(overrides?.onPointerEnter, (event: PointerEvent<T>) => {
        if (event.pointerType === "touch") return;
        if (enterRequiresMouse && event.pointerType !== "mouse") return;
        openFromPointer();
      }),
      onPointerLeave: composeEventHandlers(overrides?.onPointerLeave, (event: PointerEvent<T>) => {
        // Touch lift emits pointerleave; leave outside-dismiss to close it.
        if (event.pointerType === "touch") return;
        closeSurface(false);
      }),
      onFocus: composeEventHandlers(overrides?.onFocus, () => {
        if (pointerDownRef.current) {
          pointerDownRef.current = false;
          return;
        }
        openFromFocus();
      }),
      onBlur: composeEventHandlers(overrides?.onBlur, (event: FocusEvent<T>) => {
        pointerDownRef.current = false;
        const next = event.relatedTarget as Node | null;
        if (
          keepOpenWhileFocused &&
          next &&
          (contentRef.current?.contains(next) || triggerRef.current?.contains(next))
        ) {
          cancelClose();
          return;
        }
        closeSurface(true);
      }),
    }),
    [
      cancelClose,
      clearOpenTimer,
      closeSurface,
      enterRequiresMouse,
      keepOpenWhileFocused,
      openFromFocus,
      openFromPointer,
      setOpen,
    ],
  );

  const getContentHandlers = useCallback(
    <T extends HTMLElement>(overrides?: HoverContentHandlers<T>) => ({
      onPointerEnter: composeEventHandlers(overrides?.onPointerEnter, () => {
        cancelClose();
        clearOpenTimer();
      }),
      onPointerLeave: composeEventHandlers(overrides?.onPointerLeave, (event: PointerEvent<T>) => {
        if (event.pointerType === "touch") return;
        closeSurface(false);
      }),
      onFocus: composeEventHandlers(overrides?.onFocus, () => {
        cancelClose();
        clearOpenTimer();
      }),
      onBlur: composeEventHandlers(overrides?.onBlur, (event: FocusEvent<T>) => {
        const next = event.relatedTarget as Node | null;
        if (next && (contentRef.current?.contains(next) || triggerRef.current?.contains(next))) {
          return;
        }
        closeSurface(true);
      }),
    }),
    [cancelClose, clearOpenTimer, closeSurface],
  );

  return {
    open: !!open,
    setOpen,
    triggerRef,
    contentRef,
    scheduleClose,
    cancelClose,
    getTriggerHandlers,
    getContentHandlers,
  };
}
