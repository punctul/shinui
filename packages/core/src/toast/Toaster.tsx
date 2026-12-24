"use client";

import { useHotkey } from "@punctul/primitives/a11y";
import {
  prefersReducedMotion,
  useAnimatedList,
  useFlipTransition,
} from "@punctul/primitives/motion";
import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { KEYS } from "@punctul/shared/constants";
import { cn } from "@punctul/shared/style";
import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "../button";
import { Portal } from "../utils/Portal";
import { autoCloseToast, toast, toastStore } from "./toast-store";
import type { ToasterProps, ToastItem, ToastPosition } from "./types";

/** Pointer travel (px) past which a swipe flings the card out. */
const SWIPE_DISMISS_THRESHOLD_PX = 100;
/** Time the flung card spends fading out before it leaves the store. */
const SWIPE_EXIT_MS = 150;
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
 * Variant glyph path data (24×24 grid). Both the circle frame and the inner
 * mark live in a single multi-subpath `d`, so the four variants share one
 * `<svg>` wrapper instead of repeating it.
 */
const TOAST_ICON_PATHS: Record<string, string> = {
  success: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 12l2 2 4-4",
  danger: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 8v4M12 16h.01",
  warning:
    "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3ZM12 9v4M12 17h.01",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4M12 8h.01",
};

/** Maps toast status presets to the Intent Channel token that drives their accents. */
const TOAST_VARIANT_COLORS: Record<string, string> = {
  success: "success",
  danger: "danger",
  warning: "warning",
  info: "accent",
};

