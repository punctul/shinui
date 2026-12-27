import { KEYS } from "@punctul/shared/constants";
import { type RefObject, useEffect, useRef } from "react";
import { useIsomorphicLayoutEffect } from "../performance/use-isomorphic-layout-effect";

export interface UseDismissOptions<
  TTarget extends Element = HTMLElement,
  TIgnore extends Element = HTMLElement,
> {
  /** Target container ref to guard */
  ref: RefObject<TTarget | null>;
  /** Callback triggered when user clicks outside or presses Escape. Receives the originating event. */
  onDismiss: (event?: Event) => void;
  /** Whether the dismiss listeners are active (default: true) */
  enabled?: boolean;
  /** Optional refs to ignore when checking outside clicks (e.g., trigger button) */
  ignoreRefs?: Array<RefObject<TIgnore | null>>;
  /** Whether to listen to Escape key (default: true) */
  escapeKey?: boolean;
  /** Whether to listen to outside pointer events (default: true) */
  outsidePress?: boolean;
  /**
   * Dismiss when focus leaves the overlay (and its ignore refs), e.g. when the
   * user Tabs out of a menu/listbox. Default: false.
   */
  focusOut?: boolean;
  /** Element refocused after an Escape dismissal (outside press keeps focus). */
  restoreFocusOnEscape?: RefObject<HTMLElement | null> | undefined;
  /**
   * Ignore secondary-button (right-click) pointerdown events inside `ignoreRefs`
   * so context menus can re-anchor smoothly on platforms that fire `contextmenu`
   * on mouseup (e.g. Windows).
   */
  ignoreSecondaryPointerDown?: boolean;
}

interface OverlayEntry {
  ref: RefObject<Element | null>;
  escapeKey: boolean;
}

/**
 * Registry of currently-open light-dismiss overlays (popovers, selects,
 * comboboxes, menus, tooltips) in **registration order**.
 *
 * Order — not DOM containment — decides nesting: a nested overlay is often
 * portalled out of its parent's DOM subtree, so `parent.contains(child)` is
 * unreliable. Any overlay registered *after* another (and still open) is treated
 * as nested, so Escape closes exactly the most recently opened layer.
 */
const overlayStack: OverlayEntry[] = [];

/** Registers an overlay container; returns the stack entry and an unregister cleanup. */
function registerOverlay(
  ref: RefObject<Element | null>,
  escapeKey: boolean,
): { entry: OverlayEntry; unregister: () => void } {
  const entry: OverlayEntry = { ref, escapeKey };
  overlayStack.push(entry);
  return {
    entry,
    unregister: () => {
      const index = overlayStack.indexOf(entry);
      if (index >= 0) overlayStack.splice(index, 1);
    },
  };
}

/**
 * True when `target` belongs to an overlay registered *after* `currentEntry` (a nested
 * child surface). Ancestor overlays are intentionally excluded: interacting
 * with a parent must close the child, while interacting with a child must not
 * dismiss the parent.
 */
function isInsideNewerOverlay(
  event: Event,
  target: Node | null,
  currentEntry: OverlayEntry,
): boolean {
  const index = overlayStack.indexOf(currentEntry);
  if (index === -1) return false;

  for (let i = index + 1; i < overlayStack.length; i++) {
    if (eventContainsElement(event, target, overlayStack[i]?.ref.current)) return true;
  }
  return false;
}

/**
 * True when a more recently registered overlay that handles Escape is still open.
 * Layers with `escapeKey: false` (e.g. hover chart tooltips) do not block Escape
 * on an open parent popover or menu.
 */
function hasNestedOverlay(currentEntry: OverlayEntry): boolean {
  const index = overlayStack.indexOf(currentEntry);
  if (index === -1) return false;
  for (let i = index + 1; i < overlayStack.length; i++) {
    if (overlayStack[i]?.escapeKey) return true;
  }
  return false;
}

function eventContainsElement(
  event: Event,
  target: Node | null,
  el: Element | null | undefined,
): boolean {
  if (!el) return false;
  const path = typeof event.composedPath === "function" ? event.composedPath() : null;
  if (path && path.length > 0) return path.includes(el);
  return target !== null && el.contains(target);
}

