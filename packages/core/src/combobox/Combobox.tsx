"use client";

import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { KEYS } from "@punctul/shared/constants";
import { describedBy, getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  createContext,
  type KeyboardEvent,
  type MouseEvent,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { MenuSeparatorBase } from "../utils/menu-core";
import { Portal } from "../utils/Portal";
import { renderHasOwnChildren } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import { ComboboxContext, useComboboxContext } from "./ComboboxContext";
import type {
  ComboboxContentProps,
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxInputProps,
  ComboboxItemProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxProps,
  ComboboxSeparatorProps,
  ComboboxTriggerProps,
  ComboboxTriggerRenderProps,
} from "./types";
import { defaultComboboxFilter, useCombobox } from "./use-combobox";

interface ComboboxGroupContextValue {
  labelId: string;
  setHasLabel: (value: boolean) => void;
}

const ComboboxGroupLabelContext = createContext<ComboboxGroupContextValue | null>(null);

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
    density = "default",
    variant = "default",
    disabled = false,
    required,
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
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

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

  // A mounted ComboboxInput owns `role="combobox"` (it hosts the virtual focus),
  // so the trigger must drop that role to avoid two comboboxes in the a11y tree.
  const [hasInput, setHasInput] = useState(false);

  const contextValue = useMemo(
    () => ({
      value: combobox.selection.value,
      toggleValue: combobox.selection.toggleValue,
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
      ariaDescribedBy,
      ariaLabelledBy,
      ariaRequired,
      ariaErrormessage,
      triggerRef: combobox.popup.triggerRef,
      contentRef: combobox.popup.contentRef,
      comboboxId: combobox.comboboxId,
      listId: combobox.listId,
      placement,
      strategy,
      activeIndex: combobox.navigation.activeIndex,
      setActiveIndex: combobox.navigation.setActiveIndex,
      registerItem: combobox.registerItem,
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
      ariaDescribedBy,
      ariaLabelledBy,
      ariaRequired,
      ariaErrormessage,
      placement,
      strategy,
      hasInput,
    ],
  );

  return (
    <ComboboxContext value={contextValue}>
      <div
        className={cn("shin-combobox", className)}
        data-density={density}
        id={combobox.comboboxId}
      >
        {children}
        {name ? (
          multiple ? (
            (Array.isArray(combobox.selection.value) ? combobox.selection.value : []).map(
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
            )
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
    multiple,
    triggerRef,
    triggerId,
    required,
    isInvalid,
    ariaDescribedBy,
    ariaLabelledBy,
    ariaRequired,
    ariaErrormessage,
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
    open && filteredValues[activeIndex] !== undefined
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
                  className="shin-combobox-tag-remove"
                  aria-hidden="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleValue(val);
                  }}
                >
                  <svg
                    width="12"
                    height="12"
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
      <svg
        className="shin-combobox-arrow"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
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
    "aria-controls": listId,
    "aria-activedescendant": hasInput ? undefined : activeOptionId,
    "aria-invalid": triggerInvalid ? "true" : props["aria-invalid"],
    "aria-describedby": mergedDescribedBy,
    "aria-labelledby": props["aria-labelledby"] ?? ariaLabelledBy,
    "aria-required": resolvedAriaRequired,
    "aria-errormessage": resolvedErrormessage,
    "aria-keyshortcuts": multiple ? "Backspace Delete" : undefined,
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
      }
      onKeyDown?.(event);
    },
    className,
    children: triggerContent,
  };

  return renderTrigger(render, triggerProps, triggerContent, "button", {
    className: "shin-combobox-trigger shin-control",
  });
}

/**
 * ShinUI ComboboxContent.
 * Anchored floating popover panel with automatic screen collision handling and light dismiss.
 */
export function ComboboxContent({
  className,
  ref: forwardedRef,
  children,
  ...props
}: ComboboxContentProps) {
  const { open, setOpen, triggerRef, contentRef, placement, strategy, handleKeyDown, density } =
    useComboboxContext();

  const { present, surfaceRef, state } = useFloatingOverlay<HTMLDivElement>({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
    focusOut: true,
    placement,
    strategy,
    offset: 6,
    onPosition: ({ x, y, reference, content }) => {
      const referenceWidth =
        reference instanceof HTMLElement
          ? reference.offsetWidth
          : reference.getBoundingClientRect().width;
      Object.assign(content.style, {
        left: `${Math.round(x)}px`,
        top: `${Math.round(y)}px`,
        position: strategy,
        minWidth: `${referenceWidth}px`,
      });
    },
  });
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);

  if (!present) return null;

  return (
    <Portal>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: content wrapper handles keyboard events */}
      <div
        ref={mergedSurfaceRef}
        role="presentation"
        data-density={density}
        data-state={state}
        inert={!open || undefined}
        className={cn(
          "shin-combobox-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </div>
    </Portal>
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
  ...props
}: ComboboxInputProps) {
  const {
    query,
    setQuery,
    listId,
    open,
    filteredValues,
    activeIndex,
    setHasInput,
    disabled,
    multiple,
    value,
    toggleValue,
    ariaLabelledBy,
  } = useComboboxContext();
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
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Virtual focus: the input keeps DOM focus and announces the active option
  // through aria-activedescendant.
  const activeOptionId =
    open && filteredValues[activeIndex] !== undefined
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
        aria-labelledby={ariaLabelledBy}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        aria-keyshortcuts={multiple ? "Backspace Delete" : undefined}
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
  const { listId, multiple } = useComboboxContext();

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
export function ComboboxGroup({ className, children, ...props }: ComboboxGroupProps) {
  const labelId = useId();
  const [hasLabel, setHasLabel] = useState(false);
  const setHasLabelStable = useCallback((value: boolean) => setHasLabel(value), []);
  const contextValue = useMemo(
    () => ({ labelId, setHasLabel: setHasLabelStable }),
    [labelId, setHasLabelStable],
  );

  return (
    <ComboboxGroupLabelContext value={contextValue}>
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA role="group" is standard inside a custom listbox popup */}
      <div
        role="group"
        aria-labelledby={hasLabel ? labelId : undefined}
        className={cn("shin-combobox-group", className)}
        {...props}
      >
        {children}
      </div>
    </ComboboxGroupLabelContext>
  );
}

/** Caption for a ComboboxGroup; registers its presence for a valid IDREF. */
export function ComboboxLabel({ className, children, ...props }: ComboboxLabelProps) {
  const group = use(ComboboxGroupLabelContext);
  const setHasLabel = group?.setHasLabel;

  useEffect(() => {
    if (!setHasLabel) return;
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);

  return (
    <div id={group?.labelId} className={cn("shin-combobox-group-label", className)} {...props}>
      {children}
    </div>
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
  ref: forwardedRef,
  ...props
}: ComboboxItemProps) {
  const {
    value,
    toggleValue,
    multiple,
    registerItem,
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

  if (currentIndex === undefined) return null;

  const isActive = currentIndex === activeIndex;

  const isSelected = multiple
    ? Array.isArray(value) && value.includes(itemValue)
    : value === itemValue;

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
      onClick={(e) => {
        if (itemDisabled) return;
        toggleValue(itemValue);
        onClick?.(e);
      }}
      onPointerEnter={(event) => {
        // Touch taps should select, not silently move the keyboard cursor.
        if (event.pointerType !== "mouse") return;
        if (!itemDisabled && currentIndex !== -1) {
          setActiveIndex(currentIndex);
        }
      }}
    >
      <span className="shin-combobox-item-text">{children ?? itemText}</span>
      {isSelected && (
        <svg
          className="shin-combobox-check-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </div>
  );
}