function ToastGlyph({ variant }: { variant: string }) {
  const d = TOAST_ICON_PATHS[variant];
  if (!d) return null;
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/**
 * Individual Toast Component.
 */
function ToastCardBase({
  item,
  richColors,
  closeButton,
  open,
  pageVisible,
  stackPaused = false,
  progress = false,
  swipeToDismiss = false,
  swipeAxis = "x",
  closeLabel,
  entryRef,
  onDismiss,
  onAutoDismiss,
}: {
  item: ToastItem;
  richColors?: boolean;
  closeButton?: boolean;
  open: boolean;
  pageVisible: boolean;
  stackPaused?: boolean;
  progress?: boolean;
  swipeToDismiss?: boolean;
  /** Gesture axis: edge decks swipe horizontally, center decks vertically. */
  swipeAxis?: "x" | "y";
  closeLabel?: string | undefined;
  entryRef: RefObject<HTMLDivElement | null>;
  onDismiss: (id: string) => void;
  onAutoDismiss: (id: string) => void;
}) {
  const swipeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swipeFrameRef = useRef<number | null>(null);
  const swipePendingRef = useRef<number | null>(null);
  const swipeRef = useRef<{ start: number; delta: number } | null>(null);
  /** Milliseconds left on the countdown, preserved across pauses and resumes. */
  const remainingRef = useRef<number | null>(null);
  const activeRunRef = useRef<string | null>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);

  const dismissible = item.dismissible ?? true;
  const swipeEnabled = swipeToDismiss && dismissible;
  // Hovering anywhere on the deck freezes every card, not just the one under the
  // pointer, so the user can read the whole stack before it auto-closes.
  const paused = isCardHovered || stackPaused || !pageVisible;
  const duration = item.duration;
  const isTimed = typeof duration === "number" && Number.isFinite(duration) && duration > 0;
  const showProgress = progress && isTimed;
  const baseCloseLabel = closeLabel || "Close notification";

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!swipeEnabled) return;
    const target = event.target;
    if (target instanceof Element && target.closest("button, a, input, select, textarea")) {
      return;
    }
    swipeRef.current = {
      start: swipeAxis === "x" ? event.clientX : event.clientY,
      delta: 0,
    };
    event.currentTarget.style.userSelect = "none";
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    if (!swipe) return;
    swipe.delta = (swipeAxis === "x" ? event.clientX : event.clientY) - swipe.start;
    swipePendingRef.current = swipe.delta;
    if (swipeFrameRef.current !== null) return;
    swipeFrameRef.current = requestAnimationFrame(() => {
      swipeFrameRef.current = null;
      const delta = swipePendingRef.current;
      swipePendingRef.current = null;
      const el = entryRef.current;
      if (delta === null || !el) return;
      el.style.transition = "none";
      el.style.transform = swipeAxis === "x" ? `translateX(${delta}px)` : `translateY(${delta}px)`;
      el.style.opacity = String(
        Math.max(0.2, 1 - Math.abs(delta) / (SWIPE_DISMISS_THRESHOLD_PX * 1.8)),
      );
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    swipeRef.current = null;
    swipePendingRef.current = null;
    if (swipeFrameRef.current !== null) {
      cancelAnimationFrame(swipeFrameRef.current);
      swipeFrameRef.current = null;
    }
    const el = event.currentTarget;
    el.style.userSelect = "";
    if (!swipe) return;
    el.style.transition = "";
    if (Math.abs(swipe.delta) > SWIPE_DISMISS_THRESHOLD_PX) {
      // Keep the flung offset and mark `data-swiped` so the exit transition
      // does not double-wait after the card has already slid off-screen.
      el.setAttribute("data-swiped", "true");
      el.style.transform =
        swipeAxis === "x" ? `translateX(${swipe.delta * 2}px)` : `translateY(${swipe.delta * 2}px)`;
      el.style.opacity = "0";
      swipeTimerRef.current = setTimeout(
        () => {
          swipeTimerRef.current = null;
          onDismiss(item.id);
        },
        prefersReducedMotion() ? 0 : SWIPE_EXIT_MS,
      );
    } else {
      el.style.transform = "";
      el.style.opacity = "";
    }
  };

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    swipeRef.current = null;
    swipePendingRef.current = null;
    if (swipeFrameRef.current !== null) {
      cancelAnimationFrame(swipeFrameRef.current);
      swipeFrameRef.current = null;
    }
    const el = event.currentTarget;
    el.style.transition = "";
    el.style.transform = "";
    el.style.opacity = "";
    el.style.userSelect = "";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== KEYS.Escape || !dismissible) return;
    event.stopPropagation();
    onDismiss(item.id);
  };

  useEffect(() => {
    return () => {
      if (swipeTimerRef.current) clearTimeout(swipeTimerRef.current);
      if (swipeFrameRef.current !== null) cancelAnimationFrame(swipeFrameRef.current);
      swipeFrameRef.current = null;
      swipePendingRef.current = null;
    };
  }, []);

  // A key can be re-added while its exit animation is still running; clear the
  // inline swipe styles so the revived card renders from a clean slate.
  useEffect(() => {
    if (!open) return;
    const el = entryRef.current;
    if (!el) return;
    el.removeAttribute("data-swiped");
    el.style.transform = "";
    el.style.opacity = "";
    el.style.transition = "";
    el.style.userSelect = "";
  }, [open, entryRef]);

  // Auto-dismiss countdown. `createdAt` (bumped by `toast.update`) restarts it.
  const runKey = `${open ? "open" : "closed"}:${item.id}:${item.createdAt}`;
  useEffect(() => {
    if (!open || !isTimed) return;

    if (activeRunRef.current !== runKey) {
      activeRunRef.current = runKey;
      remainingRef.current = duration;
    }
    if (paused) return;

    const startedAt = Date.now();
    const budget = remainingRef.current ?? duration ?? 0;
    const timer = setTimeout(() => {
      onAutoDismiss(item.id);
    }, budget);

    return () => {
      clearTimeout(timer);
      remainingRef.current = Math.max(0, budget - (Date.now() - startedAt));
    };
  }, [open, item.id, duration, isTimed, paused, onAutoDismiss, runKey]);

  const variant = item.variant ?? "default";
  const autoIcon = item.loading ? (
    <span className="shin-toast-spinner" />
  ) : variant in TOAST_ICON_PATHS ? (
    <ToastGlyph variant={variant} />
  ) : null;
  const resolvedIcon = item.icon !== false ? (item.icon ?? autoIcon) : null;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: toast card hosts pointer/hover/keyboard handlers for swipe + Escape dismissal
    <div
      ref={entryRef}
      role={variant === "danger" || variant === "warning" ? "alert" : "status"}
      aria-atomic="true"
      aria-busy={item.loading ? true : undefined}
      className="shin-toast"
      data-variant={variant}
      data-color={variant === "default" ? undefined : TOAST_VARIANT_COLORS[variant]}
      data-rich={richColors ? "true" : undefined}
      data-state={open ? "open" : "closed"}
      data-paused={paused ? "true" : undefined}
      style={
        {
          touchAction: swipeEnabled ? (swipeAxis === "x" ? "pan-y" : "pan-x") : undefined,
          ...(showProgress && duration ? { "--shin-toast-duration": `${duration}ms` } : null),
        } as CSSProperties
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsCardHovered(true)}
      onMouseLeave={() => setIsCardHovered(false)}
    >
      {resolvedIcon && (
        <span className="shin-toast-icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}

      <div className="shin-toast-content">
        <div className="shin-toast-title">{item.title}</div>
        {item.description && <div className="shin-toast-description">{item.description}</div>}
      </div>

      {item.action && (
        <Button
          className="shin-toast-action-button"
          variant="solid"
          density="ultra"
          onClick={() => {
            // Dismiss even when the handler throws, so a broken action cannot
            // pin the card (and its countdown) on screen.
            try {
              item.action?.onClick();
            } finally {
              onDismiss(item.id);
            }
          }}
        >
          {item.action.label}
        </Button>
      )}

      {closeButton && dismissible && (
        <Button
          variant="ghost"
          density="ultra"
          iconOnly
          aria-label={
            typeof item.title === "string" ? `${baseCloseLabel}: ${item.title}` : baseCloseLabel
          }
          onClick={() => onDismiss(item.id)}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </Button>
      )}

      {showProgress && <span key={runKey} className="shin-toast-progress" aria-hidden="true" />}
    </div>
  );
}

