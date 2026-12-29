"use client";

import { getRovingKeyMove } from "@punctul/primitives/a11y";
import { useControllableState, useItemCollection } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { normalizeSearchText } from "@punctul/shared/text";
import {
  type ChangeEvent,
  type Dispatch,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export interface RegisteredItem {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export function defaultComboboxFilter(label: string, search: string): boolean {
  const query = normalizeSearchText(search.trim());
  return !query || normalizeSearchText(label).includes(query);
}

export interface UseComboboxOptions {
  value?: string | string[] | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: string | string[] | undefined) => void) | undefined;
  multiple?: boolean | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  filter?: ((label: string, search: string) => boolean) | undefined;
  disabled?: boolean | undefined;
  /** Clear the search query when the popup closes (default: true). */
  resetSearchOnClose?: boolean | undefined;
  /**
   * Resolves a value to its display label. Lets the trigger show the label of a
   * pre-selected value before any ComboboxItem has ever mounted (the popup only
   * registers labels while open). Takes precedence over registered item labels.
   */
  getOptionLabel?: ((value: string) => string | undefined) | undefined;
  /** Explicit controlled flags for values where `undefined` is meaningful. */
  isValueControlled?: boolean | undefined;
  isOpenControlled?: boolean | undefined;
}

export interface UseComboboxInputSlice {
  query: string;
  setQuery: (query: string) => void;
  inputProps: {
    type: "text";
    role: "combobox";
    "aria-expanded": boolean;
    "aria-controls": string;
    "aria-autocomplete": "list";
    "aria-activedescendant": string | undefined;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  };
}

export interface UseComboboxSelectionSlice {
  value: string | string[] | undefined;
  setValue: (value: string | string[] | undefined) => void;
  toggleValue: (val: string) => void;
  clearValue: () => void;
  isSelected: (val: string) => boolean;
}

