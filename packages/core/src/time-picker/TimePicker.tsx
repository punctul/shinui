import { cn } from "@punctul/shared/style";
import { Input, type InputProps } from "../input";

export interface TimePickerProps extends Omit<InputProps, "type"> {
  /** Time precision in seconds (default: 60; values below 60 display seconds). */
  step?: number | undefined;
}

/**
 * ShinUI TimePicker.
 * Native `<input type="time">` styled through Input, with density scales,
 * labels, validation, and step-based seconds support.
 */
export function TimePicker({ step = 60, className, ...props }: TimePickerProps) {
  return <Input type="time" step={step} className={cn("shin-time-picker", className)} {...props} />;
}
