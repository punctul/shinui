"use client";

import { useRovingRegistry } from "@punctul/primitives/a11y";
import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { describedBy, getNodeText } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  Children,
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";
import { FieldError, FieldHelper, useField } from "../utils/field";
import { ChevronDownIcon, CloseIcon } from "../utils/icons";
import { MenuSeparatorBase } from "../utils/menu-core";
import { OptionGroup, OptionLabel } from "../utils/OptionGroup";
import { renderHasOwnChildren } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import { SelectContext, useSelectContext } from "./SelectContext";
import { SelectItem } from "./SelectItem";
import type {
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectTriggerRenderProps,
  SelectValueProps,
} from "./types";

/**
 * Walks the Select subtree to collect `value -> label` pairs statically.
 * `SelectValue` must be able to show the label of a controlled value before the
 * dropdown has ever mounted its items.
 */
function collectItemLabels(children: ReactNode, map: Map<string, string>): void {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;

    if (child.type === SelectItem) {
      const props = child.props as SelectItemProps;
      const text = props.label ?? getNodeText(props.children);
      if (text) {
        map.set(props.value, text);
      }
    }

    const nested = (child.props as { children?: ReactNode }).children;
    if (nested !== undefined) {
      collectItemLabels(nested, map);
    }
  });
}

/**
 * ShinUI Custom Floating Select Root.
 * Combines anchored floating coordinates, roving focus keyboard navigation,
 * and controlled/uncontrolled state.
 */
