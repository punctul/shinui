import { useCallback, useRef, useSyncExternalStore } from "react";

/** Options for {@link useLocalStorage}. */
export interface UseLocalStorageOptions<T> {
  serializer?: (value: T) => string;
  deserializer?: (value: string) => T;
}

const SHIN_STORAGE_EVENT = "shinui-local-storage";
const memoryFallback = new Map<string, string | null>();

function getLocalStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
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
    persisted: boolean;
  }>({
    key,
    raw: null,
    deserializer,
    parsed: initialValue,
    persisted: true,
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
            cacheRef.current.persisted = true;
            if (event.key === null) memoryFallback.clear();
            else memoryFallback.delete(key);
            callback();
          }
        } else if ("detail" in event) {
          if (event.detail?.key === key) {
            const detailPersisted = (event.detail as { persisted?: boolean } | null)?.persisted;
            if (detailPersisted !== false) {
              cacheRef.current.persisted = true;
            }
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
      const storage = getLocalStorage();
      let item: string | null;
      if (!storage) {
        // Storage unavailable (e.g. blocked access): keep in-memory writes
        // shared and observable across sibling hooks on the same key.
        if (!memoryFallback.has(key)) return getFallback();
        item = memoryFallback.get(key) ?? null;
      } else if (cacheRef.current.key === key && cacheRef.current.persisted === false) {
        if (!memoryFallback.has(key)) return cacheRef.current.parsed;
        item = memoryFallback.get(key) ?? null;
      } else {
        item = storage.getItem(key);
      }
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
      cacheRef.current = { key, raw: item, deserializer, parsed, persisted: true };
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

      let serialized: string | undefined;
      let nextParsed: T;
      try {
        const nextValue =
          typeof valueOrUpdater === "function"
            ? (valueOrUpdater as (prev: T) => T)(getSnapshot())
            : valueOrUpdater;
        serialized = serializer(nextValue);
        nextParsed = serialized === undefined ? fallbackRef.current : deserializer(serialized);
      } catch (err) {
        console.warn(`[ShinUI useLocalStorage] Failed to set key "${key}":`, err);
        return;
      }

      const storage = getLocalStorage();
      let persisted = true;
      try {
        if (!storage) {
          persisted = false;
        } else if (serialized === undefined) {
          storage.removeItem(key);
        } else {
          storage.setItem(key, serialized);
        }
      } catch (err) {
        persisted = false;
        console.warn(`[ShinUI useLocalStorage] Failed to persist key "${key}":`, err);
      }

      if (persisted) {
        memoryFallback.delete(key);
      } else {
        memoryFallback.set(key, serialized === undefined ? null : serialized);
      }
      cacheRef.current = {
        key,
        raw: serialized === undefined ? null : serialized,
        deserializer,
        parsed: nextParsed,
        persisted,
      };
      window.dispatchEvent(new CustomEvent(SHIN_STORAGE_EVENT, { detail: { key, persisted } }));
    },
    [key, getSnapshot, serializer, deserializer],
  );

  const removeValue = useCallback(() => {
    if (typeof window === "undefined") return;

    let persisted = true;
    try {
      const storage = getLocalStorage();
      if (!storage) persisted = false;
      else storage.removeItem(key);
    } catch (err) {
      persisted = false;
      console.warn(`[ShinUI useLocalStorage] Failed to remove key "${key}":`, err);
    }
    if (persisted) {
      memoryFallback.delete(key);
    } else {
      memoryFallback.set(key, null);
    }
    cacheRef.current = {
      key,
      raw: null,
      deserializer,
      parsed: fallbackRef.current,
      persisted,
    };
    window.dispatchEvent(new CustomEvent(SHIN_STORAGE_EVENT, { detail: { key, persisted } }));
  }, [key, deserializer]);

  return [value, setValue, removeValue];
}