/**
 * Handles light dismiss behavior (click outside and Escape key).
 * Essential fallback for modals, popovers, and floating menus.
 */
export function useDismiss<
  TTarget extends Element = HTMLElement,
  TIgnore extends Element = HTMLElement,
>({
  ref,
  onDismiss,
  enabled = true,
  ignoreRefs = [],
  escapeKey = true,
  outsidePress = true,
  focusOut = false,
  restoreFocusOnEscape,
  ignoreSecondaryPointerDown = false,
}: UseDismissOptions<TTarget, TIgnore>): void {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  const ignoreRefsRef = useRef(ignoreRefs);
  useEffect(() => {
    ignoreRefsRef.current = ignoreRefs;
  });

  const escapeKeyRef = useRef(escapeKey);
  escapeKeyRef.current = escapeKey;
  const outsidePressRef = useRef(outsidePress);
  outsidePressRef.current = outsidePress;
  const restoreFocusRef = useRef(restoreFocusOnEscape);
  restoreFocusRef.current = restoreFocusOnEscape;
  const ignoreSecondaryRef = useRef(ignoreSecondaryPointerDown);
  ignoreSecondaryRef.current = ignoreSecondaryPointerDown;
  const entryRef = useRef<OverlayEntry | null>(null);
  if (entryRef.current) {
    entryRef.current.escapeKey = escapeKey;
  }

  useIsomorphicLayoutEffect(() => {
    if (!enabled) return;

    const { entry, unregister } = registerOverlay(ref, escapeKeyRef.current);
    entryRef.current = entry;

    function handlePointerDown(event: PointerEvent) {
      if (!outsidePressRef.current) return;
      const target = event.target as Node | null;
      if (!target) return;

      const container = ref.current;
      if (!container || eventContainsElement(event, target, container)) {
        return;
      }

      for (const ignoreRef of ignoreRefsRef.current) {
        if (eventContainsElement(event, target, ignoreRef.current)) {
          if (!ignoreSecondaryRef.current || event.button === 2) {
            return;
          }
        }
      }

      if (isInsideNewerOverlay(event, target, entry)) {
        return;
      }

      onDismissRef.current(event);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!escapeKeyRef.current || event.defaultPrevented) return;
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === KEYS.Escape) {
        if (hasNestedOverlay(entry)) return;
        // The overlay owns this Escape press: stop it before a parent native
        // <dialog> turns the same keydown into a `cancel` event.
        event.preventDefault();
        event.stopPropagation();
        onDismissRef.current(event);
        restoreFocusRef.current?.current?.focus();
      }
    }

    const doc = ref.current?.ownerDocument ?? (typeof document !== "undefined" ? document : null);
    if (!doc) {
      return () => {
        entryRef.current = null;
        unregister();
      };
    }

    doc.addEventListener("pointerdown", handlePointerDown, true);
    doc.addEventListener("keydown", handleKeyDown, false);

    return () => {
      entryRef.current = null;
      unregister();
      doc.removeEventListener("pointerdown", handlePointerDown, true);
      doc.removeEventListener("keydown", handleKeyDown, false);
    };
  }, [enabled, ref]);

  useEffect(() => {
    if (!enabled || !focusOut) return;
    const doc = ref.current?.ownerDocument ?? (typeof document !== "undefined" ? document : null);
    if (!doc) return;

    function handleFocusIn(event: FocusEvent) {
      const target = event.target as Node | null;
      if (!target) return;

      const container = ref.current;
      if (!container || eventContainsElement(event, target, container)) return;

      if (!ignoreSecondaryRef.current) {
        for (const ignoreRef of ignoreRefsRef.current) {
          if (eventContainsElement(event, target, ignoreRef.current)) return;
        }
      }

      if (entryRef.current && isInsideNewerOverlay(event, target, entryRef.current)) return;

      onDismissRef.current(event);
    }

    doc.addEventListener("focusin", handleFocusIn, true);
    return () => {
      doc.removeEventListener("focusin", handleFocusIn, true);
    };
  }, [enabled, focusOut, ref]);
}
