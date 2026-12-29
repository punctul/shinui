"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { Children, useEffect, useRef } from "react";
import { positionMatchReferenceWidth } from "../internal/components/OptionGroup";
import { Portal } from "../internal/components/Portal";
import { useInheritedDensity } from "../internal/hooks/use-inherited-density";
import { useSelectContext } from "./SelectContext";
import type { SelectContentProps } from "./types";

/**
 * ShinUI SelectContent.
 * Floating dropdown container holding option items with roving keyboard navigation.
 */
export function SelectContent({
  className,
  sideOffset = 4,
  id: _providedId,
  ref: forwardedRef,
  children,
  onKeyDown,
  ...props
}: SelectContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    selectId,
    placement,
    strategy,
    density,
    pendingFocus,
    loading,
    loadingContent = "Loading…",
    errorContent,
    emptyContent,
  } = useSelectContext();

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
    offset: sideOffset,
    padding: 6,
    fallbackPlacements: ["top-start", "bottom-start"],
    onPosition: positionMatchReferenceWidth(strategy),
  });

  const focusedOnOpenRef = useRef(false);
  useEffect(() => {
    if (!open) {
      focusedOnOpenRef.current = false;
      return;
    }
    if (loading || focusedOnOpenRef.current) return;
    const content = contentRef.current;
    if (content) {
      const selected = content.querySelector<HTMLDivElement>(
        '[role="option"][data-selected="true"]:not([data-disabled="true"])',
      );
      const options = content.querySelectorAll<HTMLDivElement>(
        '[role="option"]:not([data-disabled="true"])',
      );
      const first = options[0];
      // ArrowUp asks for the last option; ArrowDown (and click) keep the
      // selected option or fall back to the first.
      const target =
        pendingFocus.current === "last"
          ? (options[options.length - 1] ?? null)
          : (selected ?? first);
      pendingFocus.current = null;
      if (target) focusedOnOpenRef.current = true;
      // `preventScroll` keeps the browser from jumping the page towards the
      // panel's pre-position location; the option is scrolled into view within
      // the panel's own scrollport instead (below).
      target?.focus({ preventScroll: true });
      if (target) {
        const top = target.offsetTop;
        const bottom = top + target.offsetHeight;
        if (top < content.scrollTop) {
          content.scrollTop = top;
        } else if (bottom > content.scrollTop + content.clientHeight) {
          content.scrollTop = bottom - content.clientHeight;
        }
      }
    }
  }, [open, loading, contentRef, pendingFocus]);
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);
  const resolvedDensity = useInheritedDensity(density, triggerRef, open);

  if (!present) return null;

  const isEmpty = Children.toArray(children).length === 0;
  const hasError = !loading && errorContent != null;
  const showEmpty = !loading && !hasError && emptyContent != null && isEmpty;
  const showState = Boolean(loading || hasError || showEmpty);

  return (
    <Portal>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: content wrapper handles keyboard events */}
      <div
        ref={mergedSurfaceRef}
        id={`${selectId}-content`}
        role={showState ? undefined : "listbox"}
        tabIndex={-1}
        data-density={resolvedDensity}
        data-state={state}
        aria-busy={loading ? "true" : undefined}
        inert={!open || undefined}
        className={cn(
          "shin-select-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        onKeyDown={composeEventHandlers(onKeyDown, (event) => {
          if (event.key === KEYS.Tab) {
            triggerRef.current?.focus();
            setOpen(false);
            return;
          }
          if (event.key === KEYS.PageDown || event.key === KEYS.PageUp) {
            const content = contentRef.current;
            if (!content) return;
            const options = Array.from(
              content.querySelectorAll<HTMLDivElement>(
                '[role="option"]:not([data-disabled="true"])',
              ),
            );
            if (options.length === 0) return;
            event.preventDefault();
            const currentIdx = options.indexOf(document.activeElement as HTMLDivElement);
            const delta = event.key === KEYS.PageDown ? 10 : -10;
            const nextIdx = Math.max(
              0,
              Math.min(options.length - 1, Math.max(currentIdx, 0) + delta),
            );
            options[nextIdx]?.focus();
          }
        })}
        {...props}
      >
        {loading ? (
          <div
            className="shin-option-state shin-select-state"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            {loadingContent}
          </div>
        ) : hasError ? (
          <div className="shin-option-state shin-select-state" role="alert">
            {errorContent}
          </div>
        ) : showEmpty ? (
          <div className="shin-option-state shin-select-state" role="status">
            {emptyContent}
          </div>
        ) : (
          children
        )}
      </div>
    </Portal>
  );
}
