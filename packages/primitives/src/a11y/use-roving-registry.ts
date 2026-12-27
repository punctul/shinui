import { type KeyboardEvent, type RefObject, useCallback, useEffect, useMemo, useRef } from "react";
import { useDomOrderedIds } from "../state/dom-ordered-ids";
import { type RovingOrientation, useRovingFocus } from "./use-roving-focus";

export interface RovingItemProps {
  tabIndex: number;
  ref: (node: HTMLElement | null) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onFocus: () => void;
}

export interface RovingRegistry {
  focusedIndex: number;
  itemCount: number;
  registerItem: (id: string, node?: HTMLElement | null, label?: string) => void;
  unregisterItem: (id: string) => void;
  /** Current DOM-ordered index of an item, or -1 when unregistered. */
  getItemIndex: (id: string) => number;
  getItemProps: (id: string) => RovingItemProps | undefined;
  /** Move the roving state without moving DOM focus. */
  setFocusedIndex: (index: number) => void;
  /** Move the roving state and DOM focus to an index. */
  focusIndex: (index: number, options?: FocusOptions) => void;
  /** Move the roving state and DOM focus to an item id. */
  focusItem: (id: string) => void;
}

export interface UseRovingRegistryOptions {
  /** Enable first-character typeahead over registered item labels (menus/listboxes). */
  typeahead?: boolean;
  /** Columns per row in "grid" orientation (stride for ArrowUp/ArrowDown). */
  columns?: number;
}

/** Max gap (ms) between keystrokes before the typeahead buffer resets. */
const TYPEAHEAD_TIMEOUT = 500;

function isTypeaheadKey(event: KeyboardEvent): boolean {
  return (
    event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey
  );
}

/**
 * Id-based registry over `useRovingFocus`. Items register themselves by stable
 * id and receive roving props; the order is kept in DOM order so mounting or
 * conditional items can never produce stale indices. Shared by menus, tabs and
 * listboxes. When `options.typeahead` is set, printable keys jump to the next
 * item whose label starts with the typed prefix.
 */
export function useRovingRegistry(
  orientation: RovingOrientation = "vertical",
  loop = true,
  options: UseRovingRegistryOptions = {},
): RovingRegistry {
  const typeahead = options.typeahead ?? false;
  const columns = options.columns;
  const { order, register, unregister } = useDomOrderedIds();
  const indexById = useMemo(() => new Map(order.map((id, i) => [id, i])), [order]);
  const indexByIdRef = useRef(indexById);
  indexByIdRef.current = indexById;
  // Local ref keeps `focusItem`/typeahead callbacks stable.
  const orderRef = useRef(order);
  orderRef.current = order;
  const labelsRef = useRef<Map<string, string>>(new Map());

  const {
    focusedIndex,
    getItemProps: getIndexedItemProps,
    focusIndex,
    setFocusedIndex,
  } = useRovingFocus({
    itemCount: order.length,
    orientation,
    loop,
    columns,
  });

  const focusedIndexRef = useRef(focusedIndex);
  focusedIndexRef.current = focusedIndex;

  const registerItem = useCallback(
    (id: string, node?: HTMLElement | null, label?: string) => {
      if (label !== undefined) {
        labelsRef.current.set(id, label);
      }
      register(id, node);
    },
    [register],
  );

  const unregisterItem = useCallback(
    (id: string) => {
      labelsRef.current.delete(id);
      unregister(id);
    },
    [unregister],
  );

  const getItemIndex = useCallback((id: string) => indexByIdRef.current.get(id) ?? -1, []);

  const focusItem = useCallback(
    (id: string) => {
      const index = indexByIdRef.current.get(id) ?? -1;
      if (index !== -1) {
        focusIndex(index);
      }
    },
    [focusIndex],
  );

  const focusItemRef = useRef(focusItem);
  focusItemRef.current = focusItem;

  const bufferRef = useRef("");
  const lastTypeaheadRef = useRef(0);

  const resolveTypeahead = useCallback((char: string): string | null => {
    const now = Date.now();
    if (now - lastTypeaheadRef.current > TYPEAHEAD_TIMEOUT) {
      bufferRef.current = "";
    }
    lastTypeaheadRef.current = now;
    bufferRef.current += char.toLowerCase();
    const buffer = bufferRef.current;

    const ids = orderRef.current;
    const count = ids.length;
    if (count === 0) return null;

    const findMatch = (query: string, startIndex: number): string | null => {
      for (let offset = 0; offset < count; offset++) {
        const index = (startIndex + offset + count) % count;
        const id = ids[index];
        if (id === undefined) continue;
        const label = (labelsRef.current.get(id) ?? "").trim().toLowerCase();
        if (label.startsWith(query)) return id;
      }
      return null;
    };

    // A single character advances past the current item; longer prefixes refine
    // from the current item so the match can be narrowed.
    const start = buffer.length === 1 ? focusedIndexRef.current + 1 : focusedIndexRef.current;
    const match = findMatch(buffer, start);
    if (match) return match;

    // A failed prefix must not poison the buffer: retry from the latest
    // character so one miss starts a fresh search (and repeated letters cycle).
    const latest = char.toLowerCase();
    bufferRef.current = latest;
    return findMatch(latest, focusedIndexRef.current + 1);
  }, []);

  const getItemProps = useCallback(
    (id: string) => {
      const index = indexById.get(id) ?? -1;
      if (index === -1) return undefined;
      const base = getIndexedItemProps(index);
      if (!base || !typeahead) return base;
      return {
        ...base,
        onKeyDown: (event: KeyboardEvent) => {
          if (isTypeaheadKey(event)) {
            const nextId = resolveTypeahead(event.key);
            if (nextId) {
              event.preventDefault();
              focusItemRef.current(nextId);
              return;
            }
          }
          base.onKeyDown(event);
        },
      };
    },
    [indexById, getIndexedItemProps, typeahead, resolveTypeahead],
  );

  return useMemo(
    () => ({
      focusedIndex,
      itemCount: order.length,
      registerItem,
      unregisterItem,
      getItemIndex,
      getItemProps,
      setFocusedIndex,
      focusIndex,
      focusItem,
    }),
    [
      focusedIndex,
      order.length,
      registerItem,
      unregisterItem,
      getItemIndex,
      getItemProps,
      setFocusedIndex,
      focusIndex,
      focusItem,
    ],
  );
}

/**
 * Registers an item with a `useRovingRegistry` for the lifetime of the
 * component, keeping the registration effect in one place. `label` powers
 * typeahead matching.
 */
export function useRegisterRovingItem(
  registry: Pick<RovingRegistry, "registerItem" | "unregisterItem">,
  id: string,
  nodeRef: RefObject<HTMLElement | null>,
  disabled = false,
  label?: string,
): void {
  const { registerItem, unregisterItem } = registry;
  useEffect(() => {
    if (disabled) {
      return undefined;
    }
    registerItem(id, nodeRef.current, label);
    return () => {
      unregisterItem(id);
    };
  }, [id, disabled, nodeRef, label, registerItem, unregisterItem]);
}
