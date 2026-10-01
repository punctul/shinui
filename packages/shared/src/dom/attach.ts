import type { RefObject } from "react";

/** Frames to keep retrying a late-mounting target before giving up (~2s at 60fps). */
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
export function attachListenerWhenReady(
  element: unknown,
  eventName: string,
  listener: EventListener,
  options?: boolean | AddEventListenerOptions,
): () => void {
  let attached: EventTarget | null = null;
  let rafId: number | null = null;

  const tryAttach = (): boolean => {
    const target = resolveEventTarget(element);
    if (!target || typeof target.addEventListener !== "function") return false;
    target.addEventListener(eventName, listener, options);
    attached = target;
    return true;
  };

  if (!tryAttach() && typeof requestAnimationFrame === "function") {
    let frames = 0;
    const retry = () => {
      rafId = null;
      if (tryAttach()) return;
      frames += 1;
      if (frames < MAX_ATTACH_RETRY_FRAMES) {
        rafId = requestAnimationFrame(retry);
      }
    };
    rafId = requestAnimationFrame(retry);
  }

  return () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    attached?.removeEventListener(eventName, listener, options);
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
  let rafId: number | null = null;

  const tryObserve = (): boolean => {
    const target = resolveEventTarget(element);
    if (!target) return false;
    const created = createObserver(target);
    observer = created;
    onReady(created, target);
    return true;
  };

  if (!tryObserve() && typeof requestAnimationFrame === "function") {
    let frames = 0;
    const retry = () => {
      rafId = null;
      if (tryObserve()) return;
      frames += 1;
      if (frames < MAX_ATTACH_RETRY_FRAMES) {
        rafId = requestAnimationFrame(retry);
      }
    };
    rafId = requestAnimationFrame(retry);
  }

  return () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    if (observer !== null) {
      onCleanup(observer);
    }
  };
}
