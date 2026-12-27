import { useCallback, useMemo, useRef } from "react";
import { useControllableState } from "./use-controllable-state";

export type SelectionMode = "single" | "multiple";

/** Shared empty set for controlled selection; never mutated (updaters copy first). */
const EMPTY_SELECTION = new Set<never>();

export interface UseSelectionOptions<TId extends string | number = string> {
  /** Selection mode (default: "multiple"). */
  mode?: SelectionMode;
  /** Controlled selected id set. */
  selected?: ReadonlySet<TId> | undefined;
  /** Initial set for uncontrolled usage. */
  defaultSelected?: ReadonlySet<TId> | undefined;
  /** Called with the next selected set. */
  onSelectionChange?: ((selected: Set<TId>) => void) | undefined;
  /** Ordered ids used by selectAll, selectRange, and all-selected checks. */
  items?: readonly TId[] | undefined;
}

export interface UseSelectionResult<TId extends string | number = string> {
  selected: Set<TId>;
  isSelected: (id: TId) => boolean;
  setSelected: (next: Set<TId> | ((prev: Set<TId>) => Set<TId>)) => void;
  toggle: (id: TId) => void;
  select: (id: TId) => void;
  deselect: (id: TId) => void;
  clear: () => void;
  selectAll: () => void;
  /** Add or remove every item while preserving ids outside `items`. */
  toggleAll: (checked: boolean) => void;
  /** Select the inclusive slice between two ids in `items`. */
  selectRange: (from: TId, to: TId) => void;
  isAllSelected: boolean;
  isSomeSelected: boolean;
}

/**
 * Unified single/multi selection state with select-all and range selection.
 * Shared by DataTable, VirtualList, and TreeView consumers.
 */
export function useSelection<TId extends string | number = string>(
  options: UseSelectionOptions<TId> = {},
): UseSelectionResult<TId> {
  const {
    mode = "multiple",
    selected: controlledSelected,
    defaultSelected,
    onSelectionChange,
    items,
  } = options;

  // useControllableState latches controlled mode once `value` was defined, so a
  // later `undefined` controlled set must resolve to an empty set, not undefined.
  const wasControlledRef = useRef(controlledSelected !== undefined);
  if (controlledSelected !== undefined) {
    wasControlledRef.current = true;
  }
  const controlledValue: Set<TId> | undefined =
    controlledSelected !== undefined
      ? (controlledSelected as Set<TId>)
      : wasControlledRef.current
        ? (EMPTY_SELECTION as unknown as Set<TId>)
        : undefined;

  const [selected, setSelected] = useControllableState<Set<TId>>({
    value: controlledValue,
    defaultValue: () => (defaultSelected ? new Set(defaultSelected) : new Set<TId>()),
    onChange: onSelectionChange,
  });

  const isSelected = useCallback((id: TId) => selected.has(id), [selected]);

  const select = useCallback(
    (id: TId) => {
      setSelected((prev) => {
        if (mode === "single") {
          if (prev.size === 1 && prev.has(id)) return prev;
          return new Set<TId>([id]);
        }
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    },
    [mode, setSelected],
  );

  const deselect = useCallback(
    (id: TId) => {
      setSelected((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
    [setSelected],
  );

  const toggle = useCallback(
    (id: TId) => {
      if (mode === "single") {
        select(id);
        return;
      }
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [mode, select, setSelected],
  );

  const clear = useCallback(() => {
    setSelected((prev) => (prev.size === 0 ? prev : new Set<TId>()));
  }, [setSelected]);

  const selectAll = useCallback(() => {
    if (mode === "single" || !items || items.length === 0) return;
    setSelected((prev) => {
      let changed = false;
      const next = new Set(prev);
      for (const id of items) {
        if (!next.has(id)) {
          next.add(id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [items, mode, setSelected]);

  const toggleAll = useCallback(
    (checked: boolean) => {
      if (!items || items.length === 0) return;
      if (checked && mode === "single") return;
      setSelected((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (const id of items) {
          if (checked) {
            if (!next.has(id)) {
              next.add(id);
              changed = true;
            }
          } else if (next.delete(id)) {
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    [items, mode, setSelected],
  );

  const selectRange = useCallback(
    (from: TId, to: TId) => {
      if (!items) return;
      const end = items.indexOf(to);
      if (end === -1) return;
      const start = items.indexOf(from);
      if (start === -1 || mode === "single") {
        setSelected((prev) => (prev.size === 1 && prev.has(to) ? prev : new Set<TId>([to])));
        return;
      }
      const [lo, hi] = start <= end ? [start, end] : [end, start];
      setSelected((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (let index = lo; index <= hi; index++) {
          const id = items[index]!;
          if (!next.has(id)) {
            next.add(id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    [items, mode, setSelected],
  );

  const isAllSelected = useMemo(() => {
    if (!items || items.length === 0 || selected.size === 0) return false;
    return items.every((id) => selected.has(id));
  }, [items, selected]);

  const isSomeSelected = useMemo(() => {
    if (!items || items.length === 0 || selected.size === 0 || isAllSelected) return false;
    return items.some((id) => selected.has(id));
  }, [items, isAllSelected, selected]);

  return {
    selected,
    isSelected,
    setSelected,
    toggle,
    select,
    deselect,
    clear,
    selectAll,
    toggleAll,
    selectRange,
    isAllSelected,
    isSomeSelected,
  };
}
