import { type RefObject, useEffect, useRef, useState } from "react";
import { watchExit } from "./use-presence";

export interface AnimatedListEntry<T, TElement extends HTMLElement = HTMLElement> {
  key: string;
  item: T;
  /** False while the entry plays its exit animation, right before removal. */
  open: boolean;
  /** Attach to the entry's animated element so its exit can be awaited. */
  ref: RefObject<TElement | null>;
}

function entriesEqual<T, TElement extends HTMLElement>(
  a: readonly AnimatedListEntry<T, TElement>[],
  b: readonly AnimatedListEntry<T, TElement>[],
) {
  return (
    a.length === b.length &&
    a.every((entry, index) => {
      const other = b[index];
      return (
        !!other && entry.key === other.key && entry.open === other.open && entry.ref === other.ref
      );
    })
  );
}

interface SettlingEntry {
  token: symbol;
  cancel: () => void;
}

/**
 * List adapter for exit animations (toasts, stacked notifications, ...).
 * Entries removed from `items` stay rendered with `open: false` until their
 * element's exit animation settles, then disappear from the returned list.
 * Re-adding a key mid-exit resurrects the entry immediately.
 */
export function useAnimatedList<T, TElement extends HTMLElement = HTMLElement>(
  items: readonly T[],
  getKey: (item: T) => string,
): AnimatedListEntry<T, TElement>[] {
  const [entries, setEntries] = useState<AnimatedListEntry<T, TElement>[]>(() => {
    const seen = new Set<string>();
    const initial: AnimatedListEntry<T, TElement>[] = [];
    for (const item of items) {
      const key = getKey(item);
      if (seen.has(key)) continue;
      seen.add(key);
      initial.push({ key, item, open: true, ref: { current: null } });
    }
    return initial;
  });
  const settlingRef = useRef<Map<string, SettlingEntry>>(new Map());
  const getKeyRef = useRef(getKey);
  // Latest item per key without triggering state updates when callers pass
  // fresh objects each render; exiting entries keep their last live item.
  const lastItemsByKeyRef = useRef<Map<string, T>>(new Map());

  useEffect(() => {
    getKeyRef.current = getKey;
  });

  useEffect(() => {
    return () => {
      for (const settling of settlingRef.current.values()) {
        settling.cancel();
      }
      settlingRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const currentByKey = new Map<string, T>();
    for (const item of items) {
      const key = getKeyRef.current(item);
      if (!currentByKey.has(key)) currentByKey.set(key, item);
    }
    const prevLastItems = lastItemsByKeyRef.current;

    setEntries((prev) => {
      const prevByKey = new Map(prev.map((entry) => [entry.key, entry]));
      const live: AnimatedListEntry<T, TElement>[] = [];
      const liveIndexByKey = new Map<string, number>();

      // Live entries always follow the caller's current order. Existing
      // entries keep their stored item so fresh object identities never move
      // state; the live item is derived during render.
      for (const item of items) {
        const key = getKeyRef.current(item);
        if (liveIndexByKey.has(key)) continue;
        liveIndexByKey.set(key, live.length);
        const existing = prevByKey.get(key);
        if (existing?.open) {
          live.push(existing);
        } else {
          live.push({ key, item, open: true, ref: existing?.ref ?? { current: null } });
        }
      }

      // Compute nearest surviving predecessor/successor live slot in O(N).
      const prevSurvivingSlot = new Array<number>(prev.length);
      let lastLiveSlot = -1;
      for (let i = 0; i < prev.length; i++) {
        const slot = liveIndexByKey.get(prev[i]!.key);
        if (slot !== undefined) {
          lastLiveSlot = slot;
        }
        prevSurvivingSlot[i] = lastLiveSlot;
      }

      const buckets: Array<AnimatedListEntry<T, TElement>[]> = Array.from(
        { length: live.length + 1 },
        () => [],
      );
      let nextLiveSlot = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        const entry = prev[i]!;
        const slot = liveIndexByKey.get(entry.key);
        if (slot !== undefined) {
          nextLiveSlot = slot;
          continue;
        }
        const beforeSlot = prevSurvivingSlot[i]!;
        const insertSlot =
          beforeSlot !== -1 ? beforeSlot + 1 : nextLiveSlot !== -1 ? nextLiveSlot : live.length;
        const lastItem = prevLastItems.get(entry.key) ?? currentByKey.get(entry.key) ?? entry.item;
        buckets[insertSlot]!.push({ ...entry, item: lastItem, open: false });
      }

      const next: AnimatedListEntry<T, TElement>[] = [];
      for (let slot = 0; slot <= live.length; slot++) {
        const exiting = buckets[slot]!;
        for (let j = exiting.length - 1; j >= 0; j--) {
          next.push(exiting[j]!);
        }
        if (slot < live.length) {
          next.push(live[slot]!);
        }
      }

      return entriesEqual(prev, next) ? prev : next;
    });

    lastItemsByKeyRef.current = currentByKey;
  }, [items]);

  useEffect(() => {
    for (const entry of entries) {
      // Re-opened mid-exit: cancel any in-flight settle so the pending exit
      // listeners/timer cannot remove the revived entry.
      if (entry.open) {
        const active = settlingRef.current.get(entry.key);
        if (active) {
          active.cancel();
          settlingRef.current.delete(entry.key);
        }
        continue;
      }
      if (settlingRef.current.has(entry.key)) continue;

      const token = Symbol(entry.key);
      const remove = () => {
        const current = settlingRef.current.get(entry.key);
        if (current?.token !== token) return;
        settlingRef.current.delete(entry.key);
        setEntries((prev) => prev.filter((e) => !(e.key === entry.key && !e.open)));
      };
      const node = entry.ref.current;
      if (!node) {
        settlingRef.current.set(entry.key, { token, cancel: () => {} });
        remove();
        continue;
      }
      const cancel = watchExit(node, remove);
      settlingRef.current.set(entry.key, { token, cancel });
    }
  }, [entries]);

  const liveItemsByKey = new Map<string, T>();
  for (const item of items) {
    const key = getKey(item);
    if (!liveItemsByKey.has(key)) liveItemsByKey.set(key, item);
  }
  let resolved = entries;
  let resolvedChanged = false;
  const withLiveItems = entries.map((entry) => {
    if (!entry.open || !liveItemsByKey.has(entry.key)) return entry;
    const liveItem = liveItemsByKey.get(entry.key) as T;
    if (entry.item === liveItem) return entry;
    resolvedChanged = true;
    return { ...entry, item: liveItem };
  });
  if (resolvedChanged) resolved = withLiveItems;

  return resolved;
}
