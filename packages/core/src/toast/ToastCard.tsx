"use client";

import { KEYS } from "@punctul/shared/constants";
import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button";
import { useSwipeDismiss } from "../internal/hooks/use-swipe-dismiss";
import type { ToastItem } from "./types";

/** Pointer travel (px) past which a swipe flings the card out. */
const SWIPE_DISMISS_THRESHOLD_PX = 100;
/** Time the flung card spends fading out before it leaves the store. */
const SWIPE_EXIT_MS = 150;

/**
 * Variant glyph path data (24x24 grid). Both the circle frame and the inner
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
  info: "info",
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
  swipeDirection = "any",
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
  /** Edge direction constraint so edge-docked decks fling toward their edge. */
  swipeDirection?: "positive" | "negative" | "any";
  closeLabel?: string | undefined;
  entryRef: RefObject<HTMLDivElement | null>;
  onDismiss: (id: string) => void;
  onAutoDismiss: (id: string) => void;
}) {
  /** Milliseconds left on the countdown, preserved across pauses and resumes. */
  const remainingRef = useRef<number | null>(null);
  const activeRunRef = useRef<string | null>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [isPressPaused, setIsPressPaused] = useState(false);
  const pressPointerIdRef = useRef<number | null>(null);
  const isTouchCardRef = useRef(false);

  const dismissible = item.dismissible ?? true;
  const swipeEnabled = swipeToDismiss && dismissible;
  // Hovering anywhere on the deck freezes every card, not just the one under the
  // pointer, so the user can read the whole stack before it auto-closes.
  const paused = isCardHovered || isPressPaused || stackPaused || !pageVisible;
  const duration = item.duration;
  const isTimed = typeof duration === "number" && Number.isFinite(duration) && duration > 0;
  const showProgress = progress && isTimed;
  const baseCloseLabel = closeLabel || "Close notification";

  const clearPressPause = useCallback(() => {
    pressPointerIdRef.current = null;
    setIsPressPaused(false);
  }, []);

  // Touch/pen presses do not hover, so hold the countdown until the pointer is
  // released. Window listeners catch releases outside the card or lost capture.
  useEffect(() => {
    if (!isPressPaused) return;
    const handleWindowEnd = (event: PointerEvent) => {
      if (pressPointerIdRef.current !== null && event.pointerId !== pressPointerIdRef.current) {
        return;
      }
      clearPressPause();
    };
    window.addEventListener("pointerup", handleWindowEnd);
    window.addEventListener("pointercancel", handleWindowEnd);
    return () => {
      window.removeEventListener("pointerup", handleWindowEnd);
      window.removeEventListener("pointercancel", handleWindowEnd);
    };
  }, [isPressPaused, clearPressPause]);

  useEffect(() => {
    if (open) return;
    clearPressPause();
  }, [open, clearPressPause]);

  const { handlers: swipeHandlers } = useSwipeDismiss({
    enabled: swipeEnabled,
    targetRef: entryRef,
    axis: swipeAxis,
    direction: swipeDirection,
    thresholdPx: SWIPE_DISMISS_THRESHOLD_PX,
    minFlingDistancePx: 28,
    exitMs: SWIPE_EXIT_MS,
    dismissedAttr: "data-swiped",
    onDragFrame: (el, delta, axis) => {
      el.style.transform = axis === "x" ? `translateX(${delta}px)` : `translateY(${delta}px)`;
      el.style.opacity = String(
        Math.max(0.2, 1 - Math.abs(delta) / (SWIPE_DISMISS_THRESHOLD_PX * 1.8)),
      );
    },
    onCommitExit: (el, delta, axis) => {
      clearPressPause();
      el.style.transform =
        axis === "x" ? `translateX(${delta * 2}px)` : `translateY(${delta * 2}px)`;
      el.style.opacity = "0";
    },
    onResetStyles: (el) => {
      el.style.transform = "";
      el.style.opacity = "";
    },
    onDismiss: () => {
      clearPressPause();
      onDismiss(item.id);
    },
  });

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== KEYS.Escape) return;
    // Always stop Escape propagation so a focused non-dismissible toast does
    // not bubble to the section and dismiss a different toast.
    event.stopPropagation();
    if (!dismissible) return;
    onDismiss(item.id);
  };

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

  // Auto-dismiss countdown. `revision` (bumped by every `toast.update`) restarts it
  // even when an update runs inside the same millisecond as creation.
  const runKey = `${open ? "open" : "closed"}:${item.id}:${item.createdAt}:${item.revision}`;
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
      onPointerDown={(event) => {
        isTouchCardRef.current = event.pointerType === "touch";
        pressPointerIdRef.current = event.pointerId ?? null;
        setIsPressPaused(true);
        swipeHandlers.onPointerDown(event);
      }}
      onPointerMove={swipeHandlers.onPointerMove}
      onPointerUp={(event) => {
        clearPressPause();
        swipeHandlers.onPointerUp(event);
      }}
      onPointerCancel={(event) => {
        clearPressPause();
        swipeHandlers.onPointerCancel(event);
      }}
      onLostPointerCapture={(event) => {
        clearPressPause();
        swipeHandlers.onLostPointerCapture(event);
      }}
      onKeyDown={handleKeyDown}
      onPointerEnter={(event) => {
        isTouchCardRef.current = event.pointerType === "touch";
        if (event.pointerType === "mouse") setIsCardHovered(true);
      }}
      onPointerLeave={(event) => {
        clearPressPause();
        if (event.pointerType === "mouse") setIsCardHovered(false);
      }}
      onMouseEnter={() => {
        if (!isTouchCardRef.current) setIsCardHovered(true);
      }}
      onMouseLeave={() => {
        if (!isTouchCardRef.current) setIsCardHovered(false);
        isTouchCardRef.current = false;
      }}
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
export const ToastCard = memo(ToastCardBase);
