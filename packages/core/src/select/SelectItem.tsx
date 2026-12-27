"use client";

import { KEYS } from "@punctul/shared/constants";
import { getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect, useId, useMemo, useRef } from "react";
import { useSelectContext } from "./SelectContext";
import type { SelectItemProps } from "./types";

/**
 * ShinUI SelectItem.
 * Individual option item inside the dropdown list.
 */
export function SelectItem({
  className,
  value: itemValue,
  label,
  disabled = false,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  onClick,
  onKeyDown,
  onFocus,
  ref: forwardedRef,
  children,
  ...props
}: SelectItemProps) {
  const {
    value,
    setValue,
    setOpen,
    registerItem: registerLabel,
    disabled: groupDisabled,
    triggerRef,
    roving,
  } = useSelectContext();
  const isSelected = value === itemValue;
  const isDisabled = groupDisabled || disabled;
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;

  const id = useId();
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const { registerItem, unregisterItem, getItemProps } = roving;

  // Explicit `label` wins; JSX/number children resolve via text extraction, so
  // rich item content still registers a display label for the trigger.
  const itemLabel = label ?? getNodeText(children);

  useEffect(() => {
    if (!itemLabel) return undefined;
    return registerLabel(itemValue, itemLabel);
  }, [itemValue, itemLabel, registerLabel]);

  useEffect(() => {
    if (isDisabled) {
      return undefined;
    }
    registerItem(id, nodeRef.current, itemLabel);
    return () => {
      unregisterItem(id);
    };
  }, [id, isDisabled, itemLabel, registerItem, unregisterItem]);

  const rovingProps = getItemProps(id);

  const mergedRef = useMemo(
    () => mergeRefs<HTMLDivElement>(forwardedRef, nodeRef, rovingProps?.ref),
    [forwardedRef, rovingProps?.ref],
  );

  const handleSelect = () => {
    if (isDisabled) return;
    setValue(itemValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div
      {...props}
      ref={mergedRef}
      role="option"
      aria-selected={isSelected}
      aria-disabled={isDisabled || undefined}
      data-selected={isSelected ? "true" : undefined}
      data-disabled={isDisabled ? "true" : undefined}
      tabIndex={rovingProps?.tabIndex ?? -1}
      className={cn("shin-select-item", "shin-option-item", className)}
      onClick={(e) => {
        handleSelect();
        onClick?.(e);
      }}
      onKeyDown={(e) => {
        rovingProps?.onKeyDown(e);
        if (e.key === KEYS.Enter || e.key === KEYS.Space) {
          e.preventDefault();
          handleSelect();
        }
        onKeyDown?.(e);
      }}
      onFocus={(event) => {
        rovingProps?.onFocus();
        onFocus?.(event);
      }}
    >
      {leadingSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-left">
          {leadingSlot}
        </span>
      )}
      <span className="shin-select-item-text">{children}</span>
      {trailingSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-right">
          {trailingSlot}
        </span>
      )}
      {isSelected && (
        <span className="shin-select-item-check" aria-hidden="true">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      )}
    </div>
  );
}
