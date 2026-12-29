"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { TIMING } from "@punctul/shared/constants";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type CSSProperties, useCallback, useId, useMemo, useRef } from "react";
import { Portal } from "../internal/components/Portal";
import { useHoverSurface } from "../internal/hooks/use-hover-surface";
import { useInheritedDensity } from "../internal/hooks/use-inherited-density";
import { renderTrigger } from "../internal/render/renderTrigger";
import { HoverCardContext, useHoverCardContext } from "./HoverCardContext";
import type { HoverCardContentProps, HoverCardProps, HoverCardTriggerProps } from "./types";

/** Grace period that keeps the card open while the pointer travels to it. */
const CLOSE_DELAY = TIMING.TransitionFast;

/**
 * ShinUI HoverCard Root.
 * Anchored floating surface for rich hover previews with hover/focus delays
 * and a hoverable content area (WCAG 1.4.13 dismissible/hoverable/persistent).
 */
export function HoverCard({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  contentId: providedContentId,
  delayDuration = 300,
  placement = "bottom",
  strategy = "absolute",
  children,
}: HoverCardProps) {
  const baseId = useId();
  const contentId = providedContentId ?? `shin-hover-card-${baseId}`;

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
    onOpenChange,
    delayDuration,
    closeDelay: CLOSE_DELAY,
    keepOpenWhileFocused: true,
  });

  const contextValue = useMemo(
    () => ({
      open,
      setOpen,
      triggerRef,
      contentRef,
      contentId,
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
      contentId,
      placement,
      strategy,
      delayDuration,
      scheduleClose,
      cancelClose,
      getTriggerHandlers,
      getContentHandlers,
    ],
  );

  return <HoverCardContext value={contextValue}>{children}</HoverCardContext>;
}

/**
 * HoverCardTrigger.
 * Wraps or renders the trigger with hover and focus handlers. Focus opens
 * instantly so keyboard users get the preview without waiting.
 */
export function HoverCardTrigger({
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
}: HoverCardTriggerProps) {
  const { open, triggerRef, contentId, getTriggerHandlers } = useHoverCardContext();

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

  const triggerProps = {
    ...props,
    ref: mergedTriggerRef,
    type: "button" as const,
    "data-state": open ? ("open" as const) : ("closed" as const),
    "aria-describedby": describedBy(props["aria-describedby"], open ? contentId : undefined),
    ...handlers,
    className,
    children,
  };

  return renderTrigger(render, triggerProps, children, "button", {
    className: "shin-hover-card-trigger",
  });
}

/**
 * HoverCardContent.
 * Floating rich preview positioned via `@floating-ui/dom`; hoverable so the
 * pointer can travel onto the card without dismissing it.
 *
 * The surface is exposed as `role="tooltip"`, so its content is a **read-only
 * preview**: do not place interactive controls (buttons, links, inputs) inside
 * a HoverCard. Use `Popover` when the floating surface needs interaction.
 */
export function HoverCardContent({
  className,
  sideOffset = 8,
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
}: HoverCardContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    contentId,
    placement,
    strategy,
    getContentHandlers,
  } = useHoverCardContext();
  const arrowRef = useRef<HTMLSpanElement | null>(null);

  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    focusOut: true,
    placement,
    strategy,
    offset: sideOffset,
    padding: 6,
    fallbackPlacements: ["top", "bottom", "left", "right"],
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
        id={contentId}
        role="tooltip"
        className={cn(
          "shin-hover-card-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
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
        {showArrow && <span ref={arrowRef} className="shin-hover-card-arrow" aria-hidden="true" />}
      </div>
    </Portal>
  );
}
