import type { Placement, Strategy } from "@floating-ui/dom";
import type { TimeParts } from "@punctul/shared/date";
import type { ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";
import type { CalendarCaptionLayout, CalendarDensity } from "../calendar/types";
import type { DatePickerTriggerRenderProps } from "../date-picker/types";
import type { TriggerRender } from "../internal/render/render";

export interface DateTimePickerProps
  extends Omit<ComponentProps<"div">, "onSelect" | "defaultValue"> {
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
  formatDateTime?: ((date: Date, locale?: string, calendar?: string) => string) | undefined;
  /** Accessible label for the clear button (default: "Clear date and time"). */
  clearLabel?: string | undefined;
  /** Accessible label for the calendar popup (default: "Choose date and time"). */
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
  /** Form field name. Renders a hidden local datetime input for FormData. */
  name?: string | undefined;
  /** Time precision in seconds (default: 60; values below 60 display seconds). */
  step?: number | undefined;
  /** Time applied when a date is chosen before any time exists (default: now rounded to step). */
  defaultTime?: TimeParts | undefined;
  /** Accessible label for the time field (default: "Time"). */
  timeLabel?: string | undefined;
  /** Text for the popup confirmation button (default: "Done"). */
  doneLabel?: string | undefined;
  /** Close the popup immediately after a day is selected (default: false). */
  closeOnSelect?: boolean | undefined;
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
