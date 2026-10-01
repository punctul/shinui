"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { getFocusableElements } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type MouseEvent, useCallback, useEffect, useId, useMemo, useRef } from "react";
import { Portal } from "../utils/Portal";
import { renderButtonTrigger } from "../utils/renderButtonTrigger";
import { PopoverContext, usePopoverContext } from "./PopoverContext";
import type {
  PopoverContentProps,
  PopoverProps,
  PopoverTriggerProps,
  PopoverTriggerRenderProps,
} from "./types";

/**
 * ShinUI Popover Root.
 * Anchored Floating Primitive powered by @floating-ui/dom and useDismiss.
 */
export function Popover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  strategy = "absolute",
  children,
}: PopoverProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const baseId = useId();
  const popoverId = `shin-popover-${baseId}`;
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);

  const contextValue = useMemo(
    () => ({
      open: !!open,
      setOpen,
      triggerRef,
      contentRef,
      popoverId,
      placement,
      strategy,
    }),
    [open, setOpen, popoverId, placement, strategy],
  );

  return <PopoverContext value={contextValue}>{children}</PopoverContext>;
}

export function PopoverTrigger({
  render,
  className,
  onClick,
  ref: forwardedRef,
  children,
  ...props
}: PopoverTriggerProps) {
  const { open, setOpen, triggerRef, popoverId } = usePopoverContext();

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setOpen(!open);
    onClick?.(event);
  };

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
    },
    [triggerRef],
  );
  const mergedRef = useMergedRefs<HTMLButtonElement>(forwardedRef, setTriggerRef);

  const triggerProps: PopoverTriggerRenderProps = {
    ...props,
    ref: mergedRef,
    type: "button",
    "aria-haspopup": props["aria-haspopup"] ?? "dialog",
    "aria-expanded": open,
    "aria-controls": popoverId,
    "data-state": open ? "open" : "closed",
    onClick: handleClick,
    className,
    children,
  };

  return renderButtonTrigger(triggerProps, render, children, { variant: "outline" });
}

export function PopoverContent({
  className,
  offsetValue = 8,
  forceMount = false,
  role = "dialog",
  autoFocus,
  initialFocus,
  id: _providedId,
  ref: forwardedRef,
  children,
  style,
  ...props
}: PopoverContentProps) {
  const { open, setOpen, contentRef, triggerRef, popoverId, placement, strategy } =
    usePopoverContext();
  const shouldAutoFocus = autoFocus ?? role === "dialog";

  useEffect(() => {
    if (!open || !shouldAutoFocus) return;
    const surface = contentRef.current;
    if (!surface) return;
    const target = initialFocus?.current ?? getFocusableElements(surface)[0] ?? surface;
    target.focus({ preventScroll: true });
  }, [open, shouldAutoFocus, initialFocus, contentRef]);

  const hasAccessibleName = Boolean(props["aria-label"] || props["aria-labelledby"]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !open || role !== "dialog") return;
    if (hasAccessibleName) return;
    console.warn(
      '[ShinUI] <PopoverContent role="dialog"> needs an accessible name. ' +
        'Pass aria-label or aria-labelledby (or use role="group" for non-dialog content).',
    );
  }, [open, role, hasAccessibleName]);

  // Light dismiss (outside click excluding the trigger, Escape restores focus)
  // + anchored positioning + presence, shared with every floating overlay.
  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
    focusOut: true,
    placement,
    strategy,
    offset: offsetValue,
  });
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);

  if (!present && !forceMount) {
    return null;
  }

  return (
    <Portal>
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-modal is only emitted for the dialog role */}
      <div
        ref={mergedSurfaceRef}
        id={popoverId}
        role={role}
        aria-modal={role === "dialog" ? "false" : undefined}
        data-state={state}
        hidden={!present || undefined}
        inert={!open || undefined}
        tabIndex={-1}
        className={cn(
          "shin-popover-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        style={{
          position: strategy,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    </Portal>
  );
}
