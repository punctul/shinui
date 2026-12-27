"use client";

import { useRovingRegistry } from "@punctul/primitives/a11y";
import { useMergedRefs, useSlidingIndicator } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { isRtlElement, mergeRefs } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import {
  Children,
  isValidElement,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { TabsContext, useTabsContext } from "./TabsContext";
import type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps } from "./types";

/** Finds the first trigger value so an uncontrolled Tabs always has a selection. */
function findFirstTabValue(node: ReactNode): string | undefined {
  let found: string | undefined;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child) || child.type === TabsContent) return;
    const props = child.props as { value?: unknown; children?: ReactNode };
    if (child.type === TabsTrigger && typeof props.value === "string") {
      found = props.value;
      return;
    }
    const nested = findFirstTabValue(props.children);
    if (nested !== undefined) found = nested;
  });
  return found;
}

/**
 * ShinUI Tabs Root.
 * Manages tab selection state, keyboard navigation, and ARIA relationships.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Tabs(props: TabsProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    className,
    value: controlledValue,
    defaultValue,
    onValueChange,
    orientation = "horizontal",
    variant = "soft",
    density,
    activationMode = "automatic",
    color,
    style,
    children,
    ...restProps
  } = props;
  const [initialValue] = useState(() =>
    isValueControlled || defaultValue !== undefined ? defaultValue : findFirstTabValue(children),
  );
  const [value, setValue] = useControllableState({
    value: controlledValue,
    defaultValue: initialValue,
    onChange: onValueChange,
    isControlled: isValueControlled,
  });

  // Skip tab-panel entrance animation on initial SSR mount; animate only after a switch.
  const [switchState, setSwitchState] = useState({ prev: value, switched: false });
  if (value !== switchState.prev) {
    setSwitchState({ prev: value, switched: true });
  }

  const baseId = useId();
  // Shared id-based roving registry (built on useRovingFocus).
  const roving = useRovingRegistry(orientation === "vertical" ? "vertical" : "horizontal");
  const colorProps = getColorProps(color, style);

  const contextValue = useMemo(
    () => ({
      value,
      setValue,
      hasSwitched: switchState.switched,
      orientation,
      variant,
      density,
      activationMode,
      baseId,
      roving,
      color,
    }),
    [
      value,
      setValue,
      switchState.switched,
      orientation,
      variant,
      density,
      activationMode,
      baseId,
      roving,
      color,
    ],
  );

  return (
    <TabsContext value={contextValue}>
      <div
        className={cn("shin-tabs", className)}
        data-orientation={orientation}
        data-variant={variant}
        data-density={density}
        {...colorProps}
        {...restProps}
      >
        {children}
      </div>
    </TabsContext>
  );
}

/**
 * ShinUI TabsList.
 * Tab container with role="tablist" and arrow key roving navigation. Focus
 * changes activate the tab (WAI-ARIA automatic activation), so keyboard
 * navigation never synthesizes click events.
 */
export function TabsList({
  className,
  children,
  onKeyDown,
  ref: forwardedRef,
  ...props
}: TabsListProps) {
  const { orientation, variant, value, roving } = useTabsContext();

  // Sliding indicator across all variants and orientations (scroll-aware).
  const { containerRef: listRef, indicatorRef } = useSlidingIndicator<HTMLDivElement>({
    enabled: true,
    updateKey: `${value ?? ""}:${variant}:${orientation}`,
    resolveTarget: (list) => {
      for (const trigger of list.querySelectorAll<HTMLElement>('[role="tab"]')) {
        const matches =
          value !== undefined
            ? trigger.dataset.value === value
            : trigger.dataset.state === "active";
        if (matches) return trigger;
      }
      return null;
    },
    getIndicatorBox: (_active, list, activeBox) => {
      const listBox = list.getBoundingClientRect();
      const isLine = variant === "line";
      const xBase = activeBox.left - listBox.left - list.clientLeft + list.scrollLeft;
      const yBase = activeBox.top - listBox.top - list.clientTop + list.scrollTop;
      if (isLine && orientation === "vertical") {
        const isRtl = isRtlElement(list);
        return {
          x:
            (isRtl ? activeBox.left : activeBox.right - 2) -
            listBox.left -
            list.clientLeft +
            list.scrollLeft,
          y: yBase,
          width: 2,
          height: activeBox.height,
        };
      }
      if (isLine) {
        return {
          x: xBase,
          y: activeBox.bottom - 2 - listBox.top - list.clientTop + list.scrollTop,
          width: activeBox.width,
          height: 2,
        };
      }
      return {
        x: xBase,
        y: yBase,
        width: activeBox.width,
        height: activeBox.height,
      };
    },
  });

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const count = roving.itemCount;
    if (count === 0) return;

    const isHorizontal = orientation === "horizontal";
    const isRtl = isHorizontal && isRtlElement(e.currentTarget);
    const nextKey = isHorizontal ? (isRtl ? KEYS.ArrowLeft : KEYS.ArrowRight) : KEYS.ArrowDown;
    const prevKey = isHorizontal ? (isRtl ? KEYS.ArrowRight : KEYS.ArrowLeft) : KEYS.ArrowUp;
    const current = roving.focusedIndex;

    let target: number | null = null;
    if (e.key === nextKey) target = (current + 1) % count;
    else if (e.key === prevKey) target = (current - 1 + count) % count;
    else if (e.key === KEYS.Home) target = 0;
    else if (e.key === KEYS.End) target = count - 1;

    if (target !== null) {
      e.preventDefault();
      roving.focusIndex(target);
    }
  };

  const mergedListRef = useMergedRefs<HTMLDivElement>(forwardedRef, listRef);

  return (
    <div
      role="tablist"
      aria-orientation={orientation}
      className={cn("shin-tabs-list", className)}
      ref={mergedListRef}
      onKeyDown={handleKeyDown}
      {...props}
    >
      <span ref={indicatorRef} className="shin-tabs-indicator" aria-hidden="true" />
      {children}
    </div>
  );
}

