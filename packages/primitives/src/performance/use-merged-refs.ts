import { mergeRefs } from "@punctul/shared/dom";
import { type Ref, type RefCallback, useCallback, useRef } from "react";

/**
 * Stable ref-merging hook. Unlike calling `mergeRefs(...)` during render (which
 * returns a fresh callback every time and forces React to detach/re-attach the
 * underlying refs on every render), this returns a callback whose identity never
 * changes: the latest refs are read from a ref, so the DOM ref is attached once
 * and only cleaned up on unmount.
 *
 * Use this only when the *set* of refs is stable for the component's lifetime
 * (e.g. `contentRef` + `presenceRef`). If a ref is added after mount — such as a
 * roving-focus item ref that only exists once the item has registered — the
 * stable callback will not re-run, so use inline `mergeRefs` (or a `useMemo`
 * keyed on the changing ref) instead.
 *
 * Delegates the actual merging to `@punctul/shared/dom`'s `mergeRefs` so the
 * React 19 cleanup semantics live in exactly one place.
 */
export function useMergedRefs<T>(...refs: readonly (Ref<T> | undefined | null)[]): RefCallback<T> {
  const refsRef = useRef(refs);
  refsRef.current = refs;

  return useCallback((node: T | null) => mergeRefs<T>(...refsRef.current)(node), []);
}
