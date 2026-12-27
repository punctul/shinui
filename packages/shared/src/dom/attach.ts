import type { RefObject } from "react";

/** Frames to poll a late-mounting ref before relying on MutationObserver (~2s at 60fps). */
const MAX_ATTACH_RETRY_FRAMES = 120;

/**
 * Resolves a window / document / element / ref input into an EventTarget.
 * Returns null when a ref has not mounted yet, so callers can retry.
 */
export function resolveEventTarget(element: unknown): EventTarget | null {
  if (element === undefined || element === null) {
    return typeof window === "undefined" ? null : window;
  }
  if (typeof element === "object") {
    if ("current" in element) {
      return (element as RefObject<EventTarget | null>).current;
    }
    if ("addEventListener" in element) {
      return element as EventTarget;
    }
  }
  return null;
}

/**
 * Attaches an event listener to a target that may mount after the effect runs
 * (e.g. a ref to a conditionally rendered node). Retries on animation frames
 * until the target resolves. Returns a cleanup function that always detaches.
 */
function isRefObject(value: unknown): value is RefObject<EventTarget | null> {
  return typeof value === "object" && value !== null && "current" in value;
}

const mutationWatchers = new Set<() => void>();
let sharedObserver: MutationObserver | null = null;

/**
 * Subscribes to document subtree mutations through one shared observer.
 * Returns a cleanup function, or null when MutationObserver/document is unavailable.
 */
function observeDocumentMutations(check: () => void): (() => void) | null {
  if (
    typeof MutationObserver !== "function" ||
    typeof document === "undefined" ||
    !document.documentElement
  ) {
    return null;
  }
  mutationWatchers.add(check);
  if (sharedObserver === null) {
    sharedObserver = new MutationObserver(() => {
      for (const watcher of mutationWatchers) watcher();
    });
    sharedObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  return () => {
    mutationWatchers.delete(check);
    if (mutationWatchers.size === 0) {
      sharedObserver?.disconnect();
      sharedObserver = null;
    }
  };
}

/**
 * Retries `tryReady` on animation frames and DOM mutations until it succeeds
 * or cleanup runs. MutationObserver keeps watching after the frame budget so
 * lazy-mounted targets are not silently missed.
 */
function watchForTarget(
  tryReady: () => boolean,
  continuous = false,
  alreadyReady = false,
): () => void {
  let rafId: number | null = null;

  const stopRaf = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const stopObserving = observeDocumentMutations(() => {
    if (tryReady() && !continuous) stop();
  });
  const observing = stopObserving !== null;

  const stop = () => {
    stopRaf();
    stopObserving?.();
  };

  if (!(alreadyReady && observing) && typeof requestAnimationFrame === "function") {
    let frames = 0;
    const retry = () => {
      rafId = null;
      if (tryReady()) {
        if (!continuous) {
          stop();
          return;
        }
        if (observing) {
          // The shared observer detects later ref target swaps; stop polling.
          return;
        }
      }
      frames += 1;
      if (frames < MAX_ATTACH_RETRY_FRAMES) {
        rafId = requestAnimationFrame(retry);
      }
    };
    rafId = requestAnimationFrame(retry);
  }

  return stop;
}

export function attachListenerWhenReady(
  element: unknown,
  eventName: string,
  listener: EventListener,
  options?: boolean | AddEventListenerOptions,
): () => void {
  if (!isRefObject(element)) {
    const target = resolveEventTarget(element);
    const attached = target && typeof target.addEventListener === "function" ? target : null;
    attached?.addEventListener(eventName, listener, options);
    return () => {
      attached?.removeEventListener(eventName, listener, options);
    };
  }

  let attached: EventTarget | null = null;

  const tryAttach = (): boolean => {
    const target = resolveEventTarget(element);
    const next = target && typeof target.addEventListener === "function" ? target : null;
    if (next !== attached) {
      attached?.removeEventListener(eventName, listener, options);
      attached = next;
      attached?.addEventListener(eventName, listener, options);
    }
    return attached !== null;
  };

  // Keep watching while active so a replaced ref target swaps the listener.
  const initiallyReady = tryAttach();
  const stopWaiting = watchForTarget(tryAttach, true, initiallyReady);

  return () => {
    stopWaiting();
    attached?.removeEventListener(eventName, listener, options);
    attached = null;
  };
}

/**
 * Observes a target that may mount after the effect runs. Retries on animation
 * frames until the target resolves. Returns a cleanup function.
 */
export function observeWhenReady<T>(
  element: unknown,
  createObserver: (target: EventTarget) => T,
  onReady: (observer: T, target: EventTarget) => void,
  onCleanup: (observer: T) => void,
): () => void {
  let observer: T | null = null;
  let stopWaiting: (() => void) | null = null;

  const tryObserve = (): boolean => {
    const target = resolveEventTarget(element);
    if (!target) return false;
    const created = createObserver(target);
    observer = created;
    onReady(created, target);
    return true;
  };

  if (!tryObserve()) {
    stopWaiting = watchForTarget(tryObserve);
  }

  return () => {
    stopWaiting?.();
    if (observer !== null) {
      onCleanup(observer);
    }
  };
}
