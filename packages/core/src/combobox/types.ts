import type { Placement, Strategy } from "@floating-ui/dom";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type {
  ComponentProps,
  ComponentPropsWithRef,
  KeyboardEvent,
  ReactNode,
  RefObject,
} from "react";
import type { TriggerRender } from "../utils/render";

export type ComboboxDensity = ShinDensity;

export interface ComboboxContextValue {
  value: string | string[] | undefined;
  toggleValue: (val: string) => void;
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  multiple: boolean;
  query: string;
  setQuery: (q: string) => void;
  density: ComboboxDensity;
  variant: ShinFieldVariant;
  disabled: boolean;
  triggerId?: string | undefined;
  required?: boolean | undefined;
  isInvalid?: boolean | undefined;
  ariaDescribedBy?: string | undefined;
  ariaLabelledBy?: string | undefined;
  ariaRequired?: boolean | "true" | "false" | undefined;
  ariaErrormessage?: string | undefined;
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  comboboxId: string;
  listId: string;
  placement: Placement;
  strategy: Strategy;
  activeIndex: number;
  setActiveIndex: (index: number | ((prev: number) => number)) => void;
  registerItem: (
    value: string,
    label: string,
    disabled?: boolean,
    node?: HTMLElement | null,
  ) => () => void;
  filteredValues: string[];
  /** Value → index within `filteredValues`, for O(1) visibility/active lookups. */
  filteredIndexMap: Map<string, number>;
  /** Shared keyboard navigation handler (arrow/Home/End/Enter, skips disabled). */
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  getItemLabel: (value: string) => string;
  /** True when a ComboboxInput is mounted (it owns `role="combobox"` while open). */
  hasInput: boolean;
  setHasInput: (value: boolean) => void;
}

export interface ComboboxProps
  extends Pick<
    ComponentProps<"button">,
    | "id"
    | "aria-invalid"
    | "aria-describedby"
    | "aria-labelledby"
    | "aria-required"
    | "aria-errormessage"
  > {
  value?: string | string[] | undefined;
  defaultValue?: string | string[] | undefined;
  onValueChange?: ((value: string | string[] | undefined) => void) | undefined;
  multiple?: boolean | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  density?: ComboboxDensity | undefined;
  /** Visual skin of the trigger surface (default: "default"). */
  variant?: ShinFieldVariant | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  /** Form field name. Renders hidden input(s) so the value participates in FormData. */
  name?: string | undefined;
  placement?: Placement | undefined;
  strategy?: Strategy | undefined;
  filter?: ((label: string, search: string) => boolean) | undefined;
  /** Clear the search query when the popup closes (default: true). */
  resetSearchOnClose?: boolean | undefined;
  /**
   * Resolves a value to its display label. Lets the trigger show the label of a
   * pre-selected value before any ComboboxItem has ever mounted (the popup only
   * registers labels while open). Takes precedence over registered item labels.
   */
  getOptionLabel?: ((value: string) => string | undefined) | undefined;
  className?: string | undefined;
  children?: ReactNode;
}

export interface ComboboxTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  role: "combobox" | undefined;
  "data-state": "open" | "closed";
  "data-density": ComboboxDensity;
  "data-variant": ShinFieldVariant;
  "data-invalid"?: "true" | undefined;
}

export interface ComboboxTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /** Placeholder shown when no value is selected (part of the default content). */
  placeholder?: string;
  /** Resolved content forwarded into the trigger element (`children ?? auto display` + arrow). */
  children?: ReactNode;
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<ComboboxTriggerRenderProps>;
}

export interface ComboboxInputProps extends Omit<ComponentProps<"input">, "value" | "onChange"> {
  placeholder?: string;
  onValueChange?: (val: string) => void;
}

export interface ComboboxContentProps extends ComponentProps<"div"> {}

export interface ComboboxListProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface ComboboxItemProps extends ComponentProps<"div"> {
  value: string;
  label?: string;
  disabled?: boolean;
  children?: ReactNode;
}

export interface ComboboxEmptyProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface ComboboxGroupProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface ComboboxLabelProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface ComboboxSeparatorProps extends ComponentProps<"hr"> {}
