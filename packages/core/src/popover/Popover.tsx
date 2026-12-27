"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { getFocusableElements } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type MouseEvent, useCallback, useEffect, useId, useMemo, useRef } from "react";
import { Portal } from "../utils/Portal";
import { renderButtonTrigger } from "../utils/renderButtonTrigger";
import { useInheritedDensity } from "../utils/use-inherited-density";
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
  density,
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
  const resolvedDensity = useInheritedDensity(density, triggerRef, !!open);

  const contextValue = useMemo(
    () => ({
      open: !!open,
      setOpen,
      triggerRef,
      contentRef,
      popoverId,
      placement,
      strategy,
      density: resolvedDensity,
    }),
    [open, setOpen, popoverId, placement, strategy, resolvedDensity],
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
  const { open, setOpen, contentRef, triggerRef, popoverId, placement, strategy, density } =
    usePopoverContext();
  const shouldAutoFocus = autoFocus ?? role === "dialog";

  // Light dismiss (outside click excluding the trigger, Escape restores focus)
  // + anchored positioning + presence, shared with every floating overlay.
  // Declared before autoFocus so the overlay registers in overlayStack before
  // any focusin event fires when opening a nested Popover.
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

  if (!present && !forceMount) {
    return null;
  }

  return (
    <Portal>
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-modal is only emitted for the dialog role */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: dynamic overlay role handles Tab boundary focus return */}
      <div
        ref={mergedSurfaceRef}
        id={popoverId}
        role={role}
        aria-modal={role === "dialog" ? "false" : undefined}
        data-state={state}
        data-density={density}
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
        onKeyDown={(event) => {
          props.onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== KEYS.Tab) return;
          const surface = contentRef.current;
          const trigger = triggerRef.current;
          if (!surface || !trigger) return;
          const focusables = getFocusableElements(surface);
          const active = document.activeElement;
          if (event.shiftKey) {
            if (focusables.length === 0 || active === focusables[0] || active === surface) {
              event.preventDefault();
              trigger.focus();
              setOpen(false);
            }
          } else if (focusables.length === 0 || active === focusables[focusables.length - 1]) {
            // Restore focus to trigger before closing so native Tab advances to
            // the next control in document order instead of jumping to body end.
            trigger.focus();
            setOpen(false);
          }
        }}
      >
        {children}
      </div>
    </Portal>
  );
}
