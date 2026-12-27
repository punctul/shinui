import { useEffect, useRef, useState } from "react";

export interface UseIntersectionObserverOptions {
  /** The element used as the viewport for checking visibility */
  root?: Element | Document | null;
  /** Margin around the root element (e.g. "50px", "0px 0px 200px 0px") */
  rootMargin?: string;
  /** Ratio of intersection needed to trigger (number or array of numbers between 0 and 1) */
  threshold?: number | number[];
  /** Whether to disconnect observer once element becomes visible (default: false) */
  triggerOnce?: boolean;
  /** Whether observer is currently active (default: true) */
  enabled?: boolean;
}

/**
 * Native IntersectionObserver hook for viewport detection, infinite scrolling,
 * and lazy asset loading.
 */
export function useIntersectionObserver<E extends HTMLElement = HTMLElement>({
  root = null,
  rootMargin = "0px",
  threshold = 0,
  triggerOnce = false,
  enabled = true,
}: UseIntersectionObserverOptions = {}): [
  (node: E | null) => void,
  IntersectionObserverEntry | null,
] {
  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);
  const [element, setElement] = useState<E | null>(null);
  const thresholdKey = Array.isArray(threshold) ? threshold.join(",") : String(threshold);
  const thresholdRef = useRef(threshold);
  thresholdRef.current = threshold;

  useEffect(() => {
    if (!element || !enabled) {
      setEntry(null);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    void thresholdKey;
    const observer = new IntersectionObserver(
      (entries) => {
        const latestEntry = entries[entries.length - 1];
        if (!latestEntry) return;
        setEntry(latestEntry);

        if (triggerOnce && latestEntry.isIntersecting) {
          observer.disconnect();
        }
      },
      { root, rootMargin, threshold: thresholdRef.current },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [element, enabled, root, rootMargin, thresholdKey, triggerOnce]);

  return [setElement, entry];
}
