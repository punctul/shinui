"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { KEYS } from "@punctul/shared/constants";
import { describedBy } from "@punctul/shared/dom";
import { type KeyboardEvent, type MouseEvent, useCallback } from "react";
import { FieldClearButton } from "../internal/components/field";
import { ChevronDownIcon, CloseIcon } from "../internal/components/icons";
import { renderHasOwnChildren } from "../internal/render/render";
import { renderTrigger } from "../internal/render/renderTrigger";
import { useComboboxContext } from "./ComboboxContext";
import type { ComboboxTriggerProps, ComboboxTriggerRenderProps } from "./types";

/**
 * ShinUI ComboboxTrigger.
 * Button that toggles the dropdown, displaying current single or multi selected values.
 */
export function ComboboxTrigger({
  render,
  className,
  placeholder = "Select an option...",
  onClick,
  onKeyDown,
  disabled: triggerDisabled,
  ref: forwardedRef,
  children,
  ...props
}: ComboboxTriggerProps) {
  const {
    open,
    setOpen,
    disabled,
    value,
    toggleValue,
    clearValue,
    multiple,
    triggerRef,
    triggerId,
    required,
    isInvalid,
    ariaDescribedBy,
    ariaLabelledBy,
    ariaRequired,
    ariaErrormessage,
    clearable,
    clearLabel = "Clear selection",
    loading,
    listId,
    density,
    variant,
    getItemLabel,
    hasInput,
    handleKeyDown,
    activeIndex,
    initialActiveRef,
    filteredValues,
  } = useComboboxContext();
  const isDisabled = triggerDisabled || disabled;
  const triggerInvalid =
    props["aria-invalid"] === true || props["aria-invalid"] === "true" || isInvalid;
  const mergedDescribedBy = describedBy(props["aria-describedby"], ariaDescribedBy);
  const resolvedAriaRequired =
    props["aria-required"] ?? ariaRequired ?? (required ? "true" : undefined);
  const resolvedErrormessage = props["aria-errormessage"] ?? ariaErrormessage;
  const activeOptionId =
    open && activeIndex >= 0 && filteredValues[activeIndex] !== undefined
      ? `${listId}-option-${activeIndex}`
      : undefined;

  const autoDisplay = (() => {
    if (multiple) {
      const arr = Array.isArray(value) ? value : [];
      if (arr.length === 0) {
        return <span className="shin-combobox-placeholder">{placeholder}</span>;
      }
      return (
        <span className="shin-combobox-tags">
          {arr.map((val) => (
            <span key={val} className="shin-combobox-tag">
              <span>{getItemLabel(val)}</span>
              {!isDisabled && (
                // Pointer-only convenience: a focusable remove control cannot be
                // nested inside the trigger <button>. Keyboard users remove the
                // last tag with Backspace/Delete and any tag from the listbox.
                <span
                  className="shin-combobox-tag-remove shin-touch-target"
                  aria-hidden="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleValue(val);
                  }}
                >
                  <CloseIcon width={12} height={12} strokeWidth={2.5} />
                </span>
              )}
            </span>
          ))}
        </span>
      );
    }

    if (!value || typeof value !== "string") {
      return <span className="shin-combobox-placeholder">{placeholder}</span>;
    }

    return <span className="shin-combobox-value">{getItemLabel(value)}</span>;
  })();

  const hasExplicitChildren = children !== undefined && children !== null;
  const content = (
    <>
      <span className="shin-combobox-trigger-text">{children ?? autoDisplay}</span>
      <ChevronDownIcon className="shin-combobox-arrow" />
    </>
  );
  const triggerContent = !hasExplicitChildren && renderHasOwnChildren(render) ? undefined : content;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    onClick?.(event);
    if (event.defaultPrevented) return;
    setOpen((prev) => !prev);
  };

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
    },
    [triggerRef],
  );
  const mergedTriggerRef = useMergedRefs(forwardedRef, setTriggerRef);

  const triggerProps: ComboboxTriggerRenderProps = {
    ...props,
    id: props.id ?? triggerId,
    ref: mergedTriggerRef,
    type: "button",
    // The input (when present) is the combobox; otherwise the trigger is.
    role: hasInput ? undefined : "combobox",
    "aria-haspopup": "listbox",
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": hasInput ? undefined : activeOptionId,
    "aria-invalid": triggerInvalid ? "true" : props["aria-invalid"],
    "aria-describedby": mergedDescribedBy,
    "aria-labelledby": describedBy(props["aria-labelledby"], ariaLabelledBy),
    "aria-required": resolvedAriaRequired,
    "aria-errormessage": resolvedErrormessage,
    "aria-keyshortcuts": multiple ? "Backspace Delete" : undefined,
    "aria-busy": loading ? "true" : undefined,
    disabled: isDisabled || undefined,
    "data-state": open ? "open" : "closed",
    "data-density": density,
    "data-variant": variant,
    "data-invalid": triggerInvalid ? "true" : undefined,
    onClick: handleClick,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (isDisabled) return;
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (
        multiple &&
        !open &&
        (event.key === KEYS.Backspace || event.key === KEYS.Delete) &&
        Array.isArray(value) &&
        value.length > 0
      ) {
        event.preventDefault();
        toggleValue(value[value.length - 1]!);
      } else if (
        event.key === KEYS.ArrowDown ||
        event.key === KEYS.ArrowUp ||
        event.key === KEYS.Enter ||
        event.key === KEYS.Space
      ) {
        event.preventDefault();
        if (!open) {
          if (event.key === KEYS.ArrowUp) initialActiveRef.current = "last";
          setOpen(true);
        } else {
          handleKeyDown(event);
        }
      } else if (
        open &&
        !hasInput &&
        (event.key === KEYS.Home ||
          event.key === KEYS.End ||
          event.key === KEYS.PageUp ||
          event.key === KEYS.PageDown)
      ) {
        handleKeyDown(event);
      }
    },
    className,
    children: triggerContent,
  };

  const trigger = renderTrigger(render, triggerProps, triggerContent, "button", {
    className: "shin-combobox-trigger shin-control",
  });

  if (!clearable) return trigger;

  const hasValue = multiple ? Array.isArray(value) && value.length > 0 : Boolean(value);
  const showClear = !isDisabled && hasValue;
  return (
    <div className="shin-combobox-control" data-has-clear={showClear ? "true" : undefined}>
      {trigger}
      {showClear && (
        <FieldClearButton
          className="shin-combobox-clear"
          label={clearLabel}
          onClear={() => {
            clearValue();
            triggerRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}
