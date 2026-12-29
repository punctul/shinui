"use client";

import { Calendar } from "@punctul/core/calendar";
import { useFormReset } from "@punctul/primitives/form";
import { useMounted } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import {
  formatDateTimeInput,
  formatTimeInput,
  getCachedDateTimeFormat,
  getTimeParts,
  isSameDay,
  parseTimeInput,
  roundTimeToStep,
  type TimeParts,
  withTime,
} from "@punctul/shared/date";
import { clamp } from "@punctul/shared/math";
import { type ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../button";
import { resolveCalendar } from "../calendar/resolve-calendar";
import {
  DatePickerFieldShell,
  DatePickerTriggerContent,
  useCalendarAutoFocus,
  useDatePickerPopup,
} from "../date-picker/DatePickerPopup";
import { Input } from "../input";
import { renderHasOwnChildren } from "../internal/render/render";
import type { DateTimePickerProps } from "./types";

const TIME_REFERENCE_DATE = new Date(2000, 0, 1);

function defaultFormatDateTime(
  date: Date,
  locale: string,
  calendar: string | undefined,
  includeSeconds: boolean,
): string {
  return getCachedDateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...(includeSeconds ? { second: "2-digit" as const } : {}),
    ...(calendar ? { calendar } : {}),
  }).format(date);
}

function normalizeStep(step: number | undefined): number {
  if (step === undefined || !Number.isFinite(step) || step <= 0) return 60;
  return clamp(Math.trunc(step), 1, 86400);
}

function normalizeTime(time: TimeParts, includeSeconds: boolean): TimeParts {
  return {
    hours: clamp(Math.trunc(time.hours), 0, 23),
    minutes: clamp(Math.trunc(time.minutes), 0, 59),
    seconds: includeSeconds ? clamp(Math.trunc(time.seconds ?? 0), 0, 59) : 0,
  };
}

function clampDateTime(
  date: Date,
  minDate: Date | undefined,
  maxDate: Date | undefined,
  includeSeconds: boolean,
): Date {
  if (minDate && date.getTime() < minDate.getTime()) {
    return new Date(minDate);
  }
  if (maxDate && date.getTime() > maxDate.getTime()) {
    const clamped = new Date(maxDate);
    if (!includeSeconds) {
      clamped.setSeconds(0, 0);
      if (minDate && clamped.getTime() < minDate.getTime()) {
        return new Date(minDate);
      }
    }
    return clamped;
  }
  return date;
}

/**
 * ShinUI DateTimePicker.
 * Popover calendar + native time field with a Done confirmation; commits a
 * local Date in controlled and uncontrolled modes.
 */
