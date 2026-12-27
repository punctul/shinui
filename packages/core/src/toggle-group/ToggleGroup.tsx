"use client";

import { type RovingItemProps, useRovingRegistry } from "@punctul/primitives/a11y";
import { useMergedRefs, useSlidingIndicator } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { composeEventHandlers } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp, type ShinDensity } from "@punctul/tokens";
import {
  createContext,
  type FocusEvent,
  type MouseEvent,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { Button } from "../button";
import type { ToggleGroupItemProps, ToggleGroupProps, ToggleGroupVariant } from "./types";

type ToggleGroupContextValue = {
  type: "single" | "multiple";
  variant: ToggleGroupVariant;
  density: ShinDensity | undefined;
  color: ShinColorProp | undefined;
  disabled: boolean;
  values: ReadonlySet<string>;
  toggle: (value: string) => void;
  registerItem: (id: string, node?: HTMLElement | null, label?: string) => void;
  unregisterItem: (id: string) => void;
  getRovingProps: (id: string) => RovingItemProps | undefined;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

function useToggleGroupContext(): ToggleGroupContextValue {
  const ctx = use(ToggleGroupContext);
  if (!ctx) {
    throw new Error("ShinUI: ToggleGroupItem must be used within <ToggleGroup>.");
  }
  return ctx;
}

/**
 * ShinUI ToggleGroup.
 * Segmented buttons for non-form choices (views, filters, toolbars) with
 * arrow-key roving focus via `useRovingRegistry`. Semantic form choices belong
 * in `RadioGroup`; independent on/off options belong in `Switch`.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const {
    type = "single",
    value: controlledValue,
    defaultValue,
    onValueChange,
    orientation = "horizontal",
    variant = "soft",
    density,
    indicator = "none",
    color,
    disabled = false,
    className,
    style,
    ref: forwardedRef,
    children,
    ...rest
  } = props;
  const registry = useRovingRegistry(orientation === "vertical" ? "vertical" : "horizontal", true);
  const colorProps = getColorProps(color, style);

  const [rawValue, setRawValue] = useControllableState<string | readonly string[]>({
    value: controlledValue,
    defaultValue: defaultValue ?? (type === "multiple" ? [] : ""),
    onChange: onValueChange as ((value: string | readonly string[]) => void) | undefined,
  });

  const values = useMemo(
    () => new Set(type === "multiple" && Array.isArray(rawValue) ? rawValue : [rawValue as string]),
    [rawValue, type],
  );

  const sliding = indicator === "sliding" && type === "single";
  const { containerRef: indicatorContainerRef, indicatorRef } = useSlidingIndicator<HTMLDivElement>(
    {
      enabled: sliding,
      updateKey: `${String(rawValue)}:${orientation}:${variant}:${density ?? "inherit"}`,
      resolveTarget: (group) => group.querySelector<HTMLElement>('[aria-pressed="true"]'),
    },
  );
  const mergedGroupRef = useMergedRefs<HTMLDivElement>(forwardedRef, indicatorContainerRef);

  const toggle = useCallback(
    (itemValue: string) => {
      setRawValue((prev) => {
        if (type === "multiple") {
          const set = new Set(Array.isArray(prev) ? prev : []);
          if (set.has(itemValue)) {
            set.delete(itemValue);
          } else {
            set.add(itemValue);
          }
          return [...set];
        }
        // Tapping the active item clears it. In controlled mode this emits ""
        // through `onValueChange`, so the consumer decides whether to keep the
        // selection instead of the group silently ignoring the click.
        if (prev === itemValue) return "";
        return itemValue;
      });
    },
    [type, setRawValue],
  );

  const contextValue = useMemo(
    () => ({
      type,
      variant,
      density,
      color,
      disabled,
      values,
      toggle,
      registerItem: registry.registerItem,
      unregisterItem: registry.unregisterItem,
      getRovingProps: registry.getItemProps,
    }),
    [type, variant, density, color, disabled, values, toggle, registry],
  );

  return (
    <ToggleGroupContext value={contextValue}>
      {/* biome-ignore lint/a11y/useSemanticElements: a toggle group has no native group element; fieldset would impose form semantics on a toolbar-like control */}
      <div
        ref={mergedGroupRef}
        role="group"
        data-type={type}
        data-orientation={orientation}
        data-variant={variant}
        data-density={density}
        data-indicator={sliding ? "sliding" : undefined}
        data-disabled={disabled ? "true" : undefined}
        className={cn("shin-toggle-group", className)}
        {...colorProps}
        {...rest}
      >
        {sliding && (
          <span ref={indicatorRef} className="shin-toggle-group-indicator" aria-hidden="true" />
        )}
        {children}
      </div>
    </ToggleGroupContext>
  );
}

export function ToggleGroupItem({
  value,
  className,
  children,
  disabled: itemDisabled,
  onKeyDown,
  onFocus,
  onClick,
  ref: forwardedRef,
  ...props
}: ToggleGroupItemProps) {
  const {
    disabled: groupDisabled,
    density,
    color,
    values,
    toggle,
    registerItem,
    unregisterItem,
    getRovingProps,
  } = useToggleGroupContext();
  const disabled = Boolean(groupDisabled || itemDisabled);
  const selected = values.has(value);
  const itemId = useId();
  const nodeRef = useRef<HTMLButtonElement | null>(null);
  const rovingProps = disabled ? undefined : getRovingProps(itemId);
  const rovingRef = rovingProps?.ref;
  const label = typeof children === "string" ? children : undefined;

  const setItemRef = useCallback((node: HTMLButtonElement | null) => {
    nodeRef.current = node;
  }, []);
  const mergedRef = useMergedRefs<HTMLButtonElement>(forwardedRef, setItemRef);

  // Register only enabled items so keyboard navigation cannot land on a
  // disabled toggle.
  useEffect(() => {
    if (disabled) {
      unregisterItem(itemId);
      return;
    }
    const node = nodeRef.current;
    if (!node) return;

    registerItem(itemId, node, label);

    return () => {
      unregisterItem(itemId);
    };
  }, [disabled, itemId, label, registerItem, unregisterItem]);

  // `rovingRef` is undefined on the first render (the item is not in the
  // registry yet) and changes when the registry index changes. Attach it in a
  // separate effect so the node reaches `useRovingFocus` without re-registering
  // the item on every focus move.
  useEffect(() => {
    if (disabled) return;
    const node = nodeRef.current;
    if (!node) return;
    rovingRef?.(node);
    return () => {
      rovingRef?.(null);
    };
  }, [disabled, rovingRef]);

  const handleKeyDown = composeEventHandlers(onKeyDown, rovingProps?.onKeyDown);
  const handleFocus = (event: FocusEvent<HTMLButtonElement>) => {
    onFocus?.(event);
    if (!event.defaultPrevented) {
      rovingProps?.onFocus();
    }
  };
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    toggle(value);
    onClick?.(event);
  };

  return (
    <Button
      variant={selected ? "solid" : "ghost"}
      density={density}
      color={selected ? color : undefined}
      aria-pressed={selected}
      data-state={selected ? "on" : "off"}
      disabled={disabled}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      tabIndex={rovingProps?.tabIndex}
      className={className}
      {...props}
      ref={mergedRef}
    >
      {children}
    </Button>
  );
}
