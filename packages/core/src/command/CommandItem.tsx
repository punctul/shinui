"use client";

import { composeEventHandlers, getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect, useId, useMemo, useRef } from "react";
import { useCommandContext } from "./CommandContext";
import type { CommandItemProps, CommandShortcutProps } from "./types";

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
  onMouseDown,
  onPointerMove,
  ref: forwardedRef,
  ...props
}: CommandItemProps) {
  const id = useId();
  const itemId = `shin-command-item-${id}`;
  const {
    registerItem,
    registerNode,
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

  // The item is hidden until registered, so its node only exists after the
  // first render; attach it to the collection to keep DOM keyboard order.
  useEffect(() => {
    if (!isVisible) return;
    registerNode(itemId, nodeRef.current);
  }, [isVisible, registerNode, itemId]);

  if (!isVisible) return null;

  const currentIndexInOrdered = orderedIndexMap.get(itemId) ?? -1;
  const isActive = currentIndexInOrdered !== -1 && currentIndexInOrdered === activeIndex;
  const isSelected = selectedValue !== undefined && selectedValue === itemText;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard selection is handled centrally in Command root
    // biome-ignore lint/a11y/useFocusableInteractive: Managed virtual focus via aria-activedescendant on input
    <div
      {...props}
      id={itemId}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled}
      data-active={isActive ? "true" : undefined}
      data-selected={isSelected ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      className={cn("shin-command-item", "shin-option-item", className)}
      onMouseDown={composeEventHandlers(onMouseDown, (e) => {
        e.preventDefault();
      })}
      onClick={
        disabled
          ? undefined
          : composeEventHandlers(onClick, () => {
              // Route clicks through the shared selection path so controlled value
              // and closeOnSelect behave identically to keyboard selection.
              selectItem(itemId);
            })
      }
      onPointerMove={composeEventHandlers(onPointerMove, (e) => {
        if (disabled || currentIndexInOrdered === -1) return;
        const prev = lastPointerRef?.current;
        if (prev && prev.x === e.clientX && prev.y === e.clientY) return;
        if (lastPointerRef) {
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
        }
        setActiveIndex(currentIndexInOrdered);
      })}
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
