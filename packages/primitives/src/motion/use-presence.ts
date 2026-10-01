import { type RefObject, useEffect, useRef, useState } from "react";

// Covers the slowest token (`--shin-duration-draw: 800ms`) plus buffer so the
// fallback timer can never unmount a node mid-exit.
const MAX_EXIT_WAIT_MS = 1000;
const EXIT_BUFFER_MS = 20;

function parseTimeList(value: string): number[] {
  return value.split(",").map((part) => {
    const trimmed = part.trim();
    if (trimmed.endsWith("ms")) return Number.parseFloat(trimmed);
    if (trimmed.endsWith("s")) return Number.parseFloat(trimmed) * 1000;
    return 0;
  });
}

function maxPairedTime(durations: readonly number[], delays: readonly number[]): number {
  let max = 0;
  for (let i = 0; i < durations.length; i++) {
    const duration = durations[i] ?? 0;
    const delay = delays.length > 0 ? (delays[i % delays.length] ?? 0) : 0;
    const total = duration + delay;
    if (Number.isFinite(total) && total > max) max = total;
  }
  return max;
}

function getExitWaitMs(node: HTMLElement): number {
  const style = getComputedStyle(node);
  const maxTransition = maxPairedTime(
    parseTimeList(style.transitionDuration),
    parseTimeList(style.transitionDelay),
  );
  const maxAnimation = maxPairedTime(
    parseTimeList(style.animationDuration),
    parseTimeList(style.animationDelay),
  );
  return Math.min(Math.max(0, maxTransition, maxAnimation) + EXIT_BUFFER_MS, MAX_EXIT_WAIT_MS);
}

/**
 * Attaches exit listeners and a duration-derived fallback timer on `node`,
 * invoking `onDone` once animations/transitions settle. Returns a cleanup
 * function that cancels the timer and removes all listeners immediately.
 *
 * Internal to the motion domain — the exit plumbing of `usePresence` and
 * `useAnimatedList`. Not part of the public API surface.
 */
export function watchExit(node: HTMLElement, onDone: () => void): () => void {
  let settled = false;

  const cleanup = () => {
    settled = true;
    node.removeEventListener("animationend", onEnd);
    node.removeEventListener("animationcancel", onEnd);
    node.removeEventListener("transitionend", onEnd);
    node.removeEventListener("transitioncancel", onEnd);
    clearTimeout(timer);
  };

  const finish = () => {
    if (settled) return;
    cleanup();
    onDone();
  };

  const onEnd = (event: Event) => {
    if (event.target !== node) return;
    const running =
      typeof node.getAnimations === "function"
        ? node.getAnimations().filter((animation) => animation.playState === "running")
        : [];
    if (running.length === 0) finish();
  };

  node.addEventListener("animationend", onEnd);
  node.addEventListener("animationcancel", onEnd);
  node.addEventListener("transitionend", onEnd);
  node.addEventListener("transitioncancel", onEnd);
  const timer: ReturnType<typeof setTimeout> = setTimeout(finish, getExitWaitMs(node));

  return cleanup;
}

/** Promise convenience wrapper over {@link watchExit}. */
export function waitForExit(node: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    watchExit(node, resolve);
  });
}

export interface UsePresenceOptions {
  /** Called once the exit animation/transition has settled and the node can unmount. */
  onExitComplete?: (() => void) | undefined;
}

export interface UsePresenceResult<TElement extends HTMLElement = HTMLElement> {
  /** Keep rendering the node while `true` — covers the whole exit window. */
  present: boolean;
  /** Attach to the animated element so its exit animations can be awaited. */
  ref: RefObject<TElement | null>;
}

type PresenceState = "mounted" | "exiting" | "unmounted";

/**
 * Keeps a mounted element alive while its exit animation plays.
 *
 * While `open` is true the node stays present. When `open` flips to false the
 * node must render with `data-state="closed"` (so CSS can play its exit), and
 * only after the element's animations/transitions settle does `present` become
 * false — at which point the caller unmounts (`if (!present) return null`).
 *
 * `present` flips in the same render as `open` (render-phase state sync):
 * floating content must already be mounted when `useFloating`'s effect runs,
 * otherwise positioning is computed against a missing node.
 *
 * Re-opening during an exit cancels the pending unmount immediately.
 */
export function usePresence<TElement extends HTMLElement = HTMLElement>(
  open: boolean,
  options: UsePresenceOptions = {},
): UsePresenceResult<TElement> {
  const [state, setState] = useState<PresenceState>(() => (open ? "mounted" : "unmounted"));
  const ref = useRef<TElement | null>(null);
  const onExitCompleteRef = useRef(options.onExitComplete);

  useEffect(() => {
    onExitCompleteRef.current = options.onExitComplete;
  });

  // Render-phase state sync (same pattern as React's "adjusting state when a
  // prop changes"): guarantees no render ever observes `open === true` with a
  // non-present node.
  if (open && state !== "mounted") {
    setState("mounted");
  } else if (!open && state === "mounted") {
    setState("exiting");
  }

  useEffect(() => {
    if (state !== "exiting") return;
    const node = ref.current;
    if (!node) {
      setState("unmounted");
      onExitCompleteRef.current?.();
      return;
    }
    return watchExit(node, () => {
      setState("unmounted");
      onExitCompleteRef.current?.();
    });
  }, [state]);

  return { present: state !== "unmounted", ref };
}
