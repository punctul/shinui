"use client";

import { composeEventHandlers, getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect, useMemo, useRef } from "react";
import { CheckIcon } from "../internal/components/icons";
import { useComboboxContext } from "./ComboboxContext";
import type { ComboboxItemProps } from "./types";

/**
 * ShinUI ComboboxItem.
 * Option inside ComboboxList.
 */
export function ComboboxItem({
  value: itemValue,
  label,
  disabled = false,
  className,
  children,
  onClick,
  onMouseDown,
  onPointerEnter,
  ref: forwardedRef,
  ...props
}: ComboboxItemProps) {
  const {
    isSelected: isValueSelected,
    toggleValue,
    registerItem,
    registerNode,
    filteredIndexMap,
    activeIndex,
    setActiveIndex,
    listId,
    disabled: groupDisabled,
  } = useComboboxContext();
  const itemDisabled = groupDisabled || disabled;

  // Explicit `label` wins; JSX/number children resolve via text extraction; an
  // icon-only item (no text) falls back to the raw value so filtering works.
  const itemText = label ?? (getNodeText(children) || itemValue);
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs<HTMLDivElement>(forwardedRef, nodeRef), [forwardedRef]);

  const currentIndex = filteredIndexMap.get(itemValue);

  // Register once per item identity. Visibility is derived in render; adding
  // it to the deps re-registered every filtered item on each keystroke and
  // rebuilt the collection Map.
  useEffect(() => {
    return registerItem(itemValue, itemText, itemDisabled, nodeRef.current);
  }, [registerItem, itemValue, itemText, itemDisabled]);

  // The option is hidden until registered, so its node only exists after the
  // first render; attach it to the collection to keep DOM keyboard order.
  const isVisible = currentIndex !== undefined;
  useEffect(() => {
    if (!isVisible) return;
    registerNode(itemValue, nodeRef.current);
  }, [isVisible, registerNode, itemValue]);

  if (currentIndex === undefined) return null;

  const isActive = currentIndex === activeIndex;

  const isSelected = isValueSelected(itemValue);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Keyboard selection handled at container
    // biome-ignore lint/a11y/useFocusableInteractive: Virtual focus handled by aria-activedescendant
    <div
      {...props}
      ref={mergedRef}
      role="option"
      id={`${listId}-option-${currentIndex}`}
      aria-selected={isSelected}
      aria-disabled={itemDisabled || undefined}
      data-active={isActive ? "true" : undefined}
      className={cn("shin-combobox-item", "shin-option-item", className)}
      onClick={
        itemDisabled ? undefined : composeEventHandlers(onClick, () => toggleValue(itemValue))
      }
      onMouseDown={composeEventHandlers(onMouseDown, (event) => {
        // Keep focus on ComboboxInput/ComboboxTrigger when selecting with the mouse.
        event.preventDefault();
      })}
      onPointerEnter={composeEventHandlers(onPointerEnter, (event) => {
        // Touch taps should select, not silently move the keyboard cursor.
        if (event.pointerType !== "mouse" || itemDisabled) return;
        setActiveIndex(currentIndex);
      })}
    >
      <span className="shin-combobox-item-text">{children ?? itemText}</span>
      {isSelected && <CheckIcon className="shin-combobox-check-icon" />}
    </div>
  );
}
