"use client";

import { useRovingRegistry } from "@punctul/primitives/a11y";
import { useFloatingOverlay } from "@punctul/primitives/overlay";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { describedBy, getNodeText, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import {
  Children,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MenuSeparatorBase } from "../utils/menu-core";
import { Portal } from "../utils/Portal";
import { renderHasOwnChildren } from "../utils/render";
import { renderTrigger } from "../utils/renderTrigger";
import { SelectContext, useSelectContext } from "./SelectContext";
import type {
  SelectContentProps,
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
    getOptionLabel,
    children,
  } = props;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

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

  // Labels survive item unmount so a closed trigger can still render the
  // selected label instead of its raw value. The registry is ref-based: item
  // registration must not re-render every sibling item.
  const runtimeLabelsRef = useRef(new Map<string, string>());
  const labelVersionRef = useRef(0);
  const labelListenersRef = useRef(new Set<() => void>());
  // Latest getOptionLabel without rebuilding contextValue on every render.
  const getOptionLabelRef = useRef(getOptionLabel);
  getOptionLabelRef.current = getOptionLabel;

  const notifyLabels = useCallback(() => {
    labelVersionRef.current += 1;
    for (const listener of labelListenersRef.current) listener();
  }, []);

  const registerItem = useCallback(
    (val: string, label: string) => {
      if (runtimeLabelsRef.current.get(val) === label) return;
      runtimeLabelsRef.current.set(val, label);
      notifyLabels();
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
      triggerId,
      required,
      isInvalid,
      ariaDescribedBy,
      ariaLabelledBy,
      ariaRequired,
      ariaErrormessage,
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
      triggerId,
      required,
      isInvalid,
      ariaDescribedBy,
      ariaLabelledBy,
      ariaRequired,
      ariaErrormessage,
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

  return (
    <SelectContext value={contextValue}>
      {children}
      {name ? (
        <input type="hidden" name={name} value={value ?? ""} disabled={disabled || undefined} />
      ) : null}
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
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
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
    "aria-controls": `${selectId}-content`,
    "aria-invalid": triggerInvalid ? "true" : props["aria-invalid"],
    "aria-describedby": mergedDescribedBy,
    "aria-labelledby": props["aria-labelledby"] ?? groupAriaLabelledBy,
    "aria-required": resolvedAriaRequired,
    "aria-errormessage": resolvedErrormessage,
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

  return renderTrigger(render, triggerProps, triggerContent, "button", {
    className: "shin-select-trigger shin-control",
  });
}

/**
 * ShinUI SelectValue.
 * Text label representing the selected item or placeholder.
 */
export function SelectValue({ placeholder = "Select an option...", className }: SelectValueProps) {
  const { value, getLabel, subscribeLabels, getLabelVersion } = useSelectContext();
  // Only the trigger needs to react to label registrations; items stay put.
  useSyncExternalStore(subscribeLabels, getLabelVersion, () => 0);
  const isPlaceholder = value === undefined;
  const displayText = isPlaceholder ? placeholder : getLabel(value);

  return (
    <span
      className={cn("shin-select-value", isPlaceholder && "shin-select-placeholder", className)}
    >
      {displayText}
    </span>
  );
}

/**
 * ShinUI SelectContent.
 * Floating dropdown container holding option items with roving keyboard navigation.
 */
export function SelectContent({
  className,
  sideOffset = 4,
  id: _providedId,
  ref: forwardedRef,
  children,
  onKeyDown,
  ...props
}: SelectContentProps) {
  const {
    open,
    setOpen,
    triggerRef,
    contentRef,
    selectId,
    placement,
    strategy,
    density,
    pendingFocus,
  } = useSelectContext();

  const { present, surfaceRef, state } = useFloatingOverlay({
    open,
    onOpenChange: setOpen,
    referenceRef: triggerRef,
    contentRef,
    ignoreRefs: [triggerRef],
    restoreFocusOnEscape: triggerRef,
    focusOut: true,
    placement,
    strategy,
    offset: sideOffset,
    padding: 6,
    fallbackPlacements: ["top-start", "bottom-start"],
    onPosition: ({ x, y, reference, content }) => {
      const referenceWidth =
        reference instanceof HTMLElement
          ? reference.offsetWidth
          : reference.getBoundingClientRect().width;
      Object.assign(content.style, {
        left: `${x}px`,
        top: `${y}px`,
        position: strategy,
        minWidth: `${referenceWidth}px`,
      });
    },
  });

  useEffect(() => {
    if (!open) return;
    const content = contentRef.current;
    if (content) {
      const selected = content.querySelector<HTMLDivElement>(
        '[role="option"][data-selected="true"]',
      );
      const options = content.querySelectorAll<HTMLDivElement>(
        '[role="option"]:not([data-disabled="true"])',
      );
      const first = options[0];
      // ArrowUp asks for the last option; ArrowDown (and click) keep the
      // selected option or fall back to the first.
      const target =
        pendingFocus.current === "last"
          ? (options[options.length - 1] ?? null)
          : (selected ?? first);
      pendingFocus.current = null;
      // `preventScroll` keeps the browser from jumping the page towards the
      // panel's pre-position location; the option is scrolled into view within
      // the panel's own scrollport instead (below).
      target?.focus({ preventScroll: true });
      if (target) {
        const top = target.offsetTop;
        const bottom = top + target.offsetHeight;
        if (top < content.scrollTop) {
          content.scrollTop = top;
        } else if (bottom > content.scrollTop + content.clientHeight) {
          content.scrollTop = bottom - content.clientHeight;
        }
      }
    }
  }, [open, contentRef, pendingFocus]);
  const mergedSurfaceRef = useMergedRefs<HTMLDivElement>(forwardedRef, surfaceRef);

  if (!present) return null;

  return (
    <Portal>
      <div
        ref={mergedSurfaceRef}
        id={`${selectId}-content`}
        role="listbox"
        tabIndex={-1}
        data-density={density}
        data-state={state}
        inert={!open || undefined}
        className={cn(
          "shin-select-content",
          "shin-floating-panel",
          "shin-floating-surface",
          className,
        )}
        onKeyDown={onKeyDown}
        {...props}
      >
        {children}
      </div>
    </Portal>
  );
}

/**
 * ShinUI SelectItem.
 * Individual option item inside the dropdown list.
 */
export function SelectItem({
  className,
  value: itemValue,
  label,
  disabled = false,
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

  const id = useId();
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const { registerItem, unregisterItem, getItemProps } = roving;

  // Explicit `label` wins; JSX/number children resolve via text extraction, so
  // rich item content still registers a display label for the trigger.
  const itemLabel = label ?? getNodeText(children);

  useEffect(() => {
    if (!itemLabel) return undefined;
    registerLabel(itemValue, itemLabel);
    return undefined;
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
      {leftSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-left">
          {leftSlot}
        </span>
      )}
      <span className="shin-select-item-text">{children}</span>
      {rightSlot && (
        <span className="shin-slot shin-select-item-slot shin-select-item-slot-right">
          {rightSlot}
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

interface SelectGroupContextValue {
  labelId: string;
  setHasLabel: (value: boolean) => void;
}

const SelectGroupLabelContext = createContext<SelectGroupContextValue | null>(null);

export function SelectGroup({ className, children, ...props }: SelectGroupProps) {
  const labelId = useId();
  const [hasLabel, setHasLabel] = useState(false);
  const setHasLabelStable = useCallback((value: boolean) => setHasLabel(value), []);
  const contextValue = useMemo(
    () => ({ labelId, setHasLabel: setHasLabelStable }),
    [labelId, setHasLabelStable],
  );

  return (
    <SelectGroupLabelContext value={contextValue}>
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA role="group" is standard inside custom listbox popup */}
      <div
        role="group"
        aria-labelledby={hasLabel ? labelId : undefined}
        className={cn("shin-select-group", className)}
        {...props}
      >
        {children}
      </div>
    </SelectGroupLabelContext>
  );
}

export function SelectLabel({ className, children, ...props }: SelectLabelProps) {
  const group = use(SelectGroupLabelContext);
  const setHasLabel = group?.setHasLabel;

  // Register label presence so the group only emits `aria-labelledby` when a
  // label actually exists (no dangling IDREF).
  useEffect(() => {
    if (!setHasLabel) return;
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);

  return (
    <div id={group?.labelId} className={cn("shin-select-group-label", className)} {...props}>
      {children}
    </div>
  );
}

export function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return <MenuSeparatorBase role="presentation" className={className} {...props} />;
}
