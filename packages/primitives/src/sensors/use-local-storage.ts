import { useCallback, useRef, useSyncExternalStore } from "react";

/** Options for {@link useLocalStorage}. */
export interface UseLocalStorageOptions<T> {
  serializer?: (value: T) => string;
  deserializer?: (value: string) => T;
}

const SHIN_STORAGE_EVENT = "shinui-local-storage";

function getLocalStorage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

/**
 * Type-safe persistent state hook with Zero Hydration Mismatch guarantee.
 * Uses useSyncExternalStore with cross-tab and same-tab synchronization.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {},
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const { serializer = JSON.stringify, deserializer = JSON.parse } = options;

  // `initialValue` is treated as initial-only (never reactive). Capturing it
  // in a ref keeps the fallback reference stable across renders; otherwise an
  // inline object literal would make `getSnapshot` return a new reference on
  // every call and `useSyncExternalStore` would re-render forever.
  const fallbackRef = useRef<T>(initialValue);
  const getFallback = useCallback((): T => fallbackRef.current, []);

  const cacheRef = useRef<{
    key: string;
    raw: string | null;
    deserializer: (value: string) => T;
    parsed: T;
  }>({
    key,
    raw: null,
    deserializer,
    parsed: initialValue,
  });

  const subscribe = useCallback(
    (callback: () => void) => {
      if (typeof window === "undefined") {
        return () => {};
      }

      const handleStorage = (event: StorageEvent | CustomEvent) => {
        if ("key" in event) {
          if (event.storageArea && event.storageArea !== getLocalStorage()) return;
          // `storage.clear()` emits a StorageEvent with `key === null`.
          if (event.key === key || event.key === null) {
            callback();
          }
        } else if ("detail" in event) {
          if (event.detail?.key === key) {
            callback();
          }
        }
      };

      window.addEventListener("storage", handleStorage as EventListener);
      window.addEventListener(SHIN_STORAGE_EVENT, handleStorage as EventListener);

      return () => {
        window.removeEventListener("storage", handleStorage as EventListener);
        window.removeEventListener(SHIN_STORAGE_EVENT, handleStorage as EventListener);
      };
    },
    [key],
  );

  const getSnapshot = useCallback((): T => {
    if (typeof window === "undefined") {
      return getFallback();
    }

    try {
      const item = getLocalStorage()?.getItem(key) ?? null;
      if (item === null) {
        return getFallback();
      }
      if (
        cacheRef.current.key === key &&
        cacheRef.current.raw === item &&
        cacheRef.current.deserializer === deserializer
      ) {
        return cacheRef.current.parsed;
      }
      const parsed = deserializer(item);
      cacheRef.current = { key, raw: item, deserializer, parsed };
      return parsed;
    } catch {
      return getFallback();
    }
  }, [key, deserializer, getFallback]);

  const getServerSnapshot = useCallback((): T => getFallback(), [getFallback]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (valueOrUpdater: T | ((prev: T) => T)) => {
      if (typeof window === "undefined") return;

      try {
        const nextValue =
          typeof valueOrUpdater === "function"
            ? (valueOrUpdater as (prev: T) => T)(getSnapshot())
            : valueOrUpdater;

        const storage = getLocalStorage();
        const serialized = serializer(nextValue);
        if (serialized === undefined) {
          storage?.removeItem(key);
          cacheRef.current = { key, raw: null, deserializer, parsed: fallbackRef.current };
        } else {
          storage?.setItem(key, serialized);
          cacheRef.current = { key, raw: serialized, deserializer, parsed: nextValue };
        }

        window.dispatchEvent(new CustomEvent(SHIN_STORAGE_EVENT, { detail: { key } }));
      } catch (err) {
        console.warn(`[ShinUI useLocalStorage] Failed to set key "${key}":`, err);
      }
    },
    [key, getSnapshot, serializer, deserializer],
  );

  const removeValue = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      getLocalStorage()?.removeItem(key);
      cacheRef.current = { key, raw: null, deserializer, parsed: fallbackRef.current };
      window.dispatchEvent(new CustomEvent(SHIN_STORAGE_EVENT, { detail: { key } }));
    } catch (err) {
      console.warn(`[ShinUI useLocalStorage] Failed to remove key "${key}":`, err);
    }
  }, [key, deserializer]);

  return [value, setValue, removeValue];
}
