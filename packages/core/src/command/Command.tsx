"use client";

import { getRovingKeyMove, useHotkey } from "@punctul/primitives/a11y";
import { usePresence } from "@punctul/primitives/motion";
import { useControllableState, useItemCollection } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { getNodeText, mergeRefs } from "@punctul/shared/dom";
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
import { Modal, ModalContent } from "../modal";
import { MenuSeparatorBase } from "../utils/menu-core";
import { CommandContext, CommandDialogContext, useCommandContext } from "./CommandContext";
import type {
  CommandDialogProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandItemProps,
  CommandListProps,
  CommandProps,
  CommandSeparatorProps,
  CommandShortcutProps,
} from "./types";

interface ItemRegistration {
  id: string;
  text: string;
  keywords?: string[] | undefined;
  disabled?: boolean | undefined;
  onSelect?: (() => void) | undefined;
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

/**
 * ShinUI Command Root.
 * Provides command palette state, search filtering, and roving keyboard navigation.
 */
export function Command(props: CommandProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    density = "default",
    filter = defaultFilter,
    value: controlledValue,
    onValueChange,
    className,
    children,
    ...restProps
  } = props;
  const [query, setQuery] = useState("");
  const {
    items,
    orderedIds: orderedItemIds,
    registerItem: registerCollectionItem,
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

  // Compute visible items based on current search query
  const filteredItemIds = useMemo(() => {
    const visible = new Set<string>();
    for (const [id, item] of items.entries()) {
      if (filter(item.text, query, item.keywords)) {
        visible.add(id);
      }
    }
    return visible;
  }, [items, query, filter]);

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

  // Keep the active option scrolled into view during keyboard navigation.
  useEffect(() => {
    const activeId = activeCandidateIds[activeIndex];
    if (!activeId) return;
    const el = document.getElementById(activeId);
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, activeCandidateIds]);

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
    },
    [items, setSelectedValue],
  );

  // Global keyboard navigation within the Command container
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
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
      density,
      registerItem,
      filteredItemIds,
      orderedItemIds: activeCandidateIds,
      orderedIndexMap,
      selectedValue,
      selectItem,
      inputRef,
      listId,
      lastPointerRef,
    }),
    [
      query,
      activeIndex,
      density,
      registerItem,
      filteredItemIds,
      activeCandidateIds,
      orderedIndexMap,
      selectedValue,
      selectItem,
      listId,
    ],
  );

  return (
    <CommandContext value={contextValue}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Command root handles keyboard navigation across input and list */}
      <div
        className={cn("shin-command", className)}
        data-density={density}
        onKeyDown={handleKeyDown}
        {...restProps}
      >
        {children}
      </div>
    </CommandContext>
  );
}

/**
 * ShinUI CommandDialog.
 * Modal wrapper connecting Command with native HTML5 `<dialog>` and shortcut toggle (e.g. Cmd+K).
 */
