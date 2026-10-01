import { KEYS } from "@punctul/shared/constants";
import { type RefObject, useEffect, useRef } from "react";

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
function isInsideNewerOverlay(target: Node, currentEntry: OverlayEntry): boolean {
  const index = overlayStack.indexOf(currentEntry);
  if (index === -1) return false;

  for (let i = index + 1; i < overlayStack.length; i++) {
    if (overlayStack[i]?.ref.current?.contains(target)) return true;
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
  const entryRef = useRef<OverlayEntry | null>(null);
  if (entryRef.current) {
    entryRef.current.escapeKey = escapeKey;
  }

  useEffect(() => {
    if (!enabled) return;

    const { entry, unregister } = registerOverlay(ref, escapeKeyRef.current);
    entryRef.current = entry;

    function handlePointerDown(event: PointerEvent) {
      if (!outsidePressRef.current) return;
      const target = event.target as Node | null;
      if (!target) return;

      const container = ref.current;
      if (!container || container.contains(target)) {
        return;
      }

      for (const ignoreRef of ignoreRefsRef.current) {
        if (ignoreRef.current?.contains(target)) {
          return;
        }
      }

      if (isInsideNewerOverlay(target, entry)) {
        return;
      }

      onDismissRef.current(event);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (!escapeKeyRef.current || event.defaultPrevented) return;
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

    const doc = typeof document !== "undefined" ? document : null;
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
    const doc = typeof document !== "undefined" ? document : null;
    if (!doc) return;

    function handleFocusIn(event: FocusEvent) {
      const target = event.target as Node | null;
      if (!target) return;

      const container = ref.current;
      if (!container || container.contains(target)) return;

      for (const ignoreRef of ignoreRefsRef.current) {
        if (ignoreRef.current?.contains(target)) return;
      }

      if (entryRef.current && isInsideNewerOverlay(target, entryRef.current)) return;

      onDismissRef.current(event);
    }

    doc.addEventListener("focusin", handleFocusIn, true);
    return () => {
      doc.removeEventListener("focusin", handleFocusIn, true);
    };
  }, [enabled, focusOut, ref]);
}
