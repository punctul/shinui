"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { positionMatchReferenceWidth } from "../utils/OptionGroup";
import { Portal } from "../utils/Portal";
import { useInheritedDensity } from "../utils/use-inherited-density";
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
    offset: 6,
    onPosition: positionMatchReferenceWidth(strategy),
  });
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);
  const resolvedDensity = useInheritedDensity(density, triggerRef, open);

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
