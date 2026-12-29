"use client";

import type { FloatingPosition } from "@punctul/primitives/overlay";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

interface OptionGroupContextValue {
  labelId: string;
  setHasLabel: (value: boolean) => void;
}

const OptionGroupLabelContext = createContext<OptionGroupContextValue | null>(null);

export interface OptionGroupProps extends ComponentProps<"div"> {
  groupClassName: string;
}

/**
 * Shared accessible option group for listbox popups (`Combobox` and `Select`).
 * Only emits `aria-labelledby` when an `OptionLabel` is actually mounted so
 * there are never dangling IDREFs.
 */
export function OptionGroup({ groupClassName, className, children, ...props }: OptionGroupProps) {
  const labelId = useId();
  const [hasLabel, setHasLabel] = useState(false);
  const setHasLabelStable = useCallback((value: boolean) => setHasLabel(value), []);
  const contextValue = useMemo(
    () => ({ labelId, setHasLabel: setHasLabelStable }),
    [labelId, setHasLabelStable],
  );

  return (
    <OptionGroupLabelContext value={contextValue}>
      {/* biome-ignore lint/a11y/useSemanticElements: ARIA role="group" is standard inside custom listbox popups */}
      <div
        role="group"
        aria-labelledby={hasLabel ? labelId : undefined}
        className={cn(groupClassName, className)}
        {...props}
      >
        {children}
      </div>
    </OptionGroupLabelContext>
  );
}

export interface OptionLabelProps extends ComponentProps<"div"> {
  labelClassName: string;
}

/** Caption for an `OptionGroup`; registers its presence for a valid IDREF. */
export function OptionLabel({ labelClassName, className, children, ...props }: OptionLabelProps) {
  const group = use(OptionGroupLabelContext);
  const setHasLabel = group?.setHasLabel;

  useEffect(() => {
    if (!setHasLabel) return;
    setHasLabel(true);
    return () => setHasLabel(false);
  }, [setHasLabel]);

  return (
    <div
      id={group?.labelId}
      className={cn("shin-option-label", labelClassName, className)}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * Shared floating-ui `onPosition` callback that aligns a listbox popup to its
 * reference element and mirrors the reference width.
 */
export function positionMatchReferenceWidth(
  strategy: "absolute" | "fixed",
  minWidthPx?: number,
): (pos: FloatingPosition) => void {
  return ({ x, y, reference, content }) => {
    content.style.position = strategy;
    content.style.left = `${Math.round(x)}px`;
    content.style.top = `${Math.round(y)}px`;
    const refWidth =
      "offsetWidth" in reference &&
      typeof reference.offsetWidth === "number" &&
      reference.offsetWidth > 0
        ? reference.offsetWidth
        : reference.getBoundingClientRect().width;
    if (refWidth > 0) {
      content.style.minWidth = `${Math.round(minWidthPx ? Math.max(refWidth, minWidthPx) : refWidth)}px`;
    }
  };
}