export function CommandDialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  hotkey = "mod+k",
  closeOnSelect = true,
  children,
  className,
  ...props
}: CommandDialogProps) {
  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const { present, ref: dialogPresenceRef } = usePresence<HTMLDialogElement>(open);
  // Fresh session key on every open keeps <Command> mounted while exiting
  // (via usePresence) while synchronously clearing prior search state on reopen.
  const [sessionState, setSessionState] = useState({ prevOpen: open, session: 0 });
  if (open !== sessionState.prevOpen) {
    setSessionState({
      prevOpen: open,
      session: open ? sessionState.session + 1 : sessionState.session,
    });
  }

  // Bind global hotkey (Cmd+K / Ctrl+K). `enableInInputs` lets the same hotkey
  // close the palette while its input is focused. A parent may own the shortcut
  // instead (e.g. to lazy-mount this dialog), in which case `hotkey` is false.
  const hotkeyEnabled = hotkey !== false;
  useHotkey(
    hotkeyEnabled ? hotkey : "",
    () => {
      setOpen((prev) => !prev);
    },
    { enableInInputs: true, enabled: hotkeyEnabled },
  );

  return (
    <Modal open={open} onOpenChange={setOpen} variant="dialog" size="lg">
      <ModalContent
        ref={dialogPresenceRef}
        aria-label={props["aria-labelledby"] ? undefined : (props["aria-label"] ?? "Command menu")}
        className={cn("shin-command-modal", className)}
      >
        <CommandDialogContext value={true}>
          {present ? (
            <Command
              key={sessionState.session}
              {...props}
              onValueChange={(val) => {
                props.onValueChange?.(val);
                if (closeOnSelect) {
                  setOpen(false);
                }
              }}
            >
              {children}
            </Command>
          ) : null}
        </CommandDialogContext>
      </ModalContent>
    </Modal>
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
  ...props
}: CommandInputProps) {
  const { query, setQuery, inputRef, listId, orderedItemIds, activeIndex } = useCommandContext();
  const inDialog = use(CommandDialogContext);
  const shouldAutofocus = autoFocus ?? inDialog;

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
        ref={inputRef}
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
          aria-label="Clear search query"
          onClick={() => {
            setQuery("");
            onValueChange?.("");
            inputRef.current?.focus();
          }}
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

/**
 * ShinUI CommandList.
 * Scrollable container for command items and groups.
 */
export function CommandList({ className, children, ...props }: CommandListProps) {
  const { listId } = useCommandContext();

  return (
    <div
      id={listId}
      role="listbox"
      className={cn("shin-command-list", className)}
      tabIndex={-1}
      {...props}
    >
      {children}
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
  const { filteredItemIds } = useCommandContext();

  if (filteredItemIds.size > 0) return null;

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
 * ShinUI CommandItem.
 * Interactive command entry supporting keyboard selection, mouse hover, and click action.
 */
export function CommandItem({
  value,
  keywords,
  disabled = false,
  onSelect,
  className,
  children,
  onClick,
  ref: forwardedRef,
  ...props
}: CommandItemProps) {
  const id = useId();
  const itemId = `shin-command-item-${id}`;
  const {
    registerItem,
    filteredItemIds,
    orderedIndexMap,
    activeIndex,
    setActiveIndex,
    selectItem,
    selectedValue,
    lastPointerRef,
  } = useCommandContext();

  const itemText = value ?? getNodeText(children);
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(forwardedRef, nodeRef), [forwardedRef]);

  // Keep the callbacks/keywords in refs so an inline `onSelect`/`keywords` prop
  // does not re-register the item (and rebuild the items Map) every parent render.
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const keywordsRef = useRef(keywords);
  keywordsRef.current = keywords;
  const keywordsKey = keywords ? keywords.join("\u0000") : "";
  const isVisible = filteredItemIds.has(itemId);

  useEffect(() => {
    // `keywordsKey` re-registers only when keyword content changes, not when an
    // inline `keywords` array changes identity. Visibility is derived in render
    // (`filteredItemIds`), so it must not tear down the registration on every
    // keystroke — that rebuilt the whole items Map per character.
    void keywordsKey;
    return registerItem(
      itemId,
      itemText,
      keywordsRef.current,
      disabled,
      () => onSelectRef.current?.(),
      nodeRef.current,
    );
  }, [registerItem, itemId, itemText, keywordsKey, disabled]);

  if (!isVisible) return null;

  const currentIndexInOrdered = orderedIndexMap.get(itemId) ?? -1;
  const isActive = currentIndexInOrdered !== -1 && currentIndexInOrdered === activeIndex;
  const isSelected = selectedValue !== undefined && selectedValue === itemText;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard selection is handled centrally in Command root
    // biome-ignore lint/a11y/useFocusableInteractive: Managed virtual focus via aria-activedescendant on input
    <div
      id={itemId}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled}
      data-active={isActive ? "true" : undefined}
      data-selected={isSelected ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn("shin-command-item", "shin-option-item", className)}
      onClick={(e) => {
        if (disabled) return;
        // Route clicks through the shared selection path so controlled value
        // and closeOnSelect behave identically to keyboard selection.
        selectItem(itemId);
        onClick?.(e);
      }}
      onPointerMove={(e) => {
        if (disabled || currentIndexInOrdered === -1) return;
        const prev = lastPointerRef?.current;
        if (prev && prev.x === e.clientX && prev.y === e.clientY) return;
        if (lastPointerRef) {
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
        }
        setActiveIndex(currentIndexInOrdered);
      }}
      {...props}
      ref={mergedRef}
    >
      {children}
    </div>
  );
}

/**
 * ShinUI CommandShortcut.
 * Styled badge for displaying keybindings in a command item.
 */
export function CommandShortcut({ className, children, ...props }: CommandShortcutProps) {
  return (
    <span className={cn("shin-command-shortcut", className)} {...props}>
      {children}
    </span>
  );
}

/**
 * ShinUI CommandSeparator.
 * Visual separator line between command groups.
 */
export function CommandSeparator({ className, ...props }: CommandSeparatorProps) {
  return <MenuSeparatorBase role="presentation" className={className} {...props} />;
}
