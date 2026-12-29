"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect } from "react";
import { positionMatchReferenceWidth } from "../internal/components/OptionGroup";
import { Portal } from "../internal/components/Portal";
import { useInheritedDensity } from "../internal/hooks/use-inherited-density";
import { useComboboxContext } from "./ComboboxContext";
import type { ComboboxContentProps } from "./types";

/**
 * ShinUI ComboboxContent.
 * Anchored floating popover panel with automatic screen collision handling and light dismiss.
 */
export function ComboboxContent({
  className,
  ref: forwardedRef,
  children,
  onKeyDown,
  ...props
}: ComboboxContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    placement,
    strategy,
    handleKeyDown,
    density,
    loading,
    listId,
    activeIndex,
    filteredValues,
  } = useComboboxContext();

  const { present, surfaceRef, state } = useFloatingOverlay<HTMLDivElement>({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
    focusOut: true,
    placement,
    strategy,
    offset: 4,
    onPosition: positionMatchReferenceWidth(strategy),
  });
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);
  const resolvedDensity = useInheritedDensity(density, triggerRef, open);

  // Keep the active option visible by scrolling the list only: `scrollIntoView` would also
  // scroll the page while the panel still sits at its pre-position location.
  const activeValue = filteredValues[activeIndex];
  useEffect(() => {
    if (!open || activeValue === undefined) return;
    const option = document.getElementById(`${listId}-option-${activeIndex}`);
    const list = document.getElementById(listId);
    if (!option || !list) return;
    const top = option.offsetTop - (option.offsetParent === list ? 0 : list.offsetTop);
    const bottom = top + option.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [open, listId, activeIndex, activeValue]);

  if (!present) return null;

  return (
    <Portal>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: content wrapper handles keyboard events */}
      <div
        ref={mergedSurfaceRef}
        role="presentation"
        data-density={resolvedDensity}
        data-state={state}
        aria-busy={loading ? "true" : undefined}
        inert={!open || undefined}
        className={cn(
          "shin-combobox-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        {...props}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </div>
    </Portal>
  );
}
