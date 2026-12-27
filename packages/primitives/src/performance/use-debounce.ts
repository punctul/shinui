import { useCallback, useEffect, useRef, useState } from "react";

export interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void;
  cancel: () => void;
  flush: () => void;
}

/**
 * Returns a debounced version of the passed value that only updates
 * after the specified delay has elapsed without new changes.
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Returns a debounced callback function with .cancel() and .flush() controls.
 */
export function useDebouncedCallback<TArgs extends unknown[], TReturn>(
  callback: (...args: TArgs) => TReturn,
  delay: number,
): DebouncedFunction<TArgs> {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const argsRef = useRef<TArgs | null>(null);

  const cancel = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    argsRef.current = null;
  }, []);

  const flush = useCallback(() => {
    if (timerRef.current !== null && argsRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      const args = argsRef.current;
      argsRef.current = null;
      callbackRef.current(...args);
    }
  }, []);

  useEffect(() => {
    return cancel;
  }, [cancel]);

  const debouncedFn = useCallback(
    (...args: TArgs) => {
      argsRef.current = args;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (argsRef.current) {
          const pendingArgs = argsRef.current;
          argsRef.current = null;
          callbackRef.current(...pendingArgs);
        }
      }, delay);
    },
    [delay],
  );

  return Object.assign(debouncedFn, { cancel, flush });
}
