import type { Placement, Strategy } from "@floating-ui/dom";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { TriggerRender } from "../utils/render";

export type NativeSelectVariant = ShinFieldVariant;
export type NativeSelectDensity = ShinDensity;

export interface NativeSelectProps extends Omit<ComponentProps<"select">, "size"> {
  variant?: NativeSelectVariant;
  density?: NativeSelectDensity;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  placeholder?: string;
  hideChevron?: boolean;
}

// Custom Floating Select Types
export type SelectDensity = ShinDensity;

export interface SelectProps
  extends Pick<
    ComponentProps<"button">,
    | "id"
    | "aria-invalid"
    | "aria-describedby"
    | "aria-labelledby"
    | "aria-required"
    | "aria-errormessage"
  > {
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: (value: string) => void;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: (open: boolean) => void;
  density?: SelectDensity;
  /** Visual skin of the trigger surface (default: "default"). */
  variant?: ShinFieldVariant;
  disabled?: boolean;
  required?: boolean | undefined;
  /** Form field name. Renders a hidden input so the value participates in FormData. */
  name?: string | undefined;
  placement?: Placement;
  strategy?: Strategy;
  /**
   * Resolves a value to its display label. Lets `SelectValue` show the label of
   * a pre-selected value before any SelectItem has mounted (e.g. items rendered
   * by a wrapper component). Takes precedence over registered item labels.
   */
  getOptionLabel?: ((value: string) => string | undefined) | undefined;
  children?: ReactNode;
}

export interface SelectTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  role: "combobox";
  "data-state": "open" | "closed";
  "data-density": SelectDensity;
  "data-variant": ShinFieldVariant;
  "data-disabled"?: "true" | undefined;
  "data-invalid"?: "true" | undefined;
}

export interface SelectTriggerProps extends Omit<ComponentProps<"button">, "children"> {
  /**
   * Replaces the default `<button>` trigger. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<SelectTriggerRenderProps>;
  /** Resolved content forwarded into the trigger element (`children ?? <SelectValue /> + chevron`). */
  children?: ReactNode;
}

export interface SelectValueProps {
  placeholder?: string;
  className?: string;
}

export interface SelectContentProps extends ComponentProps<"div"> {
  sideOffset?: number;
  children?: ReactNode;
}

export interface SelectItemProps extends Omit<ComponentProps<"div">, "value"> {
  value: string;
  /**
   * Display label for the trigger. Required when children are not plain text
   * (icons, rich JSX) so `SelectValue` can resolve the selected label.
   */
  label?: string;
  disabled?: boolean;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  children?: ReactNode;
}

export interface SelectGroupProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface SelectLabelProps extends ComponentProps<"div"> {
  children?: ReactNode;
}

export interface SelectSeparatorProps extends ComponentProps<"hr"> {}
