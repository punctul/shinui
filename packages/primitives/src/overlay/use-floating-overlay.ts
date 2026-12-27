import type { Middleware, Placement, ReferenceElement, Strategy } from "@floating-ui/dom";
import { type RefCallback, type RefObject, useRef } from "react";
import { useDismiss } from "../a11y/use-dismiss";
import { usePresence } from "../motion/use-presence";
import { useMergedRefs } from "../performance/use-merged-refs";
import { type FloatingPosition, useFloating } from "./use-floating";

export interface UseFloatingOverlayOptions<T extends HTMLElement = HTMLElement> {
  /** Whether the overlay is open. */
  open: boolean;
  /** Called with `false` on Escape / outside press. */
  onOpenChange: (open: boolean) => void;
  /** Anchor: a real element or a floating-ui virtual element (e.g. pointer). */
  referenceRef: RefObject<ReferenceElement | null>;
  /** The floating content element. */
  contentRef: RefObject<T | null>;
  /** Refs that should not count as "outside" (e.g. the trigger). */
  ignoreRefs?: RefObject<HTMLElement | null>[] | undefined;
  /** Element refocused after an Escape dismissal. */
  restoreFocusOnEscape?: RefObject<HTMLElement | null> | undefined;
  escapeKey?: boolean | undefined;
  outsidePress?: boolean | undefined;
  /** Ignore secondary/context-menu pointer presses when checking outside clicks. */
  ignoreSecondaryPointerDown?: boolean | undefined;
  /** Dismiss when focus leaves the overlay (Tab navigation). Default: false. */
  focusOut?: boolean | undefined;
  placement?: Placement | undefined;
  strategy?: Strategy | undefined;
  offset?: number | undefined;
  padding?: number | undefined;
  fallbackPlacements?: Placement[] | undefined;
  middleware?: Middleware[] | undefined;
  /** Optional arrow element positioned automatically by floating-ui `arrow()`. */
  arrowRef?: RefObject<HTMLElement | null> | undefined;
  /** Minimum edge padding (px) between the arrow and surface corners. Default: 6. */
  arrowPadding?: number | undefined;
  /** Force a reposition while open (e.g. context-menu re-anchor). */
  updateKey?: number | undefined;
  /** Custom positioning callback (width matching, data-placement, ...). */
  onPosition?: ((position: FloatingPosition) => void) | undefined;
}

export interface UseFloatingOverlayResult<T extends HTMLElement = HTMLElement> {
  /** Keep the surface mounted while its exit transition plays. */
  present: boolean;
  /** Merged ref to attach to the surface element (`contentRef` + presence). */
  surfaceRef: RefCallback<T>;
  /** `data-state` value. */
  state: "open" | "closed";
}

/**
 * Shared anchored-floating overlay engine: light dismiss (outside press +
 * Escape with focus restore), floating-ui positioning with auto-update, and
 * presence (mount-while-exiting) — collapsed into one hook so Popover, Select,
 * Combobox, ContextMenu, Tooltip and DatePicker do not each re-implement it.
 *
 * Dismiss always calls `onOpenChange(false)`; Escape additionally restores focus
 * to `restoreFocusOnEscape` (omit it, as Tooltip does, to keep focus put).
 */
export function useFloatingOverlay<T extends HTMLElement = HTMLElement>({
  open,
  onOpenChange,
  referenceRef,
  contentRef,
  ignoreRefs,
  restoreFocusOnEscape,
  escapeKey,
  outsidePress,
  ignoreSecondaryPointerDown,
  focusOut,
  placement,
  strategy,
  offset,
  padding,
  fallbackPlacements,
  middleware,
  arrowRef,
  arrowPadding,
  updateKey,
  onPosition,
}: UseFloatingOverlayOptions<T>): UseFloatingOverlayResult<T> {
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useDismiss({
    ref: contentRef,
    enabled: open,
    ignoreRefs: ignoreRefs ?? [],
    escapeKey: escapeKey ?? true,
    outsidePress: outsidePress ?? true,
    ignoreSecondaryPointerDown: ignoreSecondaryPointerDown ?? false,
    focusOut: focusOut ?? false,
    restoreFocusOnEscape,
    onDismiss: () => {
      onOpenChangeRef.current(false);
    },
  });

  useFloating({
    open,
    referenceRef,
    contentRef: contentRef as RefObject<HTMLElement | null>,
    placement,
    strategy,
    offset,
    padding,
    fallbackPlacements,
    middleware,
    arrowRef,
    arrowPadding,
    updateKey,
    onPosition,
  });

  const { present, ref: presenceRef } = usePresence<T>(open);
  const surfaceRef = useMergedRefs<T>(contentRef, presenceRef);

  return { present, surfaceRef, state: open ? "open" : "closed" };
}