export interface UseComboboxNavigationSlice {
  activeIndex: number;
  setActiveIndex: Dispatch<SetStateAction<number>>;
  /**
   * Option to activate once the popup's items register: the selected one (default when
   * opening) or the last one (ArrowUp on a closed trigger).
   */
  initialActiveRef: RefObject<"selected" | "last" | null>;
  handleKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

export interface UseComboboxPopupSlice {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
}

export interface UseComboboxReturn {
  input: UseComboboxInputSlice;
  selection: UseComboboxSelectionSlice;
  navigation: UseComboboxNavigationSlice;
  popup: UseComboboxPopupSlice;
  items: Map<string, RegisteredItem>;
  orderedValues: string[];
  filteredValues: string[];
  filteredIndexMap: Map<string, number>;
  registerItem: (
    val: string,
    label: string,
    itemDisabled?: boolean,
    node?: HTMLElement | null,
  ) => () => void;
  registerNode: (val: string, node: HTMLElement | null) => void;
  getItemLabel: (val: string) => string;
  comboboxId: string;
  listId: string;
  multiple: boolean;
  disabled: boolean;
}

/**
 * Headless Combobox hook managing search query, selection, popup state,
 * and keyboard navigation via the Structured Slice Pattern.
 */
export function useCombobox({
  value: controlledValue,
  defaultValue,
  onValueChange,
  multiple = false,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  filter = defaultComboboxFilter,
  disabled = false,
  resetSearchOnClose = true,
  getOptionLabel,
  isValueControlled,
  isOpenControlled,
}: UseComboboxOptions = {}): UseComboboxReturn {
  const [value, setValue] = useControllableState<string | string[] | undefined>({
    value: controlledValue,
    defaultValue: defaultValue ?? (multiple ? [] : undefined),
    onChange: onValueChange,
    isControlled: isValueControlled,
  });

  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    isControlled: isOpenControlled,
  });

  const [query, setQuery] = useState("");
  const collection = useItemCollection<RegisteredItem>();
  const {
    items,
    orderedIds: orderedValues,
    registerItem: registerCollectionItem,
    registerNode,
  } = collection;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;
  const initialActiveRef = useRef<"selected" | "last" | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  // Labels survive item unmount so a closed trigger can still render the
  // selected label instead of its raw value.
  const labelsRef = useRef<Map<string, string>>(new Map());
  // Latest value for unmount cleanups so they read the current selection.
  const valueRef = useRef(value);
  valueRef.current = value;
  // Latest getOptionLabel without rebuilding getItemLabel on every render.
  const getOptionLabelRef = useRef(getOptionLabel);
  getOptionLabelRef.current = getOptionLabel;

  const baseId = useId();
  const comboboxId = `shin-combobox-${baseId}`;
  const listId = `shin-combobox-list-${baseId}`;

  const registerItem = useCallback(
    (val: string, label: string, itemDisabled?: boolean, node?: HTMLElement | null) => {
      labelsRef.current.set(val, label);
      const unregister = registerCollectionItem(
        val,
        { value: val, label, disabled: itemDisabled },
        node,
      );
      return () => {
        unregister();
        const current = valueRef.current;
        const isSelected = Array.isArray(current) ? current.includes(val) : current === val;
        if (!isSelected && labelsRef.current.get(val) === label) {
          labelsRef.current.delete(val);
        }
      };
    },
    [registerCollectionItem],
  );

  const getItemLabel = useCallback(
    (val: string): string => {
      return (
        getOptionLabelRef.current?.(val) ??
        items.get(val)?.label ??
        labelsRef.current.get(val) ??
        val
      );
    },
    [items],
  );

  const toggleValue = useCallback(
    (val: string) => {
      if (disabled) return;
      if (multiple) {
        const currentList = Array.isArray(value) ? value : [];
        const next = currentList.includes(val)
          ? currentList.filter((v) => v !== val)
          : [...currentList, val];
        setValue(next);
      } else {
        setValue(val);
        setOpen(false);
        // The input lives inside the popup and unmounts on close, so focus must
        // return to the trigger to keep keyboard flow intact.
        triggerRef.current?.focus();
      }
    },
    [disabled, multiple, value, setValue, setOpen],
  );

  const clearValue = useCallback(() => {
    setValue(multiple ? [] : undefined);
  }, [multiple, setValue]);

  const selectedSet = useMemo(
    () => (multiple && Array.isArray(value) ? new Set(value) : null),
    [multiple, value],
  );

  const isSelected = useCallback(
    (val: string): boolean => {
      if (selectedSet) {
        return selectedSet.has(val);
      }
      return value === val;
    },
    [selectedSet, value],
  );

  const filteredValues = useMemo(() => {
    return orderedValues.filter((val) => {
      const item = items.get(val);
      if (!item) return false;
      return filter(item.label, query);
    });
  }, [orderedValues, items, filter, query]);

  // Indices of selectable (non-disabled) options within `filteredValues`.
  const enabledIndices = useMemo(() => {
    const indices: number[] = [];
    filteredValues.forEach((val, index) => {
      if (!items.get(val)?.disabled) {
        indices.push(index);
      }
    });
    return indices;
  }, [filteredValues, items]);

  const filteredIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    filteredValues.forEach((val, index) => {
      map.set(val, index);
    });
    return map;
  }, [filteredValues]);

  const prevQueryRef = useRef(query);
  useEffect(() => {
    // Reset the active option whenever the query changes.
    if (prevQueryRef.current === query) return;
    prevQueryRef.current = query;
    initialActiveRef.current = null;
    activeIndexRef.current = 0;
    setActiveIndex(0);
  }, [query]);

  // A closed combobox starts with a clean search, so reopening never shows the
  // previous filter (and the first item is reachable again).
  useEffect(() => {
    if (open || !resetSearchOnClose) return;
    setQuery("");
    activeIndexRef.current = 0;
    setActiveIndex(0);
  }, [open, resetSearchOnClose]);

  // Must run before the effect below, which consumes the request.
  useEffect(() => {
    initialActiveRef.current = open ? (initialActiveRef.current ?? "selected") : null;
  }, [open]);

  // Keep the active option on a selectable item as the option set changes. Opening starts on
  // the selected option; items register after the popup mounts (or loads), so the request
  // stays pending until there is something to activate.
  useEffect(() => {
    if (enabledIndices.length === 0) {
      activeIndexRef.current = -1;
      setActiveIndex(-1);
      return;
    }
    const request = open ? initialActiveRef.current : null;
    if (request) {
      initialActiveRef.current = null;
      const current = valueRef.current;
      const isCurrent = (val: string | undefined) =>
        val !== undefined && (Array.isArray(current) ? current.includes(val) : current === val);
      const next =
        request === "last"
          ? enabledIndices.at(-1)!
          : (enabledIndices.find((index) => isCurrent(filteredValues[index])) ??
            enabledIndices[0]!);
      activeIndexRef.current = next;
      setActiveIndex(next);
      return;
    }
    if (enabledIndices.includes(activeIndexRef.current)) return;
    const next = enabledIndices[0]!;
    activeIndexRef.current = next;
    setActiveIndex(next);
  }, [enabledIndices, filteredValues, open]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      const positions = enabledIndices;
      if (positions.length === 0) return;

      const move = getRovingKeyMove(e.key, { orientation: "vertical" });

      // Inside the search input, Home/End must move the text caret, not the
      // active option.
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target != null && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if (move && isTextInput && (move.type === "home" || move.type === "end")) {
        return;
      }

      if (e.key === KEYS.PageDown || e.key === KEYS.PageUp) {
        e.preventDefault();
        const currentPosition = positions.indexOf(activeIndexRef.current);
        const step = e.key === KEYS.PageDown ? 10 : -10;
        const base = currentPosition === -1 ? 0 : currentPosition;
        const nextPosition = Math.max(0, Math.min(positions.length - 1, base + step));
        const next = positions[nextPosition]!;
        activeIndexRef.current = next;
        setActiveIndex(next);
        return;
      }

      if (move) {
        e.preventDefault();
        let nextPosition: number;
        if (move.type === "home") {
          nextPosition = 0;
        } else if (move.type === "end") {
          nextPosition = positions.length - 1;
        } else if (move.type === "delta") {
          const currentPosition = positions.indexOf(activeIndexRef.current);
          const base = currentPosition === -1 ? (move.delta > 0 ? -1 : 0) : currentPosition;
          nextPosition = (base + move.delta + positions.length) % positions.length;
        } else {
          nextPosition = 0;
        }
        const next = positions[nextPosition]!;
        activeIndexRef.current = next;
        setActiveIndex(next);
        return;
      }

      if (e.key === KEYS.Enter || (!isTextInput && e.key === KEYS.Space)) {
        e.preventDefault();
        const currentVal = filteredValues[activeIndexRef.current];
        if (currentVal !== undefined && !items.get(currentVal)?.disabled) {
          toggleValue(currentVal);
        }
      }
    },
    [enabledIndices, filteredValues, items, toggleValue],
  );

  const activeOptionId =
    open && activeIndex >= 0 && filteredValues[activeIndex] !== undefined
      ? `${listId}-option-${activeIndex}`
      : undefined;

  const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  }, []);

  return useMemo(
    () => ({
      input: {
        query,
        setQuery,
        inputProps: {
          type: "text" as const,
          role: "combobox" as const,
          "aria-expanded": !!open,
          "aria-controls": listId,
          "aria-autocomplete": "list" as const,
          "aria-activedescendant": activeOptionId,
          value: query,
          onChange: handleInputChange,
        },
      },
      selection: {
        value,
        setValue,
        toggleValue,
        clearValue,
        isSelected,
      },
      navigation: {
        activeIndex,
        setActiveIndex,
        initialActiveRef,
        handleKeyDown,
      },
      popup: {
        open: !!open,
        setOpen,
        triggerRef,
        contentRef,
      },
      items,
      orderedValues,
      filteredValues,
      filteredIndexMap,
      registerItem,
      registerNode,
      getItemLabel,
      comboboxId,
      listId,
      multiple,
      disabled,
    }),
    [
      query,
      open,
      listId,
      activeOptionId,
      handleInputChange,
      value,
      setValue,
      toggleValue,
      clearValue,
      isSelected,
      activeIndex,
      handleKeyDown,
      setOpen,
      items,
      orderedValues,
      filteredValues,
      filteredIndexMap,
      registerItem,
      registerNode,
      getItemLabel,
      comboboxId,
      multiple,
      disabled,
    ],
  );
}
