import type { Ref, RefCallback } from "react";

/**
 * Merges multiple React refs (callback or mutable ref object) into a single ref callback.
 *
 * React 19 cleanup-aware: when any child ref returns a cleanup function it is
 * forwarded; refs that do not (legacy callback refs and object refs) are reset
 * to `null` on cleanup instead of relying on React calling the merged ref with
 * `null` (which React skips once a cleanup is returned).
 */
export function mergeRefs<T>(...refs: readonly (Ref<T> | undefined | null)[]): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: Array<() => void> = [];

    for (const ref of refs) {
      if (typeof ref === "function") {
        const cleanup = ref(node);
        if (typeof cleanup === "function") {
          cleanups.push(cleanup);
        } else {
          cleanups.push(() => ref(null));
        }
      } else if (ref != null && "current" in ref) {
        (ref as { current: T | null }).current = node;
        cleanups.push(() => {
          (ref as { current: T | null }).current = null;
        });
      }
    }

    if (cleanups.length === 0) return undefined;

    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  };
}
