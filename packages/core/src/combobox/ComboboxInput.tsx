"use client";

import { KEYS } from "@punctul/shared/constants";
import { describedBy, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useEffect, useMemo, useRef } from "react";
import { SearchIcon } from "../internal/components/icons";
import { useComboboxContext } from "./ComboboxContext";
import type { ComboboxInputProps } from "./types";

/**
 * ShinUI ComboboxInput.
 * Search filter input rendered inside ComboboxContent.
 */
export function ComboboxInput({
  className,
  placeholder = "Search options...",
  onValueChange,
  onKeyDown,
  disabled: inputDisabled,
  ref: forwardedRef,
  "aria-invalid": ownAriaInvalid,
  "aria-describedby": ownAriaDescribedBy,
  "aria-labelledby": ownAriaLabelledBy,
  "aria-required": ownAriaRequired,
  "aria-errormessage": ownAriaErrormessage,
  ...props
}: ComboboxInputProps) {
  const {
    query,
    setQuery,
    listId,
    open,
    setOpen,
    triggerRef,
    filteredValues,
    activeIndex,
    setHasInput,
    disabled,
    multiple,
    value,
    toggleValue,
    ariaLabelledBy,
    ariaDescribedBy,
    ariaRequired,
    ariaErrormessage,
    isInvalid,
    loading,
    required,
  } = useComboboxContext();
  const resolvedInvalid = ownAriaInvalid ?? (isInvalid ? "true" : undefined);
  const mergedDescribedBy = describedBy(ownAriaDescribedBy, ariaDescribedBy);
  const mergedLabelledBy = describedBy(ownAriaLabelledBy, ariaLabelledBy);
  const resolvedAriaRequired = ownAriaRequired ?? ariaRequired ?? (required ? "true" : undefined);
  const resolvedErrormessage = ownAriaErrormessage ?? ariaErrormessage;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, forwardedRef), [forwardedRef]);

  // While mounted, this input owns `role="combobox"` (see ComboboxTrigger).
  useEffect(() => {
    setHasInput(true);
    return () => setHasInput(false);
  }, [setHasInput]);

  // Focus without scrolling: until floating-ui resolves the popup coordinates,
  // the portalled surface still sits in normal flow at the end of <body>, so a
  // plain `autoFocus` makes the browser jump to the bottom of the page.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [open]);

  // Virtual focus: the input keeps DOM focus and announces the active option
  // through aria-activedescendant.
  const activeOptionId =
    open && activeIndex >= 0 && filteredValues[activeIndex] !== undefined
      ? `${listId}-option-${activeIndex}`
      : undefined;

  return (
    <div className="shin-combobox-input-wrapper">
      <SearchIcon className="shin-combobox-search-icon" />
      <input
        type="text"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={mergedLabelledBy}
        aria-invalid={resolvedInvalid}
        aria-describedby={mergedDescribedBy}
        aria-required={resolvedAriaRequired}
        aria-errormessage={resolvedErrormessage}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        aria-keyshortcuts={multiple ? "Backspace Delete" : undefined}
        aria-busy={loading ? "true" : undefined}
        className={cn("shin-combobox-input", className)}
        placeholder={placeholder}
        disabled={disabled || inputDisabled}
        value={query}
        onChange={(e) => {
          const val = e.target.value;
          setQuery(val);
          onValueChange?.(val);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented) return;
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === KEYS.Tab) {
            triggerRef.current?.focus();
            setOpen(false);
            return;
          }
          if (
            multiple &&
            (e.key === KEYS.Backspace || e.key === KEYS.Delete) &&
            query === "" &&
            Array.isArray(value) &&
            value.length > 0
          ) {
            e.preventDefault();
            toggleValue(value[value.length - 1]!);
          }
        }}
        {...props}
        ref={mergedRef}
      />
    </div>
  );
}
