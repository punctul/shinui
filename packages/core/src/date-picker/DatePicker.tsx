"use client";

import type { DateRange } from "@punctul/core/calendar";
import { Calendar } from "@punctul/core/calendar";
import { useMounted } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { formatDateInput, getCachedDateTimeFormat } from "@punctul/shared/date";
import { useMemo } from "react";
import { resolveCalendar } from "../calendar/resolve-calendar";
import { renderHasOwnChildren } from "../utils/render";
import {
  DatePickerFieldShell,
  DatePickerTriggerContent,
  useCalendarAutoFocus,
  useDatePickerPopup,
} from "./DatePickerPopup";
import type { AnyDatePickerProps, RangeDatePickerProps } from "./types";

type DatePickerSelection = Date | DateRange | undefined;

function defaultFormatDate(date: Date, locale = "default", calendar?: string): string {
  return getCachedDateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(calendar ? { calendar } : {}),
  }).format(date);
}

function defaultFormatRange(range: DateRange, locale = "default", calendar?: string): string {
  if (!range.from && !range.to) return "";
  if (range.from && !range.to) return `${defaultFormatDate(range.from, locale, calendar)} – ...`;
  if (range.from && range.to) {
    return `${defaultFormatDate(range.from, locale, calendar)} – ${defaultFormatDate(
      range.to,
      locale,
      calendar,
    )}`;
  }
  return "";
}

/**
 * Shared single/range picker implementation: one shell for trigger, clear
 * control, hidden form inputs, and the calendar popup.
 */
function DatePickerBase(props: AnyDatePickerProps) {
  const singleProps = props.mode === "range" ? undefined : props;
  const rangeProps = props.mode === "range" ? props : undefined;
  const isRange = rangeProps !== undefined;
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    density = "default",
    variant = "default",
    locale = "default",
    placeholder = isRange ? "Select date range..." : "Select date...",
    placement = "bottom-start",
    strategy = "absolute",
    minDate,
    maxDate,
    disabled = false,
    name,
    calendar,
    captionLayout = "label",
    showTodayButton = false,
    className,
    value: controlledValue,
    defaultValue,
    onValueChange,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    render,
    children,
    id,
    required,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    "aria-required": ariaRequired,
    "aria-errormessage": ariaErrormessage,
    mode: _mode,
    formatDate: _formatDate,
    formatRange: _formatRange,
    closeOnSelect: _closeOnSelect,
    ...restProps
  } = props as AnyDatePickerProps & {
    formatDate?: unknown;
    formatRange?: unknown;
    closeOnSelect?: unknown;
  };
  const formatDate = singleProps?.formatDate ?? defaultFormatDate;
  const formatRange = rangeProps?.formatRange ?? defaultFormatRange;
  const closeOnSelect = singleProps?.closeOnSelect ?? true;

  const { open, setOpen, triggerRef, contentId, present, surfaceRef, state } = useDatePickerPopup({
    open: controlledOpen,
    isControlled: isOpenControlled,
    defaultOpen,
    onOpenChange,
    placement,
    strategy,
  });
  useCalendarAutoFocus(open, contentId);
  // Keep the popup mounted while its exit transition plays.

  const handleValueChange = (next: DatePickerSelection) => {
    if (!onValueChange) return;
    if (rangeProps) {
      (onValueChange as (range: DateRange | undefined) => void)(next as DateRange | undefined);
    } else {
      (onValueChange as (date: Date | undefined) => void)(next as Date | undefined);
    }
  };

  const [selection, setSelection] = useControllableState<DatePickerSelection>({
    value: controlledValue as DatePickerSelection,
    isControlled: isValueControlled,
    defaultValue: defaultValue as DatePickerSelection,
    onChange: handleValueChange,
  });
  const mounted = useMounted();
  const formatCalendar = useMemo(
    () => resolveCalendar(locale, calendar).formatId,
    [locale, calendar],
  );

  const isDisabled = typeof disabled === "boolean" ? disabled : false;
  const dateDisabledFunc = typeof disabled === "function" ? disabled : undefined;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";
  const selectedDate = isRange ? undefined : (selection as Date | undefined);
  const selectedRange = isRange ? (selection as DateRange | undefined) : undefined;

  const displayText = !mounted
    ? ""
    : isRange
      ? selectedRange
        ? formatRange(selectedRange, locale, formatCalendar)
        : ""
      : selectedDate
        ? formatDate(selectedDate, locale, formatCalendar)
        : "";
  const showClear =
    !children && !isDisabled && Boolean(isRange ? selectedRange?.from : selectedDate);
  const calendarProps = {
    density,
    locale,
    calendar,
    captionLayout,
    showTodayButton,
    minDate,
    maxDate,
    disabled: isDisabled ? () => true : dateDisabledFunc,
  };

  return (
    <DatePickerFieldShell
      {...restProps}
      density={density}
      variant={variant}
      className={className}
      isInvalid={isInvalid}
      showClear={showClear}
      clearLabel={isRange ? "Clear date range" : "Clear date"}
      onClear={() => {
        setSelection(undefined);
        triggerRef.current?.focus();
      }}
      render={render}
      triggerId={id}
      required={required}
      ariaLabel={ariaLabel && !children ? `${ariaLabel}: ${displayText || placeholder}` : ariaLabel}
      ariaLabelledBy={ariaLabelledBy}
      ariaInvalid={ariaInvalid}
      ariaDescribedBy={ariaDescribedBy}
      ariaRequired={ariaRequired}
      ariaErrormessage={ariaErrormessage}
      isDisabled={isDisabled}
      isOpen={open}
      onToggle={() => {
        if (isDisabled) return;
        setOpen((prev) => !prev);
      }}
      triggerRef={triggerRef}
      contentId={contentId}
      triggerContent={
        children ??
        (renderHasOwnChildren(render) ? undefined : (
          <DatePickerTriggerContent displayText={displayText} placeholder={placeholder} />
        ))
      }
      hiddenInputs={
        name ? (
          isRange ? (
            <>
              <input
                type="hidden"
                name={name}
                disabled={isDisabled || undefined}
                value={selectedRange?.from ? formatDateInput(selectedRange.from) : ""}
              />
              <input
                type="hidden"
                name={`${name}-end`}
                disabled={isDisabled || undefined}
                value={selectedRange?.to ? formatDateInput(selectedRange.to) : ""}
              />
            </>
          ) : (
            <input
              type="hidden"
              name={name}
              disabled={isDisabled || undefined}
              value={selectedDate ? formatDateInput(selectedDate) : ""}
            />
          )
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel={isRange ? "Choose date range" : "Choose date"}
    >
      {isRange ? (
        <Calendar
          {...calendarProps}
          mode="range"
          selected={selectedRange}
          onSelect={(range) => {
            setSelection(range);
            if (range?.from && range?.to) {
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
        />
      ) : (
        <Calendar
          {...calendarProps}
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            setSelection(date);
            if (closeOnSelect) {
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
        />
      )}
    </DatePickerFieldShell>
  );
}

interface RangeDatePickerComponentProps extends Omit<RangeDatePickerProps, "mode"> {
  /** Accepted for `DatePicker` parity; the dedicated component always uses range. */
  mode?: "range" | undefined;
}

/** Dedicated range picker; equivalent to `<DatePicker mode="range" />`. */
export function RangeDatePicker({ mode: _mode, ...props }: RangeDatePickerComponentProps) {
  return <DatePickerBase {...props} mode="range" />;
}

/**
 * ShinUI DatePicker.
 * Popover calendar input with single and range date selection.
 */
export function DatePicker(props: AnyDatePickerProps) {
  return <DatePickerBase {...props} />;
}