export function Select(props: SelectProps) {
  // `undefined` is a valid controlled value (no selection), so detect the prop
  // itself instead of relying on `value !== undefined`.
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    value: controlledValue,
    defaultValue,
    onValueChange,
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
    emptyContent,
    id: triggerId,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    "aria-labelledby": ariaLabelledBy,
    "aria-required": ariaRequired,
    "aria-errormessage": ariaErrormessage,
    name,
    placement = "bottom-start",
    strategy = "absolute",
    getOptionLabel,
    children,
  } = props;
  const effectiveHelper = description ?? helperText;
  const { fieldId, errorId, helperId, isInvalid, getDescribedBy } = useField({
    id: triggerId,
    prefix: "select",
    error,
    helperText: effectiveHelper,
    ariaInvalid,
    ariaDescribedBy,
  });
  const labelId = label ? `${fieldId}-label` : undefined;
  const resolvedAriaDescribedBy = getDescribedBy();
  const resolvedAriaLabelledBy = describedBy(ariaLabelledBy, labelId);

  const [value, setValue] = useControllableState({
    value: controlledValue,
    defaultValue,
    onChange: onValueChange,
    isControlled: isValueControlled,
  });

  const [open, setOpen] = useControllableState({
    value: controlledOpen,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    isControlled: isOpenControlled,
  });

  const resetAnchorRef = useRef<HTMLInputElement | null>(null);
  useFormReset(
    resetAnchorRef,
    () => {
      if (isValueControlled) return;
      if (defaultValue !== undefined) {
        setValue(defaultValue);
      } else if (value !== undefined && value !== "") {
        setValue("");
      }
    },
    !isValueControlled,
  );

  // Labels survive item unmount so a closed trigger can still render the
  // selected label instead of its raw value. The registry is ref-based: item
  // registration must not re-render every sibling item.
  const runtimeLabelsRef = useRef(new Map<string, string>());
  const labelVersionRef = useRef(0);
  const labelListenersRef = useRef(new Set<() => void>());
  // Latest value for unmount cleanups so they read the current selection.
  const valueRef = useRef(value);
  valueRef.current = value;
  // Latest getOptionLabel without rebuilding contextValue on every render.
  const getOptionLabelRef = useRef(getOptionLabel);
  getOptionLabelRef.current = getOptionLabel;

  const notifyLabels = useCallback(() => {
    labelVersionRef.current += 1;
    for (const listener of labelListenersRef.current) listener();
  }, []);

  const registerItem = useCallback(
    (val: string, label: string) => {
      if (runtimeLabelsRef.current.get(val) !== label) {
        runtimeLabelsRef.current.set(val, label);
        notifyLabels();
      }
      return () => {
        if (runtimeLabelsRef.current.get(val) === label && val !== valueRef.current) {
          runtimeLabelsRef.current.delete(val);
          notifyLabels();
        }
      };
    },
    [notifyLabels],
  );

  const subscribeLabels = useCallback((listener: () => void) => {
    labelListenersRef.current.add(listener);
    return () => {
      labelListenersRef.current.delete(listener);
    };
  }, []);

  const getLabelVersion = useCallback(() => labelVersionRef.current, []);

  // Static labels let a controlled value render its label before the dropdown
  // has ever mounted; runtime registrations (dynamic item content) win.
  const staticLabels = useMemo(() => {
    const map = new Map<string, string>();
    collectItemLabels(children, map);
    return map;
  }, [children]);

  const getLabel = useCallback(
    (val: string) =>
      getOptionLabelRef.current?.(val) ??
      runtimeLabelsRef.current.get(val) ??
      staticLabels.get(val) ??
      val,
    [staticLabels],
  );

  const baseId = useId();
  const selectId = `shin-select-${baseId}`;
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLElement | null>(null);
  // Shared id-based roving registry (built on useRovingFocus) with typeahead.
  const roving = useRovingRegistry("vertical", true, { typeahead: true });
  const pendingFocusRef = useRef<"first" | "last" | null>(null);

  const contextValue = useMemo(
    () => ({
      value,
      setValue,
      open: !!open,
      setOpen,
      density,
      variant,
      disabled,
      triggerId: fieldId,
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
      emptyContent,
      triggerRef,
      contentRef,
      selectId,
      placement,
      strategy,
      registerItem,
      getLabel,
      subscribeLabels,
      getLabelVersion,
      roving,
      pendingFocus: pendingFocusRef,
    }),
    [
      value,
      setValue,
      open,
      setOpen,
      density,
      variant,
      disabled,
      fieldId,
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
      emptyContent,
      selectId,
      placement,
      strategy,
      registerItem,
      getLabel,
      subscribeLabels,
      getLabelVersion,
      roving,
    ],
  );

  const hasField = Boolean(label || error || effectiveHelper);

  return (
    <SelectContext value={contextValue}>
      {hasField ? (
        <div className="shin-select-field" data-invalid={isInvalid ? "true" : undefined}>
          {label && (
            <label id={labelId} htmlFor={fieldId} className="shin-field-label">
              {label}
              {required && (
                <span className="shin-field-required" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {children}
          {error ? (
            <FieldError id={errorId}>{error}</FieldError>
          ) : effectiveHelper ? (
            <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>
          ) : null}
        </div>
      ) : (
        children
      )}
      {/* Always mounted so `useFormReset` can find the owning form without `name`. */}
      <input
        ref={resetAnchorRef}
        type="hidden"
        name={name}
        value={value ?? ""}
        disabled={disabled || undefined}
      />
    </SelectContext>
  );
}

/**
 * ShinUI SelectTrigger.
 * Button that toggles the select dropdown and displays current value.
 */
export function SelectTrigger({
  render,
  className,
  disabled: itemDisabled,
  onClick,
  ref: forwardedRef,
  children,
  ...props
}: SelectTriggerProps) {
  const {
    value,
    setValue,
    open,
    setOpen,
    disabled: groupDisabled,
    triggerId,
    required: groupRequired,
    isInvalid: groupInvalid,
    ariaDescribedBy: groupDescribedBy,
    ariaLabelledBy: groupAriaLabelledBy,
    ariaRequired: groupAriaRequired,
    ariaErrormessage: groupErrormessage,
    clearable,
    clearLabel = "Clear selection",
    loading,
    triggerRef,
    selectId,
    density,
    variant,
    pendingFocus,
  } = useSelectContext();
  const isDisabled = groupDisabled || itemDisabled;
  const triggerInvalid =
    props["aria-invalid"] === true || props["aria-invalid"] === "true" || groupInvalid;
  const mergedDescribedBy = describedBy(props["aria-describedby"], groupDescribedBy);
  const resolvedAriaRequired =
    props["aria-required"] ?? groupAriaRequired ?? (groupRequired ? "true" : undefined);
  const resolvedErrormessage = props["aria-errormessage"] ?? groupErrormessage;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    setOpen((prev) => !prev);
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || isDisabled || open) return;
    if (event.key !== KEYS.ArrowDown && event.key !== KEYS.ArrowUp) return;
    event.preventDefault();
    pendingFocus.current = event.key === KEYS.ArrowUp ? "last" : "first";
    setOpen(true);
  };

  const setTriggerRef = useCallback(
    (element: HTMLButtonElement | null) => {
      triggerRef.current = element;
    },
    [triggerRef],
  );
  const mergedTriggerRef = useMergedRefs(forwardedRef, setTriggerRef);

  const hasExplicitChildren = children !== undefined && children !== null;
  const content = (
    <>
      {children ?? <SelectValue />}
      <span className="shin-select-chevron" aria-hidden="true">
        <ChevronDownIcon />
      </span>
    </>
  );
  const triggerContent = !hasExplicitChildren && renderHasOwnChildren(render) ? undefined : content;

  const triggerProps: SelectTriggerRenderProps = {
    ...props,
    id: props.id ?? triggerId,
    ref: mergedTriggerRef,
    type: "button",
    role: "combobox",
    "aria-haspopup": "listbox",
    "aria-expanded": open,
    "aria-controls": open ? `${selectId}-content` : undefined,
    "aria-invalid": triggerInvalid ? "true" : props["aria-invalid"],
    "aria-describedby": mergedDescribedBy,
    "aria-labelledby": describedBy(props["aria-labelledby"], groupAriaLabelledBy),
    "aria-required": resolvedAriaRequired,
    "aria-errormessage": resolvedErrormessage,
    "aria-busy": loading ? "true" : undefined,
    disabled: isDisabled || undefined,
    "data-state": open ? "open" : "closed",
    "data-disabled": isDisabled ? "true" : undefined,
    "data-invalid": triggerInvalid ? "true" : undefined,
    "data-density": density,
    "data-variant": variant,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    className,
    children: triggerContent,
  };

  const trigger = renderTrigger(render, triggerProps, triggerContent, "button", {
    className: "shin-select-trigger shin-control",
  });

  if (!clearable) return trigger;

  const showClear = !isDisabled && value !== undefined && value !== "";
  return (
    <div className="shin-select-control" data-has-clear={showClear ? "true" : undefined}>
      {trigger}
      {showClear && (
        <button
          type="button"
          className="shin-select-clear shin-touch-target"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={() => {
            setValue("");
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
 * ShinUI SelectValue.
 * Text label representing the selected item or placeholder.
 */
export function SelectValue({ placeholder = "Select an option...", className }: SelectValueProps) {
  const { value, getLabel, subscribeLabels, getLabelVersion } = useSelectContext();
  // Only the trigger needs to react to label registrations; items stay put.
  useSyncExternalStore(subscribeLabels, getLabelVersion, () => 0);
  const isPlaceholder = value === undefined || value === "";
  const displayText = isPlaceholder ? placeholder : getLabel(value);

  return (
    <span
      className={cn("shin-select-value", isPlaceholder && "shin-select-placeholder", className)}
    >
      {displayText}
    </span>
  );
}

export function SelectGroup({ className, ...props }: SelectGroupProps) {
  return <OptionGroup groupClassName="shin-select-group" className={className} {...props} />;
}

export function SelectLabel({ className, ...props }: SelectLabelProps) {
  return <OptionLabel labelClassName="shin-select-group-label" className={className} {...props} />;
}

export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <MenuSeparatorBase role="presentation" className={className} {...props} />;
}