/**
 * Memoized so adding or dismissing one card does not re-render its siblings.
 * Every prop is either primitive or a stable reference (`item` identity is
 * preserved by the store unless that specific toast is patched).
 */
const ToastCard = memo(ToastCardBase);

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
  ...props
}: ToasterProps) {
  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    () => emptyToasts,
  );

  const pageVisible = useSyncExternalStore(subscribePageVisibility, getPageVisible, () => true);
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
    { enabled: hotkey !== false },
  );

  // Keep dismissed cards mounted while their exit transition plays.
  const entries = useAnimatedList<ToastItem, HTMLDivElement>(toasts, (item) => item.id);

  // Stacked (overlapping) cards fan out while the pointer/focus is inside.
  const [isHovered, setIsHovered] = useState(false);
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

  if (activeToaster !== toasterId || !entries.length) return null;
  const resolvedPosition = (
    isCompact ? `${position.split("-")[0]}-center` : position
  ) as ToastPosition;
  // Edge decks are dismissed by flinging away from the edge; centered decks
  // have no horizontal edge, so the gesture follows the vertical stack.
  const swipeAxis: "x" | "y" = resolvedPosition.endsWith("-center") ? "y" : "x";

  const notificationRegion = (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="Notifications"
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
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      onKeyDown={(event) => {
        // Escape on the region itself dismisses the front card, so cards
        // without a close button are still keyboard-dismissible.
        if (event.key !== KEYS.Escape || toasts.length === 0) return;
        const front = toasts[0];
        if (front && front.dismissible !== false) {
          event.preventDefault();
          toastStore.dismiss(front.id);
        }
      }}
      {...props}
    >
      {entries.map((entry, index) => (
        <div
          key={entry.key}
          className="shin-toast-stack"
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
            entryRef={entry.ref}
            richColors={richColors}
            closeButton={closeButton}
            closeLabel={closeLabel}
            onDismiss={toast.dismiss}
            onAutoDismiss={autoCloseToast}
          />
        </div>
      ))}
    </section>
  );

  return <Portal disabled={!portal}>{notificationRegion}</Portal>;
}
