"use client";

import { KEYS } from "@punctul/shared/constants";
import { composeEventHandlers, getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect, useId, useMemo, useRef } from "react";
import { CheckIcon } from "../internal/components/icons";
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
      onClick={isDisabled ? undefined : composeEventHandlers(onClick, handleSelect)}
      onKeyDown={composeEventHandlers(onKeyDown, (event) => {
        rovingProps?.onKeyDown(event);
        if (event.key === KEYS.Enter || event.key === KEYS.Space) {
          event.preventDefault();
          handleSelect();
        }
      })}
      onFocus={composeEventHandlers(onFocus, () => rovingProps?.onFocus())}
    >
      {startSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-start">
          {startSlot}
        </span>
      )}
      <span className="shin-select-item-text">{children}</span>
      {endSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-end">{endSlot}</span>
      )}
      {isSelected && (
        <span className="shin-select-item-check" aria-hidden="true">
          <CheckIcon strokeWidth={2.5} />
        </span>
      )}
    </div>
  );
}
