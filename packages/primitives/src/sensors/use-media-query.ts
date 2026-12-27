import { useCallback, useSyncExternalStore } from "react";

interface MediaQueryEntry {
  mql: MediaQueryList;
  listeners: Set<() => void>;
  onChange: () => void;
}

const mediaQueryCache = new WeakMap<object, Map<string, MediaQueryEntry>>();
const MEDIA_QUERY_CACHE_LIMIT = 100;

function getCachedMediaQuery(query: string): MediaQueryEntry | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  const source = window.matchMedia;
  let cache = mediaQueryCache.get(source);
  if (!cache) {
    cache = new Map();
    mediaQueryCache.set(source, cache);
  }
  const existing = cache.get(query);
  if (existing) return existing;

  const mql = source.call(window, query);
  const listeners = new Set<() => void>();
  const entry: MediaQueryEntry = {
    mql,
    listeners,
    onChange: () => {
      for (const listener of listeners) listener();
    },
  };
  if (cache.size >= MEDIA_QUERY_CACHE_LIMIT) {
    // Only evict entries with zero active subscribers so live listeners stay cached.
    for (const [candidateKey, candidate] of cache) {
      if (candidate.listeners.size === 0) {
        cache.delete(candidateKey);
        if (cache.size < MEDIA_QUERY_CACHE_LIMIT) break;
      }
    }
  }
  cache.set(query, entry);
  return entry;
}

/**
 * Responsive media query hook with Zero Hydration Mismatch guarantee.
 * Uses React 19's useSyncExternalStore for flawless SSR and concurrent rendering
 * and shares one live MediaQueryList per query.
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      const entry = getCachedMediaQuery(query);
      if (!entry) return () => {};

      entry.listeners.add(callback);
      if (entry.listeners.size === 1) {
        entry.mql.addEventListener("change", entry.onChange);
      }
      return () => {
        entry.listeners.delete(callback);
        if (entry.listeners.size === 0) {
          entry.mql.removeEventListener("change", entry.onChange);
          const source = window.matchMedia;
          const cache = mediaQueryCache.get(source);
          if (cache?.get(query) === entry) cache.delete(query);
        }
      };
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return defaultValue;
    }
    return getCachedMediaQuery(query)?.mql.matches ?? defaultValue;
  }, [query, defaultValue]);

  const getServerSnapshot = useCallback(() => defaultValue, [defaultValue]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
