"use client";

import { useMergedRefs, useVirtualList } from "@punctul/primitives/performance";
import { useMediaQuery } from "@punctul/primitives/sensors";
import { cn } from "@punctul/shared/style";
import { memo, type RefObject, useEffect, useMemo, useRef } from "react";
import { useCommandContext } from "./CommandContext";
import { CommandShortcut } from "./CommandItem";
import type { CommandDataRow, CommandListProps } from "./types";

const CommandDataItemRow = memo(function CommandDataItemRow({
  row,
  isActive,
  isSelected,
  currentIndex,
  lastPointerRef,
  setActiveIndex,
  selectItem,
  renderItem,
}: {
  row: CommandDataRow;
  isActive: boolean;
  isSelected: boolean;
  currentIndex: number;
  lastPointerRef: RefObject<{ x: number; y: number } | null> | undefined;
  setActiveIndex: (index: number) => void;
  selectItem: (id: string) => void;
  renderItem: CommandListProps["renderItem"];
}) {
  const item = row.item;
  const itemId = row.itemId;
  if (!item || !itemId) return null;

  const disabled = Boolean(item.disabled);
  const content = renderItem ? (
    renderItem(item, { active: isActive, selected: isSelected })
  ) : (
    <>
      <span>{item.label ?? item.value}</span>
      {item.shortcut !== undefined && <CommandShortcut>{item.shortcut}</CommandShortcut>}
    </>
  );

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
      className="shin-command-item shin-option-item"
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        if (!disabled) selectItem(itemId);
      }}
      onPointerMove={(event) => {
        if (disabled || currentIndex === -1) return;
        const prev = lastPointerRef?.current;
        if (prev && prev.x === event.clientX && prev.y === event.clientY) return;
        if (lastPointerRef) {
          lastPointerRef.current = { x: event.clientX, y: event.clientY };
        }
        setActiveIndex(currentIndex);
      }}
    >
      {content}
    </div>
  );
});

/**
 * ShinUI CommandList.
 * Scrollable container for command items and groups. Data-driven results from
 * `Command.items` / `onSearch` render here and can be virtualized.
 */
export function CommandList({
  className,
  children,
  virtualized = false,
  itemHeight,
  renderItem,
  ref: forwardedRef,
  ...props
}: CommandListProps) {
  const {
    listId,
    dataRows,
    loading,
    loadingLabel,
    orderedItemIds,
    orderedIndexMap,
    selectedValue,
    lastPointerRef,
    activeIndex,
    setActiveIndex,
    selectItem,
    keyboardNavVersion,
    query,
  } = useCommandContext();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs<HTMLDivElement>(forwardedRef, containerRef);
  const isCoarsePointer = useMediaQuery("(pointer: coarse)");
  const defaultItemHeight = isCoarsePointer ? 44 : 36;
  const safeItemHeight =
    itemHeight !== undefined && Number.isFinite(itemHeight) && itemHeight > 0
      ? itemHeight
      : defaultItemHeight;
  const isVirtual = virtualized && dataRows !== null;
  const { virtualItems, totalSize, scrollToIndex } = useVirtualList({
    itemCount: isVirtual && dataRows ? dataRows.length : 0,
    itemHeight: safeItemHeight,
    containerRef,
    overscan: 4,
    resetKey: dataRows,
  });

  const activeId = orderedItemIds[activeIndex];
  const rowIndexByItemId = useMemo(() => {
    const map = new Map<string, number>();
    if (dataRows) {
      dataRows.forEach((row, index) => {
        if (row.kind === "item" && row.itemId) map.set(row.itemId, index);
      });
    }
    return map;
  }, [dataRows]);
  const activeRowIndex = activeId ? (rowIndexByItemId.get(activeId) ?? -1) : -1;
  const lastScrolledNavVersionRef = useRef(0);

  // Reset scroll to the top when search query changes so matching groups and
  // the first heading are always visible.
  const prevListQueryRef = useRef(query);
  useEffect(() => {
    if (prevListQueryRef.current === query) return;
    prevListQueryRef.current = query;
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [query]);

  // Keep the active option scrolled into view during keyboard navigation only.
  useEffect(() => {
    if (keyboardNavVersion === lastScrolledNavVersionRef.current || !activeId) return;
    lastScrolledNavVersionRef.current = keyboardNavVersion;
    const container = containerRef.current;
    if (activeIndex === 0 && container) {
      container.scrollTop = 0;
      return;
    }
    if (isVirtual && activeRowIndex >= 0) {
      scrollToIndex(activeRowIndex, { align: "auto" });
      return;
    }
    const el = document.getElementById(activeId);
    if (!container || !el) return;
    const containerRect = container.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (elRect.top < containerRect.top) {
      container.scrollTop -= containerRect.top - elRect.top;
    } else if (elRect.bottom > containerRect.bottom) {
      container.scrollTop += elRect.bottom - containerRect.bottom;
    }
  }, [activeId, activeIndex, activeRowIndex, isVirtual, scrollToIndex, keyboardNavVersion]);

  const rowContent = dataRows ? (
    isVirtual ? (
      <div className="shin-command-virtual-track" role="presentation" style={{ height: totalSize }}>
        {virtualItems.map((virtualItem) => {
          const row = dataRows[virtualItem.index];
          if (!row) return null;
          return (
            <div
              key={row.key}
              role="presentation"
              className="shin-command-virtual-row"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: virtualItem.size,
                transform: `translate3d(0, ${virtualItem.start}px, 0)`,
              }}
            >
              {row.kind === "group" ? (
                <div className="shin-command-group-heading" role="presentation">
                  {row.heading}
                </div>
              ) : (
                <CommandDataItemRow
                  row={row}
                  isActive={activeId === row.itemId}
                  isSelected={
                    selectedValue !== undefined &&
                    row.item !== undefined &&
                    selectedValue === row.item.value
                  }
                  currentIndex={row.itemId ? (orderedIndexMap.get(row.itemId) ?? -1) : -1}
                  lastPointerRef={lastPointerRef}
                  setActiveIndex={setActiveIndex}
                  selectItem={selectItem}
                  renderItem={renderItem}
                />
              )}
            </div>
          );
        })}
      </div>
    ) : (
      dataRows.map((row) =>
        row.kind === "group" ? (
          <div key={row.key} className="shin-command-group-heading" role="presentation">
            {row.heading}
          </div>
        ) : (
          <CommandDataItemRow
            key={row.key}
            row={row}
            isActive={activeId === row.itemId}
            isSelected={
              selectedValue !== undefined &&
              row.item !== undefined &&
              selectedValue === row.item.value
            }
            currentIndex={row.itemId ? (orderedIndexMap.get(row.itemId) ?? -1) : -1}
            lastPointerRef={lastPointerRef}
            setActiveIndex={setActiveIndex}
            selectItem={selectItem}
            renderItem={renderItem}
          />
        ),
      )
    )
  ) : (
    children
  );

  return (
    <div
      ref={mergedRef}
      id={listId}
      role="listbox"
      aria-busy={loading ? true : undefined}
      data-virtualized={isVirtual ? "true" : undefined}
      className={cn("shin-command-list", className)}
      tabIndex={-1}
      {...props}
    >
      {loading && (
        <div className="shin-command-loading" role="status" aria-live="polite">
          {loadingLabel ?? "Loading..."}
        </div>
      )}
      {rowContent}
      {dataRows ? children : null}
    </div>
  );
}
