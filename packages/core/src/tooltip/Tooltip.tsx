"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type CSSProperties, useCallback, useEffect, useId, useMemo, useRef } from "react";
import { Portal } from "../internal/components/Portal";
import { useHoverSurface } from "../internal/hooks/use-hover-surface";
import { useInheritedDensity } from "../internal/hooks/use-inherited-density";
import { renderTrigger } from "../internal/render/renderTrigger";
import { TooltipContext, useTooltipContext } from "./TooltipContext";
import type {
  TooltipContentProps,
  TooltipProps,
  TooltipTriggerProps,
  TooltipTriggerRenderProps,
} from "./types";

/** Grace period that keeps the tooltip open while the pointer moves to it. */
const CLOSE_DELAY = 100;
/** Shared warmup window (ms) where sibling tooltips skip their open delay. */
const WARMUP_WINDOW_MS = 300;
let lastTooltipCloseAt = 0;
let closeActiveTooltip: { close: () => void } | null = null;

/**
 * ShinUI Tooltip Root.
 * Anchored floating micro-guidance overlay with hover/focus delays, a hoverable
 * content surface and graceful close (WCAG 1.4.13).
 */
export function Tooltip({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  delayDuration = 200,
  placement = "top",
  strategy = "absolute",
  children,
}: TooltipProps) {
  const baseId = useId();
  const tooltipId = `shin-tooltip-${baseId}`;

  const shouldSkipDelay = useCallback(
    () => lastTooltipCloseAt > 0 && Date.now() - lastTooltipCloseAt < WARMUP_WINDOW_MS,
    [],
  );
  const handleClose = useCallback(() => {
    lastTooltipCloseAt = Date.now();
  }, []);

  const forceCloseRef = useRef<{ close: () => void }>({ close: () => {} });

  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    scheduleClose,
    cancelClose,
    getTriggerHandlers,
    getContentHandlers,
  } = useHoverSurface({
    open: controlledOpen,
    defaultOpen,
    onOpenChange: (next) => {
      if (next) {
        if (closeActiveTooltip && closeActiveTooltip !== forceCloseRef.current) {
          closeActiveTooltip.close();
        }
        closeActiveTooltip = forceCloseRef.current;
      } else if (closeActiveTooltip === forceCloseRef.current) {
        closeActiveTooltip = null;
      }
      onOpenChange?.(next);
    },
    delayDuration,
    closeDelay: CLOSE_DELAY,
    keepOpenWhileFocused: true,
    enterRequiresMouse: true,
    shouldSkipDelay,
    onClose: () => {
      if (closeActiveTooltip === forceCloseRef.current) {
        closeActiveTooltip = null;
      }
      handleClose();
    },
  });
  forceCloseRef.current.close = () => setOpen(false);

  useEffect(() => {
    const handle = forceCloseRef.current;
    if (open) {
      if (closeActiveTooltip && closeActiveTooltip !== handle) {
        closeActiveTooltip.close();
      }
      closeActiveTooltip = handle;
    }
    return () => {
      if (closeActiveTooltip === handle) {
        closeActiveTooltip = null;
      }
    };
  }, [open]);

  const contextValue = useMemo(
    () => ({
      open,
      setOpen,
      triggerRef,
      contentRef,
      tooltipId,
      placement,
      strategy,
      delayDuration,
      scheduleClose,
      cancelClose,
      getTriggerHandlers,
      getContentHandlers,
    }),
    [
      open,
      setOpen,
      triggerRef,
      contentRef,
      tooltipId,
      placement,
      strategy,
      delayDuration,
      scheduleClose,
      cancelClose,
      getTriggerHandlers,
      getContentHandlers,
    ],
  );

  return <TooltipContext value={contextValue}>{children}</TooltipContext>;
}

/**
 * ShinUI TooltipTrigger.
 * Wraps or renders the trigger button with hover and focus handlers. Focus
 * opens instantly (keyboard users should not wait for the hover delay).
 */
export function TooltipTrigger({
  render,
  className,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ref: forwardedRef,
  children,
  ...props
}: TooltipTriggerProps) {
  const { open, triggerRef, tooltipId, getTriggerHandlers } = useTooltipContext();

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
    },
    [triggerRef],
  );
  const mergedTriggerRef = useMergedRefs<HTMLButtonElement>(forwardedRef, setTriggerRef);

  const handlers = getTriggerHandlers<HTMLButtonElement>({
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
  });

  const triggerProps: TooltipTriggerRenderProps = {
    ...props,
    ref: mergedTriggerRef,
    type: "button",
    "data-state": open ? "open" : "closed",
    "aria-describedby": describedBy(props["aria-describedby"], open ? tooltipId : undefined),
    ...handlers,
    className,
    children,
  };

  return renderTrigger(render, triggerProps, children, "button", {
    className: "shin-tooltip-trigger",
  });
}

/**
 * ShinUI TooltipContent.
 * Floating popup positioned via @floating-ui/dom; hoverable so users can move
 * the pointer onto it without dismissing the tooltip.
 */
export function TooltipContent({
  className,
  sideOffset = 6,
  showArrow = false,
  id: _providedId,
  style,
  ref: forwardedRef,
  children,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TooltipContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    tooltipId,
    placement,
    strategy,
    getContentHandlers,
  } = useTooltipContext();
  const arrowRef = useRef<HTMLSpanElement | null>(null);

  // Tooltip never steals focus on dismiss (no `restoreFocusOnEscape`).
  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    // Close when focus moves into a modal dialog or elsewhere; otherwise a
    // focused trigger can keep a tooltip open and let its Escape handler steal
    // the key from the dialog.
    focusOut: true,
    placement,
    strategy,
    offset: sideOffset,
    padding: 6,
    fallbackPlacements: ["bottom", "top", "right", "left"],
    arrowRef: showArrow ? arrowRef : undefined,
  });
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);
  const resolvedDensity = useInheritedDensity(undefined, triggerRef, open);

  if (!present) return null;

  const handlers = getContentHandlers<HTMLDivElement>({
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
  });

  return (
    <Portal>
      <div
        ref={mergedSurfaceRef}
        id={tooltipId}
        role="tooltip"
        className={cn("shin-tooltip-content", "shin-floating-surface", className)}
        data-density={resolvedDensity}
        data-state={state}
        inert={!open || undefined}
        style={
          {
            position: strategy,
            "--shin-side-offset": `${sideOffset}px`,
            ...style,
          } as CSSProperties
        }
        {...props}
        {...handlers}
      >
        {children}
        {showArrow && <span ref={arrowRef} className="shin-tooltip-arrow" aria-hidden="true" />}
      </div>
    </Portal>
  );
}
