import type { Placement, Strategy } from "@floating-ui/dom";
import type { RovingRegistry } from "@punctul/primitives/a11y";
import type { ShinFieldVariant } from "@punctul/tokens";
import { createContext, type ReactNode, type RefObject, use } from "react";
import type { SelectDensity } from "./types";

export interface SelectContextValue {
  value?: string;
  setValue: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  density: SelectDensity | undefined;
  variant: ShinFieldVariant;
  disabled?: boolean;
  triggerId?: string | undefined;
  required?: boolean | undefined;
  isInvalid?: boolean | undefined;
  ariaDescribedBy?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaRequired?: boolean | "true" | "false" | undefined;
  ariaErrormessage?: string | undefined;
  clearable?: boolean | undefined;
  clearLabel?: string | undefined;
  loading?: boolean | undefined;
  loadingContent?: ReactNode;
  errorContent?: ReactNode;
  emptyContent?: ReactNode;
  triggerRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  selectId: string;
  placement: Placement;
  strategy: Strategy;
  /** Resolve a value to its latest registered/static label. */
  getLabel: (value: string) => string;
  /** subscribe to label registry changes (SelectValue only). */
  subscribeLabels: (listener: () => void) => () => void;
  /** Monotonic label-registry snapshot. */
  getLabelVersion: () => number;
  /** Register a runtime label; returns an unmount cleanup that prunes it. */
  registerItem: (val: string, label: string) => () => void;
  /** Id-based roving registry shared with menus (built on useRovingFocus). */
  roving: RovingRegistry;
  /** Pending initial focus when the trigger opens via ArrowDown/ArrowUp. */
  pendingFocus: RefObject<"first" | "last" | null>;
}

export const SelectContext = createContext<SelectContextValue | null>(null);

export function useSelectContext(): SelectContextValue {
  const ctx = use(SelectContext);
  if (!ctx) {
    throw new Error("ShinUI: Select components must be used within <Select>");
  }
  return ctx;
}
