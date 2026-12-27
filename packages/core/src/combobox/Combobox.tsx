"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { KEYS } from "@punctul/shared/constants";
import { describedBy, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { FieldError, FieldHelper, useField } from "../utils/field";
import { ChevronDownIcon, CloseIcon } from "../utils/icons";
import { MenuSeparatorBase } from "../utils/menu-core";
import { OptionGroup, OptionLabel } from "../utils/OptionGroup";
import { renderHasOwnChildren } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import { ComboboxContext, useComboboxContext } from "./ComboboxContext";
import type {
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxInputProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxProps,
  ComboboxSeparatorProps,
  ComboboxTriggerProps,
  ComboboxTriggerRenderProps,
} from "./types";
import { defaultComboboxFilter, useCombobox } from "./use-combobox";

/**
 * ShinUI Combobox Root.
 * Provides searchable select & multi-select state with anchored floating popover.
 */
export function Combobox(props: ComboboxProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    value: controlledValue,
    defaultValue,
    onValueChange,
    multiple = false,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    density,
    variant = "default",
    disabled = false,
    required,
    label,
    description,
    error,
    helperText,
    clearable = false,
    clearLabel = "Clear selection",
    loading = false,
    loadingContent = "Loading…",
    errorContent,
    id: triggerId,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    "aria-labelledby": ariaLabelledBy,
    "aria-required": ariaRequired,
    "aria-errormessage": ariaErrormessage,
    name,
    placement = "bottom-start",
    strategy = "absolute",
    filter = defaultComboboxFilter,
    resetSearchOnClose = true,
    getOptionLabel,
    className,
    children,
  } = props;

  const combobox = useCombobox({
    value: controlledValue,
    defaultValue,
    onValueChange,
    multiple,
    open: controlledOpen,
    defaultOpen,
    onOpenChange,
    filter,
    disabled,
    resetSearchOnClose,
    getOptionLabel,
    isValueControlled,
    isOpenControlled,
  });

  const effectiveHelper = description ?? helperText;
  const { errorId, helperId, isInvalid, getDescribedBy } = useField({
    id: combobox.comboboxId,
    prefix: "combobox",
    error,
    helperText: effectiveHelper,
    ariaInvalid,
    ariaDescribedBy,
  });
  const labelId = label ? `${combobox.comboboxId}-label` : undefined;
  const hasMultipleSelection =
    multiple && Array.isArray(combobox.selection.value) && combobox.selection.value.length > 0;
  const hintId = hasMultipleSelection ? `${combobox.comboboxId}-hint` : undefined;
  const resolvedAriaDescribedBy = getDescribedBy(hintId);
  const resolvedAriaLabelledBy = describedBy(ariaLabelledBy, labelId);

  const rootRef = useRef<HTMLDivElement | null>(null);
  useFormReset(
    rootRef,
    () => {
      if (isValueControlled) return;
      combobox.selection.setValue(
        defaultValue !== undefined ? defaultValue : multiple ? [] : undefined,
      );
      combobox.input.setQuery("");
    },
    !isValueControlled,
  );

  // A mounted ComboboxInput owns `role="combobox"` (it hosts the virtual focus),
  // so the trigger must drop that role to avoid two comboboxes in the a11y tree.
  const [hasInput, setHasInput] = useState(false);

  const contextValue = useMemo(
    () => ({
      value: combobox.selection.value,
      isSelected: combobox.selection.isSelected,
      toggleValue: combobox.selection.toggleValue,
      clearValue: combobox.selection.clearValue,
      open: combobox.popup.open,
      setOpen: combobox.popup.setOpen,
      multiple: combobox.multiple,
      query: combobox.input.query,
      setQuery: combobox.input.setQuery,
      density,
      variant,
      disabled,
      triggerId,
      required,
      isInvalid,
      ariaDescribedBy: resolvedAriaDescribedBy,
      ariaLabelledBy: resolvedAriaLabelledBy,
      ariaRequired,
      ariaErrormessage,
      clearable,
      clearLabel,
      loading,
      loadingContent,
      errorContent,
      triggerRef: combobox.popup.triggerRef,
      contentRef: combobox.popup.contentRef,
      comboboxId: combobox.comboboxId,
      listId: combobox.listId,
      placement,
      strategy,
      activeIndex: combobox.navigation.activeIndex,
      setActiveIndex: combobox.navigation.setActiveIndex,
      registerItem: combobox.registerItem,
      registerNode: combobox.registerNode,
      filteredValues: combobox.filteredValues,
      filteredIndexMap: combobox.filteredIndexMap,
      handleKeyDown: combobox.navigation.handleKeyDown,
      getItemLabel: combobox.getItemLabel,
      hasInput,
      setHasInput,
    }),
    [
      combobox,
      density,
      variant,
      disabled,
      triggerId,
      required,
      isInvalid,
      resolvedAriaDescribedBy,
      resolvedAriaLabelledBy,
      ariaRequired,
      ariaErrormessage,
      clearable,
      clearLabel,
      loading,
      loadingContent,
      errorContent,
      placement,
      strategy,
      hasInput,
    ],
  );

  const hasField = Boolean(label || error || effectiveHelper);
  const root = (
    <div
      ref={rootRef}
      className={cn("shin-combobox", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
      id={combobox.comboboxId}
    >
      {children}
      {hintId && (
        <span id={hintId} className="shin-sr-text">
          Press Backspace or Delete to remove the last selected value.
        </span>
      )}
      {name ? (
        multiple ? (
          (Array.isArray(combobox.selection.value) ? combobox.selection.value : []).map((entry) => (
            <input
              key={entry}
              type="hidden"
              name={name}
              value={entry}
              data-shin-value-type="array"
              disabled={disabled || undefined}
            />
          ))
        ) : (
          <input
            type="hidden"
            name={name}
            value={typeof combobox.selection.value === "string" ? combobox.selection.value : ""}
            disabled={disabled || undefined}
          />
        )
      ) : null}
    </div>
  );

  return (
    <ComboboxContext value={contextValue}>
      {hasField ? (
        <div className="shin-combobox-field" data-invalid={isInvalid ? "true" : undefined}>
          {label && (
            <span id={labelId} className="shin-field-label">
              {label}
              {required && (
                <span className="shin-field-required" aria-hidden="true">
                  *
                </span>
              )}
            </span>
          )}
          {root}
          {error ? (
            <FieldError id={errorId}>{error}</FieldError>
          ) : effectiveHelper ? (
            <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>
          ) : null}
        </div>
      ) : (
        root
      )}
    </ComboboxContext>
  );
}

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
    setOpen((prev) => !prev);
    onClick?.(event);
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
      onKeyDown?.(event);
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
        <button
          type="button"
          className="shin-combobox-clear shin-touch-target"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={() => {
            clearValue();
            triggerRef.current?.focus();
          }}
        >
          <CloseIcon width={10} height={10} strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}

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

  // Keep the keyboard-active option inside the popup's scroll viewport.
  useEffect(() => {
    if (!open || !activeOptionId) return;
    document.getElementById(activeOptionId)?.scrollIntoView?.({ block: "nearest" });
  }, [activeOptionId, open]);

  return (
    <div className="shin-combobox-input-wrapper">
      <svg
        className="shin-combobox-search-icon"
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
        type="text"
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
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (!e.defaultPrevented && e.key === KEYS.Tab) {
            triggerRef.current?.focus();
            setOpen(false);
            return;
          }
          if (
            !e.defaultPrevented &&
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

/**
 * ShinUI ComboboxList.
 * Scrollable list container for combobox options.
 */
export function ComboboxList({ className, children, ...props }: ComboboxListProps) {
  const {
    listId,
    multiple,
    loading,
    loadingContent = "Loading…",
    errorContent,
  } = useComboboxContext();
  const hasError = !loading && errorContent != null;
  const showState = Boolean(loading || hasError);

  if (showState) {
    return (
      <div
        id={listId}
        aria-busy={loading ? "true" : undefined}
        className={cn("shin-combobox-list", className)}
        tabIndex={-1}
        {...props}
      >
        {loading ? (
          <div className="shin-combobox-state" role="status" aria-live="polite" aria-busy="true">
            {loadingContent}
          </div>
        ) : (
          <div className="shin-combobox-state" role="alert">
            {errorContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      id={listId}
      role="listbox"
      aria-multiselectable={multiple || undefined}
      className={cn("shin-combobox-list", className)}
      tabIndex={-1}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * ShinUI ComboboxGroup.
 * Groups related options with an optional visible label. Groups whose items are
 * all filtered out collapse via CSS so they cannot leave empty headings.
 */
export function ComboboxGroup({ className, ...props }: ComboboxGroupProps) {
  return <OptionGroup groupClassName="shin-combobox-group" className={className} {...props} />;
}

/** Caption for a ComboboxGroup; registers its presence for a valid IDREF. */
export function ComboboxLabel({ className, ...props }: ComboboxLabelProps) {
  return (
    <OptionLabel labelClassName="shin-combobox-group-label" className={className} {...props} />
  );
}

/** Visual separator between option groups. */
export function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  return <MenuSeparatorBase role="presentation" className={className} {...props} />;
}

/**
 * ShinUI ComboboxEmpty.
 * Displayed when filtering produces no results.
 */
export function ComboboxEmpty({
  className,
  children = "No options found.",
  ...props
}: ComboboxEmptyProps) {
  const { filteredValues } = useComboboxContext();

  if (filteredValues.length > 0) return null;

  return (
    <div className={cn("shin-combobox-empty", className)} role="presentation" {...props}>
      {children}
    </div>
  );
}
