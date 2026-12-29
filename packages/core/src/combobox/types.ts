import type { Placement, Strategy } from "@floating-ui/dom";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type {
  ComponentProps,
  ComponentPropsWithRef,
  KeyboardEvent,
  ReactNode,
  RefObject,
} from "react";
import type { TriggerRender } from "../internal/render/render";

export type ComboboxDensity = ShinDensity;

export interface ComboboxContextValue {
  value: string | string[] | undefined;
  isSelected: (val: string) => boolean;
  toggleValue: (val: string) => void;
  clearValue: () => void;
  open: boolean;
  setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  multiple: boolean;
  query: string;
  setQuery: (q: string) => void;
  density: ComboboxDensity | undefined;
  variant: ShinFieldVariant;
  disabled: boolean;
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
  triggerRef: RefObject<HTMLButtonElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  comboboxId: string;
  listId: string;
  placement: Placement;
  strategy: Strategy;
  activeIndex: number;
  setActiveIndex: (index: number | ((prev: number) => number)) => void;
  /** Option to activate when the popup opens; consumed once items register. */
  initialActiveRef: RefObject<"selected" | "last" | null>;
  registerItem: (
    value: string,
    label: string,
    disabled?: boolean,
    node?: HTMLElement | null,
  ) => () => void;
  /** Attach an item's DOM node once it mounts, without re-registering the item. */
  registerNode: (value: string, node: HTMLElement | null) => void;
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
  /** Visible field label rendered above the trigger. */
  label?: ReactNode;
  /** Canonical helper text shown below the trigger when there is no error. */
  description?: ReactNode;
  /** Validation error shown below the trigger; takes precedence over description. */
  error?: ReactNode;
  /** Shows a clear button next to the trigger when a selection exists (default: false). */
  clearable?: boolean;
  /** Accessible label for the clear button (default: "Clear selection"). */
  clearLabel?: string;
  /**
   * Screen-reader hint for removing tags in multiple mode
   * (default: "Press Backspace or Delete to remove the last selected value.").
   */
  removeHint?: string;
  /** Shows a loading status row in the popup instead of options (default: false). */
  loading?: boolean;
  /** Content rendered in the loading state (default: "Loading…"). */
  loadingContent?: ReactNode;
  /** Content rendered in the popup as an error status instead of options. */
  errorContent?: ReactNode;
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
  "data-density"?: ComboboxDensity | undefined;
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
