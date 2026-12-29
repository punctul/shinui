"use client";

import type { DateRange } from "@punctul/core/calendar";
import { Calendar } from "@punctul/core/calendar";
import { useFormReset } from "@punctul/primitives/form";
import { useMounted } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import {
  formatDateInput,
  getCachedDateTimeFormat,
  isDateAfter,
  isDateBefore,
  isSameDay,
} from "@punctul/shared/date";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { resolveCalendar } from "../calendar/resolve-calendar";
import { renderHasOwnChildren } from "../internal/render/render";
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

function defaultParseInput(text: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

/**
 * Shared single/range picker implementation: one shell for trigger, clear
 * control, hidden form inputs, and the calendar popup.
 */
function DatePickerBase(props: AnyDatePickerProps) {
  const singleProps = props.mode === "range" ? undefined : props;
  const rangeProps = props.mode === "range" ? props : undefined;
  const isRange = rangeProps !== undefined;
  const isEditable = !isRange && Boolean(singleProps?.editable);
  const formatInput = singleProps?.formatInput ?? formatDateInput;
  const parseInput = singleProps?.parseInput ?? defaultParseInput;
  const openCalendarLabel = singleProps?.openCalendarLabel ?? "Open calendar";
  const isValueControlled = Object.hasOwn(props, "value");
  const isOpenControlled = Object.hasOwn(props, "open");
  const {
    density,
    variant = "default",
    locale = "default",
    placeholder = isRange ? "Select date range..." : "Select date...",
    clearLabel = isRange ? "Clear date range" : "Clear date",
    dialogLabel = isRange ? "Choose date range" : "Choose date",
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
    label,
    description,
    error,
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
    editable: _editable,
    formatInput: _formatInput,
    parseInput: _parseInput,
    openCalendarLabel: _openCalendarLabel,
    ...restProps
  } = props as AnyDatePickerProps & {
    formatDate?: unknown;
    formatRange?: unknown;
    closeOnSelect?: unknown;
    editable?: unknown;
    formatInput?: unknown;
    parseInput?: unknown;
    openCalendarLabel?: unknown;
  };
  const formatDate = singleProps?.formatDate ?? defaultFormatDate;
  const formatRange = rangeProps?.formatRange ?? defaultFormatRange;
  const closeOnSelect = singleProps?.closeOnSelect ?? true;

  const editableControlRef = useRef<HTMLDivElement | null>(null);
  const { open, setOpen, triggerRef, contentId, present, surfaceRef, state } = useDatePickerPopup({
    open: controlledOpen,
    isControlled: isOpenControlled,
    defaultOpen,
    onOpenChange,
    placement,
    strategy,
    ignoreRefs: isEditable ? [editableControlRef] : undefined,
    anchorRef: isEditable ? editableControlRef : undefined,
  });
  useCalendarAutoFocus(open, contentId);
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
  const [draftState, setDraftState] = useState<
    | {
        text: string;
        baseTime: number | undefined;
        baseValue: DatePickerSelection;
        invalid: boolean;
      }
    | undefined
  >(undefined);
  useEffect(() => {
    if (!isEditable || !open) return;
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === KEYS.Escape) setDraftState(undefined);
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isEditable, open]);
  const resetAnchorRef = useRef<HTMLDivElement | null>(null);
  useFormReset(
    resetAnchorRef,
    () => {
      if (!isValueControlled) setSelection(defaultValue as DatePickerSelection);
      setDraftState(undefined);
    },
    !isValueControlled || isEditable,
  );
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

  const isValidDate = (d: Date | undefined): d is Date =>
    d instanceof Date && !Number.isNaN(d.getTime());
  const validSelectedDate = isValidDate(selectedDate) ? selectedDate : undefined;
  const committedInputTime = validSelectedDate?.getTime();
  const activeDraft =
    draftState &&
    draftState.baseTime === committedInputTime &&
    draftState.baseValue === (controlledValue as DatePickerSelection)
      ? draftState.text
      : undefined;
  const activeInputInvalid = activeDraft !== undefined && draftState?.invalid === true;
  const formattedInputValue =
    isEditable && mounted && validSelectedDate ? formatInput(validSelectedDate) : "";
  const inputValue = activeDraft ?? formattedInputValue;
  const validRange =
    selectedRange && isValidDate(selectedRange.from)
      ? {
          from: selectedRange.from,
          ...(isValidDate(selectedRange.to) ? { to: selectedRange.to } : {}),
        }
      : undefined;
  const displayText = !mounted
    ? ""
    : isRange
      ? validRange
        ? formatRange(validRange, locale, formatCalendar)
        : ""
      : validSelectedDate
        ? formatDate(validSelectedDate, locale, formatCalendar)
        : "";
  const showClear =
    !children && !isDisabled && Boolean(isRange ? validRange?.from : validSelectedDate);
  const syncEditableValidity = (invalid: boolean) => {
    if (triggerRef.current instanceof HTMLInputElement) {
      triggerRef.current.setCustomValidity(invalid ? "Enter a valid date" : "");
    }
  };
  useEffect(() => {
    if (isEditable) syncEditableValidity(activeInputInvalid);
  });
  const isParsedDateAllowed = (date: Date): boolean => {
    if (isDisabled) return false;
    if (minDate && isDateBefore(date, minDate) && !isSameDay(date, minDate)) return false;
    if (maxDate && isDateAfter(date, maxDate) && !isSameDay(date, maxDate)) return false;
    if (dateDisabledFunc?.(date)) return false;
    return true;
  };
  const commitDraft = () => {
    const draft = activeDraft;
    if (!isEditable || draft === undefined) return;
    if (draft === "") {
      syncEditableValidity(false);
      setSelection(undefined);
      setDraftState(undefined);
      return;
    }
    const parsed = parseInput(draft);
    if (
      !(parsed instanceof Date) ||
      Number.isNaN(parsed.getTime()) ||
      !isParsedDateAllowed(parsed)
    ) {
      syncEditableValidity(true);
      setDraftState((prev) => (prev ? { ...prev, invalid: true } : prev));
      return;
    }
    syncEditableValidity(false);
    setSelection(parsed);
    setDraftState(undefined);
  };
  const handleEditableKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isEditable) return;
    if (event.key === KEYS.Enter) {
      event.preventDefault();
      commitDraft();
      if (open) setOpen(false);
      return;
    }
    if (event.key === KEYS.Escape) {
      if (activeDraft === undefined && !activeInputInvalid && !open) return;
      event.preventDefault();
      event.stopPropagation();
      syncEditableValidity(false);
      setDraftState(undefined);
      if (open) setOpen(false);
      return;
    }
    if (!isDisabled && !open && (event.key === KEYS.ArrowDown || event.key === KEYS.ArrowUp)) {
      event.preventDefault();
      setOpen(true);
    }
  };
  const handleEditableBlur = () => {
    if (!isEditable) return;
    commitDraft();
  };
  const handleEditableChange = (value: string) => {
    syncEditableValidity(false);
    setDraftState((prev) =>
      prev &&
      prev.baseTime === committedInputTime &&
      prev.baseValue === (controlledValue as DatePickerSelection)
        ? { ...prev, text: value, invalid: false }
        : {
            text: value,
            baseTime: committedInputTime,
            baseValue: controlledValue as DatePickerSelection,
            invalid: false,
          },
    );
  };
  const effectiveInvalid = isInvalid || activeInputInvalid;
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
      rootRef={resetAnchorRef}
      density={density}
      variant={variant}
      className={className}
      isInvalid={effectiveInvalid}
      showClear={showClear}
      clearLabel={clearLabel}
      onClear={() => {
        syncEditableValidity(false);
        setSelection(undefined);
        setDraftState(undefined);
        triggerRef.current?.focus();
      }}
      render={render}
      triggerId={id}
      required={required}
      label={label}
      description={description}
      error={error}
      ariaLabel={
        ariaLabel && !children && !isEditable
          ? `${ariaLabel}: ${displayText || placeholder}`
          : ariaLabel
      }
      ariaLabelledBy={ariaLabelledBy}
      ariaInvalid={activeInputInvalid ? "true" : ariaInvalid}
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
      editable={
        isEditable
          ? {
              name,
              value: inputValue,
              placeholder,
              openCalendarLabel,
              onChange: handleEditableChange,
              onKeyDown: handleEditableKeyDown,
              onBlur: handleEditableBlur,
              controlRef: editableControlRef,
            }
          : undefined
      }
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
                value={validRange?.from ? formatDateInput(validRange.from) : ""}
                data-shin-required={required || undefined}
              />
              <input
                type="hidden"
                name={`${name}-end`}
                disabled={isDisabled || undefined}
                value={validRange?.to ? formatDateInput(validRange.to) : ""}
              />
              {required && validRange?.from && !validRange?.to ? (
                <input
                  type="hidden"
                  data-shin-name={name}
                  data-shin-required
                  disabled={isDisabled || undefined}
                />
              ) : null}
            </>
          ) : (
            <input
              type="hidden"
              name={name}
              disabled={isDisabled || undefined}
              value={validSelectedDate ? formatDateInput(validSelectedDate) : ""}
              data-shin-required={required || undefined}
            />
          )
        ) : null
      }
      present={present}
      surfaceRef={surfaceRef}
      state={state}
      dialogLabel={dialogLabel}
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
            setDraftState(undefined);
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
