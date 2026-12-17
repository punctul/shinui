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
import type { AnyDatePickerProps, DatePickerProps, RangeDatePickerProps } from "./types";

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
 * Single date picker variant.
 */
function SingleDatePicker(props: DatePickerProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    density = "default",
    variant = "default",
    locale = "default",
    placeholder = "Select date...",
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
    formatDate = defaultFormatDate,
    closeOnSelect = true,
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
    ...restProps
  } = props;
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

  const isDisabled = typeof disabled === "boolean" ? disabled : false;
  const dateDisabledFunc = typeof disabled === "function" ? disabled : undefined;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  const [selectedDate, setSelectedDate] = useControllableState<Date | undefined>({
    value: controlledValue,
    isControlled: isValueControlled,
    defaultValue,
    onChange: onValueChange,
  });
  const mounted = useMounted();
  const formatCalendar = useMemo(
    () => resolveCalendar(locale, calendar).formatId,
    [locale, calendar],
  );

  // Format only after hydration: the server and browser may resolve different
  // default locales, which would otherwise mismatch the SSR text.
  const displayText =
    mounted && selectedDate ? formatDate(selectedDate, locale, formatCalendar) : "";
  const showClear = !children && !isDisabled && Boolean(selectedDate);

  return (
    <DatePickerFieldShell
      {...restProps}
      density={density}
      variant={variant}
      className={className}
      isInvalid={isInvalid}
      showClear={showClear}
      clearLabel="Clear date"
      onClear={() => {
        setSelectedDate(undefined);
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
          <input
            type="hidden"
            name={name}
            disabled={isDisabled || undefined}
            value={selectedDate ? formatDateInput(selectedDate) : ""}
          />
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel="Choose date"
    >
      <Calendar
        mode="single"
        density={density}
        locale={locale}
        calendar={calendar}
        captionLayout={captionLayout}
        showTodayButton={showTodayButton}
        minDate={minDate}
        maxDate={maxDate}
        disabled={isDisabled ? () => true : dateDisabledFunc}
        selected={selectedDate}
        onSelect={(d) => {
          setSelectedDate(d);
          if (closeOnSelect) {
            setOpen(false);
            triggerRef.current?.focus();
          }
        }}
      />
    </DatePickerFieldShell>
  );
}

/** Internal range implementation; the public wrapper fixes `mode="range"`. */
function RangeDatePickerImpl(props: RangeDatePickerProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    density = "default",
    variant = "default",
    locale = "default",
    placeholder = "Select date range...",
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
    formatRange = defaultFormatRange,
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
    ...restProps
  } = props;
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

  const isDisabled = typeof disabled === "boolean" ? disabled : false;
  const dateDisabledFunc = typeof disabled === "function" ? disabled : undefined;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  const [selectedRange, setSelectedRange] = useControllableState<DateRange | undefined>({
    value: controlledValue,
    isControlled: isValueControlled,
    defaultValue,
    onChange: onValueChange,
  });
  const mounted = useMounted();
  const formatCalendar = useMemo(
    () => resolveCalendar(locale, calendar).formatId,
    [locale, calendar],
  );

  const displayText =
    mounted && selectedRange ? formatRange(selectedRange, locale, formatCalendar) : "";
  const showClear = !children && !isDisabled && Boolean(selectedRange?.from);

  return (
    <DatePickerFieldShell
      {...restProps}
      density={density}
      variant={variant}
      className={className}
      isInvalid={isInvalid}
      showClear={showClear}
      clearLabel="Clear date range"
      onClear={() => {
        setSelectedRange(undefined);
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
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel="Choose date range"
    >
      <Calendar
        mode="range"
        density={density}
        locale={locale}
        calendar={calendar}
        captionLayout={captionLayout}
        showTodayButton={showTodayButton}
        minDate={minDate}
        maxDate={maxDate}
        disabled={isDisabled ? () => true : dateDisabledFunc}
        selected={selectedRange}
        onSelect={(range) => {
          setSelectedRange(range);
          if (range?.from && range?.to) {
            setOpen(false);
            triggerRef.current?.focus();
          }
        }}
      />
    </DatePickerFieldShell>
  );
}

interface RangeDatePickerComponentProps extends Omit<RangeDatePickerProps, "mode"> {
  /** Accepted for `DatePicker` parity; the dedicated component always uses range. */
  mode?: "range" | undefined;
}

/** Dedicated range picker; equivalent to `<DatePicker mode="range" />`. */
export function RangeDatePicker({ mode: _mode, ...props }: RangeDatePickerComponentProps) {
  return <RangeDatePickerImpl {...props} mode="range" />;
}

/**
 * ShinUI DatePicker.
 * Popover calendar input with single and range date selection.
 */
export function DatePicker(props: AnyDatePickerProps) {
  if (props.mode === "range") {
    return <RangeDatePickerImpl {...props} />;
  }
  return <SingleDatePicker {...props} />;
}
