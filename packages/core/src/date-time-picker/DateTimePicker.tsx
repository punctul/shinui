"use client";

import { Calendar } from "@punctul/core/calendar";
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
import { TimePicker } from "../time-picker";
import { renderHasOwnChildren } from "../utils/render";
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
    const clamped = new Date(minDate);
    if (!includeSeconds && clamped.getSeconds() === 0 && clamped.getMilliseconds() === 0) {
      clamped.setSeconds(0, 0);
    }
    return clamped;
  }
  if (maxDate && date.getTime() > maxDate.getTime()) {
    const clamped = new Date(maxDate);
    if (!includeSeconds) clamped.setSeconds(0, 0);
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
    density = "default",
    variant = "default",
    locale = "default",
    placeholder = "Select date and time...",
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
  const [mountedTime, setMountedTime] = useState<TimeParts | undefined>(undefined);
  const prevOpenRef = useRef(false);
  const mounted = useMounted();

  const safeStep = normalizeStep(step);
  const showSeconds = safeStep < 60;
  const formatCalendar = useMemo(
    () => resolveCalendar(locale, calendar).formatId,
    [locale, calendar],
  );

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!mounted || defaultTime || selectedDate || pendingTime) return;
    if (!mountedTime || justOpened) {
      setMountedTime(roundTimeToStep(getTimeParts(new Date()), safeStep));
    }
  }, [mounted, open, defaultTime, selectedDate, pendingTime, safeStep, mountedTime]);

  const fallbackTime: TimeParts = defaultTime
    ? roundTimeToStep(normalizeTime(defaultTime, showSeconds), safeStep)
    : (mountedTime ?? { hours: 0, minutes: 0, seconds: 0 });
  const effectiveTime = normalizeTime(
    selectedDate ? getTimeParts(selectedDate) : (pendingTime ?? fallbackTime),
    showSeconds,
  );
  const timeValue = formatTimeInput(withTime(TIME_REFERENCE_DATE, effectiveTime), showSeconds);

  const displayText =
    mounted && selectedDate
      ? formatDateTime
        ? formatDateTime(selectedDate, locale, formatCalendar)
        : defaultFormatDateTime(selectedDate, locale, formatCalendar, showSeconds)
      : "";
  const showClear = !children && !isDisabled && Boolean(selectedDate);

  const minTime =
    selectedDate && minDate && isSameDay(selectedDate, minDate)
      ? formatTimeInput(minDate, showSeconds)
      : undefined;
  const maxTime =
    selectedDate && maxDate && isSameDay(selectedDate, maxDate)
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

    if (selectedDate) {
      setSelectedDate(clampDateTime(withTime(selectedDate, next), minDate, maxDate, showSeconds));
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
      density={density}
      variant={variant}
      wrapperClassName="shin-date-time-picker"
      contentClassName="shin-date-time-picker-content"
      className={className}
      isInvalid={isInvalid}
      showClear={showClear}
      clearLabel="Clear date and time"
      onClear={handleClear}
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
            value={selectedDate ? formatDateTimeInput(selectedDate, showSeconds) : ""}
          />
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel="Choose date and time"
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
        onSelect={handleDateSelect}
      />

      <div className="shin-date-time-picker-time">
        <TimePicker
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
          disabled={isDisabled}
          onClick={closePopup}
        >
          {doneLabel}
        </Button>
      </div>
    </DatePickerFieldShell>
  );
}