export function DateTimePicker(props: DateTimePickerProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    density,
    variant = "default",
    locale = "default",
    placeholder = "Select date and time...",
    clearLabel = "Clear date and time",
    dialogLabel = "Choose date and time",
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
    formatDateTime,
    step,
    defaultTime,
    timeLabel = "Time",
    doneLabel = "Done",
    closeOnSelect = false,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    render,
    children,
    id,
    required,
    label,
    description,
    error,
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

  const isDisabled = typeof disabled === "boolean" ? disabled : false;
  const dateDisabledFunc = typeof disabled === "function" ? disabled : undefined;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  const [selectedDate, setSelectedDate] = useControllableState<Date | undefined>({
    value: controlledValue,
    isControlled: isValueControlled,
    defaultValue,
    onChange: onValueChange,
  });
  const [pendingTime, setPendingTime] = useState<TimeParts | undefined>(undefined);
  const resetAnchorRef = useRef<HTMLDivElement | null>(null);
  useFormReset(
    resetAnchorRef,
    () => {
      if (!isValueControlled) {
        setSelectedDate(defaultValue);
        setPendingTime(undefined);
      }
    },
    !isValueControlled,
  );
  const [mountedTime, setMountedTime] = useState<TimeParts | undefined>(undefined);
  const prevOpenRef = useRef(false);
  const mounted = useMounted();

  const safeStep = normalizeStep(step);
  const showSeconds = safeStep < 60;
  const formatCalendar = useMemo(
    () => resolveCalendar(locale, calendar).formatId,
    [locale, calendar],
  );
  const validSelectedDate =
    selectedDate instanceof Date && !Number.isNaN(selectedDate.getTime())
      ? selectedDate
      : undefined;

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!mounted || defaultTime || validSelectedDate || pendingTime) return;
    if (!mountedTime || justOpened) {
      setMountedTime(roundTimeToStep(getTimeParts(new Date()), safeStep));
    }
  }, [mounted, open, defaultTime, validSelectedDate, pendingTime, safeStep, mountedTime]);

  const fallbackTime: TimeParts = defaultTime
    ? roundTimeToStep(normalizeTime(defaultTime, showSeconds), safeStep)
    : (mountedTime ?? { hours: 0, minutes: 0, seconds: 0 });
  const effectiveTime = normalizeTime(
    validSelectedDate ? getTimeParts(validSelectedDate) : (pendingTime ?? fallbackTime),
    showSeconds,
  );
  const timeValue = formatTimeInput(withTime(TIME_REFERENCE_DATE, effectiveTime), showSeconds);

  const displayText =
    mounted && validSelectedDate
      ? formatDateTime
        ? formatDateTime(validSelectedDate, locale, formatCalendar)
        : defaultFormatDateTime(validSelectedDate, locale, formatCalendar, showSeconds)
      : "";
  const showClear = !children && !isDisabled && Boolean(validSelectedDate);

  const minTime =
    validSelectedDate && minDate && isSameDay(validSelectedDate, minDate)
      ? formatTimeInput(minDate, showSeconds)
      : undefined;
  const maxTime =
    validSelectedDate && maxDate && isSameDay(validSelectedDate, maxDate)
      ? formatTimeInput(maxDate, showSeconds)
      : undefined;

  const closePopup = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(clampDateTime(withTime(date, effectiveTime), minDate, maxDate, showSeconds));
    setPendingTime(undefined);
    if (closeOnSelect) closePopup();
  };

  const handleTimeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = parseTimeInput(event.currentTarget.value);
    if (!next) return;

    if (validSelectedDate) {
      setSelectedDate(
        clampDateTime(withTime(validSelectedDate, next), minDate, maxDate, showSeconds),
      );
    } else {
      setPendingTime(next);
    }
  };

  const handleClear = () => {
    setSelectedDate(undefined);
    setPendingTime(undefined);
    triggerRef.current?.focus();
  };

  return (
    <DatePickerFieldShell
      {...restProps}
      rootRef={resetAnchorRef}
      density={density}
      variant={variant}
      wrapperClassName="shin-date-time-picker"
      contentClassName="shin-date-time-picker-content"
      className={className}
      isInvalid={isInvalid}
      showClear={showClear}
      clearLabel={clearLabel}
      onClear={handleClear}
      render={render}
      triggerId={id}
      required={required}
      label={label}
      description={description}
      error={error}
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
          <DatePickerTriggerContent
            displayText={displayText}
            placeholder={placeholder}
            icon="clock"
          />
        ))
      }
      hiddenInputs={
        name ? (
          <input
            type="hidden"
            name={name}
            disabled={isDisabled || undefined}
            value={validSelectedDate ? formatDateTimeInput(validSelectedDate, showSeconds) : ""}
            data-shin-required={required || undefined}
          />
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel={dialogLabel}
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
        selected={validSelectedDate}
        onSelect={handleDateSelect}
      />

      <div className="shin-date-time-picker-time">
        <Input
          type="time"
          label={timeLabel}
          density={density}
          variant={variant}
          step={safeStep}
          disabled={isDisabled}
          lang={locale === "default" ? undefined : locale}
          min={minTime}
          max={maxTime}
          value={timeValue}
          onChange={handleTimeChange}
        />
        <Button
          type="button"
          variant="solid"
          density={density}
          disabled={isDisabled || (!selectedDate && Boolean(pendingTime))}
          onClick={closePopup}
        >
          {doneLabel}
        </Button>
      </div>
    </DatePickerFieldShell>
  );
}
