"use client";

import { getRovingKeyMove } from "@punctul/primitives/a11y";
import { useDebounce } from "@punctul/primitives/performance";
import { useControllableState, useItemCollection } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type KeyboardEvent,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { CloseIcon } from "../utils/icons";
import { MenuSeparatorBase } from "../utils/menu-core";
import {
  CommandContext,
  CommandDialogCloseContext,
  CommandDialogContext,
  useCommandContext,
} from "./CommandContext";
import type {
  CommandDataItem,
  CommandDataRow,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandProps,
  CommandSeparatorProps,
} from "./types";

interface ItemRegistration {
  id: string;
  text: string;
  keywords?: string[] | undefined;
  /** Precomputed lowercased search strings for fast data-mode filtering. */
  searchHaystack?: readonly string[] | undefined;
  disabled?: boolean | undefined;
  onSelect?: (() => void) | undefined;
  data?: CommandDataItem | undefined;
}

/**
 * Default multi-token substring filter for command items.
 * Every whitespace-separated token in the query must match the item text or
 * one of its keywords, so queries like "virtual list" match "VirtualList".
 */
function defaultFilter(text: string, search: string, keywords?: string[]): boolean {
  const query = search.trim().toLowerCase();
  if (!query) return true;

  const haystack = [text.toLowerCase(), ...(keywords ?? []).map((k) => k.toLowerCase())];
  return query.split(/\s+/).every((token) => haystack.some((value) => value.includes(token)));
}

function matchesPrecomputedTokens(haystack: readonly string[], tokens: readonly string[]): boolean {
  for (const token of tokens) {
    let matched = false;
    for (const value of haystack) {
      if (value.includes(token)) {
        matched = true;
        break;
      }
    }
    if (!matched) return false;
  }
  return true;
}

/**
 * ShinUI Command Root.
 * Provides command palette state, search filtering, and roving keyboard navigation.
 */
