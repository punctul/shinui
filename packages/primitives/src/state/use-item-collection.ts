import { useCallback, useRef, useState } from "react";
import { useDomOrderedIds } from "./dom-ordered-ids";

export interface UseItemCollectionReturn<T> {
  /** Registered items keyed by stable id. */
  items: Map<string, T>;
  /** Ids in document order when nodes are provided, otherwise first-seen order. */
  orderedIds: string[];
  /** Register or update an item; returns an unregister cleanup. */
  registerItem: (id: string, item: T, node?: HTMLElement | null) => () => void;
  /**
   * Attach or replace an item's node without changing its first-seen order;
   * document order is recomputed when the node changes.
   */
  registerNode: (id: string, node: HTMLElement | null) => void;
  /** Remove an item by id. */
  unregisterItem: (id: string) => void;
  /** O(1) metadata lookup. */
  getItem: (id: string) => T | undefined;
}

/**
 * Ordered, id-keyed collection backing listbox/menu/combobox items.
 *
 * Items register by a stable id. When an element node is supplied, the order
 * follows the nodes' document position captured at registration (re-register or
 * remount an item to re-sort it); otherwise first-seen order is preserved.
 * Updating an existing item's metadata does not change its position.
 */
export function useItemCollection<T>(): UseItemCollectionReturn<T> {
  const [items, setItems] = useState<Map<string, T>>(() => new Map());
  const itemsRef = useRef<Map<string, T>>(new Map());
  const commitQueuedRef = useRef(false);
  const { order, register, registerNode, unregister } = useDomOrderedIds();

  const scheduleItemsCommit = useCallback(() => {
    if (commitQueuedRef.current) return;
    commitQueuedRef.current = true;
    setItems(() => {
      commitQueuedRef.current = false;
      return new Map(itemsRef.current);
    });
  }, []);

  const removeItem = useCallback(
    (id: string) => {
      if (!itemsRef.current.has(id)) return;
      itemsRef.current.delete(id);
      scheduleItemsCommit();
    },
    [scheduleItemsCommit],
  );

  const registerItem = useCallback(
    (id: string, item: T, node?: HTMLElement | null) => {
      if (!itemsRef.current.has(id) || itemsRef.current.get(id) !== item) {
        itemsRef.current.set(id, item);
        scheduleItemsCommit();
      }
      register(id, node);

      return () => {
        removeItem(id);
        unregister(id);
      };
    },
    [register, unregister, removeItem, scheduleItemsCommit],
  );

  const unregisterItem = useCallback(
    (id: string) => {
      removeItem(id);
      unregister(id);
    },
    [removeItem, unregister],
  );

  const getItem = useCallback((id: string) => items.get(id), [items]);

  return { items, orderedIds: order, registerItem, registerNode, unregisterItem, getItem };
}
