"use client";

import { useHotkey } from "@punctul/primitives/a11y";
import { useAnimatedList, useFlipTransition } from "@punctul/primitives/motion";
import { useTopModalDialog } from "@punctul/primitives/overlay";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { KEYS } from "@punctul/shared/constants";
import { isRtlElement } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Portal } from "../internal/components/Portal";
import { ToastCard } from "./ToastCard";
import { autoCloseToast, toast, toastStore } from "./toast-store";
import type { ToasterProps, ToastItem, ToastPosition } from "./types";

/** Delay before a collapsed deck folds back after the pointer leaves it. */
const HOVER_OUT_MS = 120;
/** Below this width the stack snaps to the horizontal centre. */
const COMPACT_QUERY = "(max-width: 639px)";
const DEFAULT_HOTKEY = "alt+t";

const emptyToasts: ToastItem[] = [];

/** Stable server snapshot: no Toaster is registered during SSR. */
const getNoActiveToaster = () => null;

const toCssLength = (value: number | string | undefined) =>
  typeof value === "number" ? `${value}px` : value;

/**
 * Auto-dismiss countdowns pause while the tab is hidden, so a toast fired in a
 * background tab is still readable when the user comes back to it.
 */
function subscribePageVisibility(listener: () => void) {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

const getPageVisible = () =>
  typeof document === "undefined" || document.visibilityState !== "hidden";

/**
 * ShinUI Toaster Container.
 * Subscribes to global toastStore via useSyncExternalStore and displays notifications.
 */
export function Toaster({
  position = "bottom-right",
  richColors = false,
  closeButton = true,
  expand = false,
  limit = 6,
  offset,
  gap,
  progress = false,
  hotkey = DEFAULT_HOTKEY,
  portal = false,
  swipeToDismiss = false,
  closeLabel,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
  "aria-label": ariaLabel,
  ...props
}: ToasterProps) {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    () => emptyToasts,
  );

  const pageVisible = useSyncExternalStore(subscribePageVisibility, getPageVisible, () => true);
  const topModalDialog = useTopModalDialog();
  const isCompact = useMediaQuery(COMPACT_QUERY);
  const sectionRef = useRef<HTMLElement | null>(null);

  // The store is a singleton: if a second Toaster mounts (a page-level one next
  // to the app-level one) only the most recent instance renders, so toasts are
  // never painted twice.
  const [toasterId] = useState(() => Symbol("shin-toaster"));
  // Registering must not re-run on limit changes (that would briefly apply the
  // previous owner's cap and trim toasts), so the mount effect reads the latest
  // limit through a ref.
  const limitRef = useRef(limit);
  limitRef.current = limit;
  const activeToaster = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getActiveToaster,
    getNoActiveToaster,
  );
  useIsomorphicLayoutEffect(
    () => toastStore.registerToaster(toasterId, limitRef.current),
    [toasterId],
  );

  // The active Toaster owns the live limit; re-applied on every change and
  // handed back to the previous owner on unmount.
  useIsomorphicLayoutEffect(() => toastStore.setLimitFor(toasterId, limit), [toasterId, limit]);

  // Keep dismissed cards mounted while their exit transition plays.
  const entries = useAnimatedList<ToastItem, HTMLDivElement>(toasts, (item) => item.id);

  // Keyboard shortcut that moves focus into the region so the cards can be
  // walked with Tab/Escape (the section itself is programme-focusable).
  // Remember where focus came from so it can be handed back when the deck empties.
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  useHotkey(
    hotkey === false ? "" : hotkey,
    () => {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body) {
        restoreFocusRef.current = active;
      }
      sectionRef.current?.focus();
    },
    { enabled: hotkey !== false && activeToaster === toasterId && entries.length > 0 },
  );

  // Stacked (overlapping) cards fan out while the pointer/focus is inside.
  const [isHovered, setIsHovered] = useState(false);
  const isTouchSectionRef = useRef(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      hoverTimeoutRef.current = null;
    }, HOVER_OUT_MS);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  // The section unmounts (early return below) before the pointer can leave it,
  // so `mouseleave`/`blur` never fire for the empty deck. Reset the fan-out once
  // every card has exited, otherwise the next batch mounts stuck expanded. Focus
  // that entered through the hotkey is handed back to where it came from.
  useEffect(() => {
    if (entries.length > 0) return;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setIsHovered(false);
    const target = restoreFocusRef.current;
    if (target?.isConnected) {
      restoreFocusRef.current = null;
      target.focus();
    }
  }, [entries.length]);

  const isExpanded = expand || isHovered;

  // Stack shift (FLIP-lite): when cards enter/leave or expand/collapse, glide
  // smoothly using getBoundingClientRect().top (so stacked->expanded transitions
  // track visual top positions as CSS layout changes).
  const stackElementsRef = useRef(new Map<string, HTMLDivElement>());
  const stackOffsetsRef = useRef(new Map<string, number>());
  const playFlip = useFlipTransition();
  useIsomorphicLayoutEffect(() => {
    const moved: Array<{ element: HTMLDivElement; from: number; to: number }> = [];
    for (const entry of entries) {
      const el = stackElementsRef.current.get(entry.key);
      if (!el || !entry.open) continue;
      const to = el.getBoundingClientRect().top;
      const from = stackOffsetsRef.current.get(entry.key);
      stackOffsetsRef.current.set(entry.key, to);
      if (from !== undefined && from !== to) {
        moved.push({ element: el, from, to });
      }
    }
    playFlip(moved);
    const liveKeys = new Set(entries.map((entry) => entry.key));
    for (const key of stackOffsetsRef.current.keys()) {
      if (!liveKeys.has(key)) stackOffsetsRef.current.delete(key);
    }
  }, [entries, isExpanded, playFlip]);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const handleDismiss = useCallback((id: string) => {
    const section = sectionRef.current;
    const activeEl = typeof document !== "undefined" ? document.activeElement : null;
    const dismissingFocused =
      activeEl instanceof Node &&
      section?.contains(activeEl) &&
      entriesRef.current.some(
        (entry) => entry.item.id === id && entry.ref.current?.contains(activeEl),
      );
    toast.dismiss(id);
    if (dismissingFocused && section) {
      queueMicrotask(() => {
        const nextCard = section.querySelector<HTMLElement>('.shin-toast[data-state="open"]');
        if (nextCard) {
          const nextButton = nextCard.querySelector<HTMLElement>("button:not(:disabled), a[href]");
          (nextButton ?? section).focus();
        } else {
          section.focus();
        }
      });
    }
  }, []);

  // Persistent live-region nodes stay mounted while this Toaster owns the store
  // (outside React's return tree so empty <Toaster /> renders nothing and first
  // toast text is injected asynchronously after the live region exists in DOM).
  const livePoliteRef = useRef<HTMLSpanElement | null>(null);
  const liveAssertiveRef = useRef<HTMLSpanElement | null>(null);
  const announcedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (activeToaster !== toasterId || typeof document === "undefined") return;
    const host = topModalDialog ?? document.body;
    const createRegion = (mode: "polite" | "assertive") => {
      const el = document.createElement("span");
      el.className = "shin-sr-text";
      el.setAttribute("aria-live", mode);
      el.setAttribute("aria-atomic", "true");
      el.setAttribute("data-shin-toast-live", mode);
      host.appendChild(el);
      return el;
    };
    const polite = createRegion("polite");
    const assertive = createRegion("assertive");
    livePoliteRef.current = polite;
    liveAssertiveRef.current = assertive;
    return () => {
      polite.remove();
      assertive.remove();
      livePoliteRef.current = null;
      liveAssertiveRef.current = null;
    };
  }, [activeToaster, toasterId, topModalDialog]);

  useEffect(() => {
    if (activeToaster !== toasterId) return;
    const liveKeys = new Set(toasts.map((item) => `${item.id}:${item.revision}`));
    for (const key of announcedIdsRef.current) {
      if (!liveKeys.has(key)) announcedIdsRef.current.delete(key);
    }
    const newest = toasts.find(
      (item) => !announcedIdsRef.current.has(`${item.id}:${item.revision}`),
    );
    const announceKey = newest ? `${newest.id}:${newest.revision}` : null;
    if (!newest || !announceKey) return;
    announcedIdsRef.current.add(announceKey);
    const text = [newest.title, newest.description]
      .filter((part): part is string => typeof part === "string" && part.length > 0)
      .join(". ");
    if (!text) return;
    const target =
      newest.variant === "danger" || newest.variant === "warning"
        ? liveAssertiveRef.current
        : livePoliteRef.current;
    if (!target) return;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;
    const frame = requestAnimationFrame(() => {
      target.textContent = text;
      clearTimer = setTimeout(() => {
        if (target.textContent === text) target.textContent = "";
      }, 250);
    });
    return () => {
      cancelAnimationFrame(frame);
      if (clearTimer !== null) clearTimeout(clearTimer);
    };
  }, [activeToaster, toasterId, toasts]);

  if (activeToaster !== toasterId || !entries.length) return null;
  const resolvedPosition = (
    isCompact ? `${position.split("-")[0]}-center` : position
  ) as ToastPosition;
  // Edge decks are dismissed by flinging away from the edge; centered decks
  // have no horizontal edge, so the gesture follows the vertical stack.
  const isRtl = isRtlElement(
    sectionRef.current ?? (typeof document !== "undefined" ? document.documentElement : null),
  );
  const swipeAxis: "x" | "y" = resolvedPosition.endsWith("-center") ? "y" : "x";
  const swipeDirection: "positive" | "negative" | "any" = resolvedPosition.endsWith("-right")
    ? isRtl
      ? "negative"
      : "positive"
    : resolvedPosition.endsWith("-left")
      ? isRtl
        ? "positive"
        : "negative"
      : resolvedPosition.startsWith("top-")
        ? "negative"
        : "positive";

  const notificationRegion = (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label={ariaLabel ?? (props["aria-labelledby"] ? undefined : "Notifications")}
      className={cn("shin-toaster", className)}
      data-position={resolvedPosition}
      data-expanded={isExpanded ? "true" : "false"}
      style={
        {
          "--shin-toaster-offset": toCssLength(offset),
          "--shin-toaster-gap": toCssLength(gap),
          ...style,
        } as CSSProperties
      }
      {...props}
      onPointerEnter={(event) => {
        isTouchSectionRef.current = event.pointerType === "touch";
        if (event.pointerType === "mouse") handleMouseEnter();
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") handleMouseLeave();
        onPointerLeave?.(event);
      }}
      onMouseEnter={(event) => {
        if (!isTouchSectionRef.current) handleMouseEnter();
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        if (!isTouchSectionRef.current) handleMouseLeave();
        isTouchSectionRef.current = false;
        onMouseLeave?.(event);
      }}
      onFocus={(event) => {
        handleMouseEnter();
        onFocus?.(event);
      }}
      onBlur={(event) => {
        // Focus moved outside the deck: the user moved on, so don't steal it
        // back when the toasts finish dismissing.
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          restoreFocusRef.current = null;
        }
        handleMouseLeave();
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        // Escape on the region itself dismisses the front card, so cards
        // without a close button are still keyboard-dismissible.
        if (event.key === KEYS.Escape && toasts.length > 0) {
          const front = toasts[0];
          if (front && front.dismissible !== false) {
            event.preventDefault();
            handleDismiss(front.id);
          }
        }
        onKeyDown?.(event);
      }}
    >
      {entries.map((entry, index) => (
        <div
          key={entry.key}
          className="shin-toast-stack"
          inert={(!isExpanded && index >= 3) || undefined}
          style={{ "--shin-toast-index": index } as CSSProperties}
          ref={(node) => {
            if (node) {
              stackElementsRef.current.set(entry.key, node);
            } else {
              stackElementsRef.current.delete(entry.key);
            }
          }}
        >
          <ToastCard
            item={entry.item}
            open={entry.open}
            pageVisible={pageVisible}
            stackPaused={isHovered}
            progress={progress}
            swipeToDismiss={swipeToDismiss}
            swipeAxis={swipeAxis}
            swipeDirection={swipeDirection}
            entryRef={entry.ref}
            richColors={richColors}
            closeButton={closeButton}
            closeLabel={closeLabel}
            onDismiss={handleDismiss}
            onAutoDismiss={autoCloseToast}
          />
        </div>
      ))}
    </section>
  );

  // When a native modal <dialog> is open, portal inside it so toasts stay in
  // the browser top layer and remain interactive instead of becoming inert.
  return (
    <Portal container={topModalDialog} disabled={!portal && !topModalDialog}>
      {notificationRegion}
    </Portal>
  );
}
