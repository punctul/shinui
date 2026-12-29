import type { Placement, Strategy } from "@floating-ui/dom";
import type { ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { CalendarCaptionLayout, CalendarDensity, DateRange } from "../calendar/types";
import type { TriggerRender } from "../internal/render/render";

export type DatePickerMode = "single" | "range";

export interface DatePickerTriggerRenderProps extends ComponentPropsWithRef<"button"> {
  "data-state": "open" | "closed";
  "data-variant": ShinFieldVariant;
  "data-invalid"?: "true" | undefined;
}

export interface DatePickerProps extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue"> {
  mode?: "single" | undefined;
  /** Accessible name for the default trigger (required when no visible label is present). */
  "aria-label"?: string | undefined;
  /** Visible field label rendered above the trigger. */
  label?: ReactNode | undefined;
  /** Canonical helper text shown below the trigger when there is no error. */
  description?: ReactNode | undefined;
  /** Validation error shown below the trigger; takes precedence over description. */
  error?: ReactNode | undefined;
  value?: Date | undefined;
  defaultValue?: Date | undefined;
  onValueChange?: ((date: Date | undefined) => void) | undefined;
  placeholder?: string | undefined;
  formatDate?: ((date: Date, locale?: string, calendar?: string) => string) | undefined;
  /**
   * Render a text input instead of the trigger button so a date can be typed.
   * Single mode only (default: false). `render` and `children` trigger overrides
   * are ignored while editable.
   */
  editable?: boolean | undefined;
  /** Formats the editable input value (default: local `YYYY-MM-DD`). */
  formatInput?: ((date: Date) => string) | undefined;
  /**
   * Parses editable input text into a Date; return `null` for invalid input
   * (default: strict local `YYYY-MM-DD` with calendar round-trip validation).
   */
  parseInput?: ((text: string) => Date | null) | undefined;
  /** Accessible label for the calendar toggle button in editable mode (default: "Open calendar"). */
  openCalendarLabel?: string | undefined;
  /** Accessible label for the clear button (default: "Clear date"). */
  clearLabel?: string | undefined;
  /** Accessible label for the calendar popup (default: "Choose date"). */
  dialogLabel?: string | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: boolean | ((date: Date) => boolean) | undefined;
  required?: boolean | undefined;
  locale?: string | undefined;
  /** Calendar system identifier, e.g. "buddhist", "persian", "japanese"; "auto" follows the locale. */
  calendar?: string | undefined;
  /** Calendar header layout (default: "label"). */
  captionLayout?: CalendarCaptionLayout | undefined;
  /** Show a "Today" shortcut in the calendar popup. */
  showTodayButton?: boolean | undefined;
  density?: CalendarDensity | undefined;
  /** Visual skin of the trigger surface (default: "default"). */
  variant?: ShinFieldVariant | undefined;
  /** Form field name. Renders a hidden ISO date input for FormData. */
  name?: string | undefined;
  placement?: Placement | undefined;
  strategy?: Strategy | undefined;
  closeOnSelect?: boolean | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Replaces the default trigger `<button>`. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  /** Custom trigger content when using `render` (`children ?? display text + clear control`). */
  children?: ReactNode | undefined;
}

export interface RangeDatePickerProps
  extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue"> {
  mode: "range";
  /** Accessible name for the default trigger (required when no visible label is present). */
  "aria-label"?: string | undefined;
  /** Visible field label rendered above the trigger. */
  label?: ReactNode | undefined;
  /** Canonical helper text shown below the trigger when there is no error. */
  description?: ReactNode | undefined;
  /** Validation error shown below the trigger; takes precedence over description. */
  error?: ReactNode | undefined;
  value?: DateRange | undefined;
  defaultValue?: DateRange | undefined;
  onValueChange?: ((range: DateRange | undefined) => void) | undefined;
  placeholder?: string | undefined;
  formatRange?: ((range: DateRange, locale?: string, calendar?: string) => string) | undefined;
  /** Accessible label for the clear button (default: "Clear date range"). */
  clearLabel?: string | undefined;
  /** Accessible label for the calendar popup (default: "Choose date range"). */
  dialogLabel?: string | undefined;
  minDate?: Date | undefined;
  maxDate?: Date | undefined;
  disabled?: boolean | ((date: Date) => boolean) | undefined;
  required?: boolean | undefined;
  locale?: string | undefined;
  /** Calendar system identifier, e.g. "buddhist", "persian", "japanese"; "auto" follows the locale. */
  calendar?: string | undefined;
  /** Calendar header layout (default: "label"). */
  captionLayout?: CalendarCaptionLayout | undefined;
  /** Show a "Today" shortcut in the calendar popup. */
  showTodayButton?: boolean | undefined;
  density?: CalendarDensity | undefined;
  /** Visual skin of the trigger surface (default: "default"). */
  variant?: ShinFieldVariant | undefined;
  /** Form field name. Renders hidden ISO date inputs as `name` (from) and `${name}-end` (to). */
  name?: string | undefined;
  placement?: Placement | undefined;
  strategy?: Strategy | undefined;
  open?: boolean | undefined;
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Replaces the default trigger `<button>`. Accepts an element (`render={<Button />}`)
   * or a function receiving the merged trigger props.
   */
  render?: TriggerRender<DatePickerTriggerRenderProps> | undefined;
  /** Custom trigger content when using `render` (`children ?? display text + clear control`). */
  children?: ReactNode | undefined;
}

export type AnyDatePickerProps = DatePickerProps | RangeDatePickerProps;
