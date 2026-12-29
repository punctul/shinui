"use client";

import { useFormReset } from "@punctul/primitives/form";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { type ComponentProps, useEffect, useMemo, useRef, useState } from "react";
import { FieldShell, useField } from "../internal/components/field";
import { OptionGroup, OptionLabel } from "../internal/components/OptionGroup";
import { MenuSeparatorBase } from "../internal/menu/menu-core";
import { ComboboxContext, useComboboxContext } from "./ComboboxContext";
import type {
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxProps,
  ComboboxSeparatorProps,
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
    clearable = false,
    clearLabel = "Clear selection",
    removeHint = "Press Backspace or Delete to remove the last selected value.",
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

  const { errorId, helperId, isInvalid, getDescribedBy } = useField({
    id: combobox.comboboxId,
    prefix: "combobox",
    error,
    description,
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
      initialActiveRef: combobox.navigation.initialActiveRef,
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

  const hasField = Boolean(label || error || description);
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
          {removeHint}
        </span>
      )}
      {name ? (
        multiple ? (
          <>
            {required && !combobox.selection.value?.length ? (
              // Nothing to submit, but the form still has to know it is missing.
              <input
                type="hidden"
                data-shin-name={name}
                data-shin-required
                disabled={disabled || undefined}
              />
            ) : null}
            {(Array.isArray(combobox.selection.value) ? combobox.selection.value : []).map(
              (entry) => (
                <input
                  key={entry}
                  type="hidden"
                  name={name}
                  value={entry}
                  data-shin-value-type="array"
                  disabled={disabled || undefined}
                />
              ),
            )}
          </>
        ) : (
          <input
            type="hidden"
            name={name}
            value={typeof combobox.selection.value === "string" ? combobox.selection.value : ""}
            data-shin-required={required || undefined}
            disabled={disabled || undefined}
          />
        )
      ) : null}
    </div>
  );

  return (
    <ComboboxContext value={contextValue}>
      {hasField ? (
        <FieldShell
          className="shin-combobox-field"
          id={labelId}
          label={label}
          required={required}
          isInvalid={isInvalid}
          error={error}
          errorId={errorId}
          description={description}
          helperId={helperId}
        >
          {root}
        </FieldShell>
      ) : (
        root
      )}
    </ComboboxContext>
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
    filteredValues,
  } = useComboboxContext();
  const hasError = !loading && errorContent != null;
  // A listbox may only own options, so it drops the role while it shows `ComboboxEmpty`.
  const hasOptions = filteredValues.length > 0;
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
          <div
            className="shin-option-state shin-combobox-state"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            {loadingContent}
          </div>
        ) : (
          <div className="shin-option-state shin-combobox-state" role="alert">
            {errorContent}
          </div>
        )}
      </div>
    );
  }

  // A listbox must own options, so the empty state is exposed as plain content.
  const listboxProps: ComponentProps<"div"> = hasOptions
    ? { role: "listbox", "aria-multiselectable": multiple || undefined }
    : {};

  return (
    <div
      id={listId}
      {...listboxProps}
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
  const { filteredValues, query, loading, errorContent } = useComboboxContext();
  const [settled, setSettled] = useState(false);

  // Items register one effect cycle after mount; until then the list only looks empty.
  useEffect(() => {
    setSettled(true);
  }, []);

  if (
    loading ||
    errorContent != null ||
    filteredValues.length > 0 ||
    (!settled && query.length === 0)
  )
    return null;

  return (
    <div
      className={cn("shin-combobox-empty", className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      {children}
    </div>
  );
}