/**
 * ShinUI TabsTrigger.
 * Individual interactive tab button.
 */
export function TabsTrigger({
  className,
  value: triggerValue,
  disabled,
  startSlot,
  endSlot,
  leftSlot,
  rightSlot,
  onClick,
  onFocus,
  ref: forwardedRef,
  color,
  style,
  children,
  ...props
}: TabsTriggerProps) {
  const { value, setValue, activationMode, baseId, roving, color: contextColor } = useTabsContext();
  const isSelected = value === triggerValue;
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;
  const tabId = `${baseId}-tab-${triggerValue}`;
  const panelId = `${baseId}-panel-${triggerValue}`;

  const id = useId();
  const nodeRef = useRef<HTMLButtonElement | null>(null);
  const { registerItem, unregisterItem, getItemProps, getItemIndex, setFocusedIndex } = roving;

  useEffect(() => {
    // Disabled tabs are excluded from roving so arrow/Home/End navigation can
    // never target a non-focusable tab (which would be a keyboard dead end).
    if (disabled) return;
    registerItem(id, nodeRef.current);
    return () => {
      unregisterItem(id);
    };
  }, [id, disabled, registerItem, unregisterItem]);

  // Keep the single tab stop on the selected tab.
  const itemIndex = getItemIndex(id);
  useEffect(() => {
    if (isSelected && itemIndex !== -1) {
      setFocusedIndex(itemIndex);
    }
  }, [isSelected, itemIndex, setFocusedIndex]);

  const rovingProps = getItemProps(id);
  const rovingRef = rovingProps?.ref;
  const mergedTriggerRef = useMemo(
    () => mergeRefs<HTMLButtonElement>(forwardedRef, nodeRef, rovingRef),
    [forwardedRef, rovingRef],
  );
  const triggerColor = color ?? contextColor;
  const colorProps = getColorProps(triggerColor, style);

  return (
    <button
      {...props}
      ref={mergedTriggerRef}
      id={tabId}
      type="button"
      role="tab"
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={rovingProps?.tabIndex ?? (isSelected ? 0 : -1)}
      disabled={disabled}
      data-value={triggerValue}
      className={cn("shin-tabs-trigger", className)}
      data-state={isSelected ? "active" : "inactive"}
      data-disabled={disabled ? "true" : undefined}
      {...colorProps}
      onClick={(e) => {
        onClick?.(e);
        if (!disabled) {
          setValue(triggerValue);
        }
      }}
      onFocus={(event) => {
        rovingProps?.onFocus();
        if (!disabled && activationMode === "automatic") {
          setValue(triggerValue);
        }
        onFocus?.(event);
      }}
    >
      {leadingSlot && (
        <span className="shin-slot shin-tabs-slot shin-tabs-slot-left">{leadingSlot}</span>
      )}
      {children}
      {trailingSlot && (
        <span className="shin-slot shin-tabs-slot shin-tabs-slot-right">{trailingSlot}</span>
      )}
    </button>
  );
}

/**
 * ShinUI TabsContent.
 * Content panel associated with a tab.
 */
export function TabsContent({
  className,
  value: contentValue,
  forceMount = false,
  children,
  ...props
}: TabsContentProps) {
  const { value, baseId, hasSwitched } = useTabsContext();
  const isSelected = value === contentValue;
  const tabId = `${baseId}-tab-${contentValue}`;
  const panelId = `${baseId}-panel-${contentValue}`;

  if (!isSelected && !forceMount) {
    return null;
  }

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      hidden={!isSelected}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: WAI-ARIA tabpanel specification requires focusable panel
      tabIndex={0}
      className={cn("shin-tabs-content", className)}
      data-state={isSelected ? "active" : "inactive"}
      data-animate={hasSwitched && isSelected ? "true" : undefined}
      {...props}
    >
      {children}
    </div>
  );
}