export function Command(props: CommandProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    density = "compact",
    filter = defaultFilter,
    value: controlledValue,
    onValueChange,
    items: itemsProp,
    shouldFilter,
    loading: loadingProp = false,
    loadingLabel,
    onSearch,
    searchDebounce = 150,
    className,
    onKeyDown,
    children,
    ...restProps
  } = props;
  const [query, setQuery] = useState("");
  const {
    items: collectionItems,
    orderedIds: collectionOrderedIds,
    registerItem: registerCollectionItem,
    registerNode,
  } = useItemCollection<ItemRegistration>();
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  // Controlled/uncontrolled selected value.
  const [selectedValue, setSelectedValue] = useControllableState<string | undefined>({
    value: controlledValue,
    onChange: (nextValue) => {
      if (nextValue !== undefined) {
        onValueChange?.(nextValue);
      }
    },
    isControlled: isValueControlled,
  });

  const closeDialog = use(CommandDialogCloseContext);
  const baseId = useId();
  const listId = `shin-command-list-${baseId}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const registerItem = useCallback(
    (
      id: string,
      text: string,
      keywords?: string[],
      disabled?: boolean,
      onSelect?: () => void,
      node?: HTMLElement | null,
    ) => registerCollectionItem(id, { id, text, keywords, disabled, onSelect }, node),
    [registerCollectionItem],
  );

  const hasSearch = onSearch !== undefined;
  const hasDataMode = itemsProp !== undefined || hasSearch;
  const safeSearchDebounce = Number.isFinite(searchDebounce) ? Math.max(0, searchDebounce) : 150;
  const debouncedQuery = useDebounce(query, safeSearchDebounce);
  const [asyncItems, setAsyncItems] = useState<readonly CommandDataItem[]>([]);
  const [settledQuery, setSettledQuery] = useState<string | null>(null);
  const [keyboardNavVersion, setKeyboardNavVersion] = useState(0);
  const requestSeqRef = useRef(0);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  useEffect(() => {
    if (!hasSearch) {
      setSettledQuery(null);
      return;
    }
    const search = onSearchRef.current;
    if (!search) return;
    const seq = ++requestSeqRef.current;
    let cancelled = false;
    const commit = (next: readonly CommandDataItem[]) => {
      if (cancelled || seq !== requestSeqRef.current) return;
      setAsyncItems(next);
      setSettledQuery(debouncedQuery);
      activeIndexRef.current = 0;
      setActiveIndex(0);
    };
    const fail = () => {
      if (cancelled || seq !== requestSeqRef.current) return;
      setSettledQuery(debouncedQuery);
    };
    let result: readonly CommandDataItem[] | Promise<readonly CommandDataItem[]>;
    try {
      result = search(debouncedQuery);
    } catch {
      fail();
      return () => {
        cancelled = true;
      };
    }
    if (result && typeof (result as PromiseLike<readonly CommandDataItem[]>).then === "function") {
      Promise.resolve(result).then(commit, fail);
    } else {
      commit(result as readonly CommandDataItem[]);
    }
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, hasSearch]);

  const sourceItems = hasSearch ? asyncItems : itemsProp;
  const dataMode = useMemo(() => {
    if (!hasDataMode) return null;
    const map = new Map<string, ItemRegistration>();
    const order: string[] = [];
    for (const item of sourceItems ?? []) {
      const internalId = `shin-command-item-${baseId}-${encodeURIComponent(item.id)}`;
      if (map.has(internalId)) continue;
      map.set(internalId, {
        id: internalId,
        text: item.value,
        keywords: item.keywords,
        searchHaystack: [
          item.value.toLowerCase(),
          ...(item.keywords ?? []).map((k) => k.toLowerCase()),
        ],
        disabled: item.disabled,
        onSelect: item.onSelect,
        data: item,
      });
      order.push(internalId);
    }
    return { map, order };
  }, [hasDataMode, sourceItems, baseId]);

  const items = dataMode ? dataMode.map : collectionItems;
  const orderedItemIds = dataMode ? dataMode.order : collectionOrderedIds;
  const effectiveShouldFilter = shouldFilter ?? !hasSearch;

  // Compute visible items based on current search query
  const filteredItemIds = useMemo(() => {
    const visible = new Set<string>();
    const trimmedQuery = query.trim().toLowerCase();
    const skipFilter = !effectiveShouldFilter || trimmedQuery.length === 0;
    const isDefaultFilter = filter === defaultFilter;
    const tokens = isDefaultFilter && !skipFilter ? trimmedQuery.split(/\s+/) : null;

    for (const id of orderedItemIds) {
      const item = items.get(id);
      if (!item) continue;
      if (skipFilter) {
        visible.add(id);
      } else if (tokens && item.searchHaystack) {
        if (matchesPrecomputedTokens(item.searchHaystack, tokens)) visible.add(id);
      } else if (filter(item.text, query, item.keywords)) {
        visible.add(id);
      }
    }
    return visible;
  }, [orderedItemIds, items, filter, query, effectiveShouldFilter]);

  // Order of currently visible, non-disabled items
  const activeCandidateIds = useMemo(() => {
    return orderedItemIds.filter((id) => {
      const item = items.get(id);
      return filteredItemIds.has(id) && !item?.disabled;
    });
  }, [orderedItemIds, items, filteredItemIds]);

  // O(1) id → position lookup (avoids an O(n) indexOf per item on every render).
  const orderedIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    activeCandidateIds.forEach((id, index) => {
      map.set(id, index);
    });
    return map;
  }, [activeCandidateIds]);

  const dataRows = useMemo<readonly CommandDataRow[] | null>(() => {
    if (!dataMode) return null;
    const rows: CommandDataRow[] = [];
    let lastGroup: string | undefined;
    for (const internalId of dataMode.order) {
      if (!filteredItemIds.has(internalId)) continue;
      const item = dataMode.map.get(internalId)?.data;
      if (!item) continue;
      if (item.group !== undefined && item.group !== lastGroup) {
        rows.push({
          kind: "group",
          key: `group:${item.group}:${rows.length}`,
          heading: item.group,
        });
      }
      lastGroup = item.group;
      rows.push({
        kind: "item",
        key: internalId,
        itemId: internalId,
        item,
      });
    }
    return rows;
  }, [dataMode, filteredItemIds]);

  const loading = loadingProp || (hasSearch && settledQuery !== query);

  // Reset active index when the search query changes.
  const lastQueryRef = useRef(query);
  useEffect(() => {
    if (lastQueryRef.current === query) return;
    lastQueryRef.current = query;
    activeIndexRef.current = 0;
    setActiveIndex(0);
  }, [query]);

  // Keep the active index in range when the visible/selectable set shrinks
  // (an item unmounts or becomes disabled) without a query change.
  useEffect(() => {
    const count = activeCandidateIds.length;
    if (count === 0) return;
    if (activeIndexRef.current > count - 1) {
      const next = count - 1;
      activeIndexRef.current = next;
      setActiveIndex(next);
    }
  }, [activeCandidateIds]);

  // Select item callback
  const selectItem = useCallback(
    (id: string) => {
      const item = items.get(id);
      if (!item || item.disabled) return;
      item.onSelect?.();
      setSelectedValue(item.text);
      closeDialog?.();
    },
    [items, setSelectedValue, closeDialog],
  );

  // Global keyboard navigation within the Command container
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      const count = activeCandidateIds.length;
      if (count === 0) return;

      const move = getRovingKeyMove(e.key, { orientation: "vertical" });
      if (move) {
        // Do not hijack Home/End when the search input holds text — that would
        // break caret movement. Jump to list bounds only for an empty query.
        if (move.type === "home" || move.type === "end") {
          const target = e.target as HTMLElement | null;
          const isInputWithText =
            !!target && target.tagName === "INPUT" && (target as HTMLInputElement).value.length > 0;
          if (isInputWithText) {
            return;
          }
        }
        e.preventDefault();
        const current = activeIndexRef.current;
        const next =
          move.type === "delta"
            ? (current + move.delta + count) % count
            : move.type === "home"
              ? 0
              : count - 1;
        activeIndexRef.current = next;
        setActiveIndex(next);
        setKeyboardNavVersion((version) => version + 1);
        return;
      }

      if (e.key === KEYS.Enter) {
        // Let interactive descendants (e.g. the clear-search button) handle
        // Enter themselves instead of selecting the active item.
        const target = e.target as HTMLElement | null;
        if (target && target.tagName === "BUTTON") return;
        e.preventDefault();
        const currentId = activeCandidateIds[activeIndexRef.current];
        if (currentId) {
          selectItem(currentId);
        }
      }
    },
    [activeCandidateIds, selectItem],
  );

  const contextValue = useMemo(
    () => ({
      query,
      setQuery,
      activeIndex,
      setActiveIndex,
      keyboardNavVersion,
      density,
      registerItem,
      registerNode,
      filteredItemIds,
      orderedItemIds: activeCandidateIds,
      orderedIndexMap,
      selectedValue,
      selectItem,
      inputRef,
      listId,
      lastPointerRef,
      dataRows,
      loading,
      loadingLabel,
    }),
    [
      query,
      activeIndex,
      keyboardNavVersion,
      density,
      registerItem,
      registerNode,
      filteredItemIds,
      activeCandidateIds,
      orderedIndexMap,
      selectedValue,
      selectItem,
      listId,
      dataRows,
      loading,
      loadingLabel,
    ],
  );

  return (
    <CommandContext value={contextValue}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Command root handles keyboard navigation across input and list */}
      <div
        className={cn("shin-command", className)}
        data-density={density}
        {...restProps}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {children}
      </div>
    </CommandContext>
  );
}

/**
 * ShinUI CommandInput.
 * Search input header with search icon and clear trigger.
 */
export function CommandInput({
  className,
  placeholder = "Type a command or search...",
  onValueChange,
  autoFocus,
  clearLabel = "Clear search query",
  ref: forwardedRef,
  ...props
}: CommandInputProps) {
  const { query, setQuery, inputRef, listId, orderedItemIds, activeIndex } = useCommandContext();
  const inDialog = use(CommandDialogContext);
  const shouldAutofocus = autoFocus ?? inDialog;
  const mergedRef = useMemo(
    () => mergeRefs<HTMLInputElement>(inputRef, forwardedRef),
    [inputRef, forwardedRef],
  );

  // Virtual focus: the input keeps DOM focus and announces the active option.
  const activeItemId = orderedItemIds[activeIndex];

  return (
    <div className="shin-command-input-wrapper">
      <svg
        className="shin-command-search-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        ref={mergedRef}
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeItemId}
        className={cn("shin-command-input", className)}
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          onValueChange?.(val);
        }}
        // biome-ignore lint/a11y/noAutofocus: CommandDialog input needs autofocus when the palette opens
        autoFocus={shouldAutofocus}
        data-autofocus={shouldAutofocus ? "true" : undefined}
        {...props}
      />
      {query.length > 0 && (
        <button
          type="button"
          className="shin-command-clear-button shin-touch-target"
          aria-label={clearLabel}
          onClick={() => {
            setQuery("");
            onValueChange?.("");
            inputRef.current?.focus();
          }}
        >
          <CloseIcon width={10} height={10} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

/**
 * ShinUI CommandEmpty.
 * Rendered when no registered items match search criteria.
 */
export function CommandEmpty({
  className,
  children = "No results found.",
  ...props
}: CommandEmptyProps) {
  const { filteredItemIds, loading, query } = useCommandContext();
  const [settled, setSettled] = useState(false);

  // Wait one effect cycle on mount so compound CommandItems can register before
  // declaring the list empty (avoids Frame 1 flash & spurious SR announcement).
  useEffect(() => {
    setSettled(true);
  }, []);

  if (loading || filteredItemIds.size > 0 || (!settled && query.length === 0)) return null;

  return (
    <div
      className={cn("shin-command-empty", className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * ShinUI CommandGroup.
 * Container for categorizing related command items with a header.
 */
export function CommandGroup({ heading, className, children, ...props }: CommandGroupProps) {
  const headingId = useId();
  return (
    // biome-ignore lint/a11y/useSemanticElements: ARIA group pattern for command menu
    <div
      className={cn("shin-command-group", className)}
      role="group"
      aria-labelledby={heading ? headingId : undefined}
      {...props}
    >
      {heading && (
        <div id={headingId} className="shin-command-group-heading">
          {heading}
        </div>
      )}
      <div className="shin-command-group-items">{children}</div>
    </div>
  );
}

/**
 * ShinUI CommandSeparator.
 * Visual separator line between command groups.
 */
export function CommandSeparator({ className, ...props }: CommandSeparatorProps) {
  return <MenuSeparatorBase role="presentation" className={className} {...props} />;
}
