"use client";

import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { useState } from "react";
import { Input } from "../input/Input";
import type { NumberFieldProps } from "./types";

/**
 * Bad consumer input (invalid BCP 47 locale or currency code) must not crash a
 * controlled field; fall back to plain string formatting and en-US separators.
 */
function createFormatter(
  locale: string | undefined,
  format: Intl.NumberFormatOptions | undefined,
): Intl.NumberFormat | null {
  if (locale === undefined && format === undefined) return null;
  try {
    return new Intl.NumberFormat(locale, format);
  } catch {
    return null;
  }
}

function getNumberSyntax(locale: string | undefined): {
  group: string;
  decimal: string;
  digits: Map<string, string>;
} {
  const digits = new Map<string, string>();
  for (let digit = 0; digit <= 9; digit += 1) {
    digits.set(String(digit), String(digit));
  }

  try {
    const formatter = new Intl.NumberFormat(locale);
    const parts = formatter.formatToParts(12345.6);
    for (let digit = 0; digit <= 9; digit += 1) {
      const localized = formatter.format(digit);
      if (localized.length === 1) digits.set(localized, String(digit));
    }
    return {
      group: parts.find((part) => part.type === "group")?.value ?? "",
      decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
      digits,
    };
  } catch {
    return { group: ",", decimal: ".", digits };
  }
}

/**
 * ShinUI NumberField.
 * Locale-aware numeric input built on the native text input with an optional
 * stepper column, min/max clamping, and Intl formatting.
 */
export function NumberField({
  className,
  value: controlledValue,
  defaultValue,
  onValueChange,
  min,
  max,
  step,
  locale,
  format,
  stepper = true,
  clampOnBlur = true,
  incrementLabel = "Increment",
  decrementLabel = "Decrement",
  mixed = false,
  mixedLabel = "Mixed",
  label,
  error,
  helperText,
  density = "default",
  variant = "default",
  disabled,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  ...props
}: NumberFieldProps) {
  const [value, setValue] = useControllableState<number | null>({
    value: controlledValue,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });

  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [mixedState, setMixedState] = useState({ mixed, edited: false });
  if (mixed !== mixedState.mixed) {
    setMixedState({ mixed, edited: false });
  }
  const isMixed = mixed && !mixedState.edited;

  const formatter = createFormatter(locale, format);

  const formatValue = (next: number | null): string => {
    if (next === null) return "";
    return formatter ? formatter.format(next) : String(next);
  };

  const parseValue = (raw: string): number | null => {
    if (raw.trim() === "") return null;

    const { group, decimal, digits } = getNumberSyntax(locale);

    const withoutGroups = group ? raw.split(group).join("") : raw;
    const asciiDigits = withoutGroups.replace(/\p{Nd}/gu, (char) => digits.get(char) ?? "");
    const normalized = asciiDigits
      .replace(/\s/g, "")
      .split(decimal)
      .join(".")
      .replace(/[^0-9.-]/g, "");

    if (normalized === "" || normalized === "-" || normalized === "." || normalized === "-.") {
      return null;
    }

    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) return null;
    // Percent style formats 0.25 as "25%"; typed text must scale back down.
    return format?.style === "percent" ? parsed / 100 : parsed;
  };

  // Keep the focused draft in sync with external value changes without
  // clobbering in-progress typing whose parsed value already matches.
  const [prevValue, setPrevValue] = useState(value);
  if (!Object.is(prevValue, value)) {
    setPrevValue(value);
    if (focused && !isMixed && !Object.is(parseValue(draft), value)) {
      setDraft(formatValue(value));
    }
  }

  const lowerBound = min !== undefined && Number.isFinite(min) ? min : -Infinity;
  const upperBound = max !== undefined && Number.isFinite(max) ? max : Infinity;
  const clampToBounds = (next: number): number => clamp(next, lowerBound, upperBound);

  const requestedStep = step ?? 1;
  const safeStep = Number.isFinite(requestedStep) && requestedStep > 0 ? requestedStep : 1;

  const stepValue = (direction: 1 | -1) => {
    if (isMixed) return;
    const stepped = clampToBounds((value ?? 0) + direction * safeStep);
    // Addition exposes binary float noise (0.2 + 0.1 -> 0.30000000000000004)
    // in the unformatted display. Keep 15 significant digits, enough for any
    // real input, without touching integer steps.
    const next = Number.isInteger(stepped) ? stepped : Number.parseFloat(stepped.toPrecision(15));
    setValue(next);
    if (focused) setDraft(formatValue(next));
  };

  const atMin = value !== null && min !== undefined && value <= min;
  const atMax = value !== null && max !== undefined && value >= max;

  const formattedValue = formatValue(value);
  const displayValue = isMixed ? "" : focused ? draft : formattedValue;

  const stepperSlot = stepper ? (
    <span className="shin-number-field-stepper">
      <button
        type="button"
        tabIndex={-1}
        className="shin-number-field-stepper-button"
        aria-label={incrementLabel}
        disabled={disabled || isMixed || atMax}
        onClick={() => stepValue(1)}
      >
        <svg
          aria-hidden="true"
          className="shin-number-field-stepper-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 15 12 9 18 15" />
        </svg>
      </button>

      <button
        type="button"
        tabIndex={-1}
        className="shin-number-field-stepper-button"
        aria-label={decrementLabel}
        disabled={disabled || isMixed || atMin}
        onClick={() => stepValue(-1)}
      >
        <svg
          aria-hidden="true"
          className="shin-number-field-stepper-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </span>
  ) : undefined;

  return (
    <Input
      {...props}
      ref={ref}
      className={cn("shin-number-field", className)}
      type="text"
      inputMode="decimal"
      role="spinbutton"
      placeholder={isMixed ? mixedLabel : props.placeholder}
      value={displayValue}
      data-mixed={isMixed ? "true" : undefined}
      onChange={(event) => {
        const raw = event.target.value;
        const wasMixed = isMixed;
        setDraft(raw);
        if (mixedState.mixed && !mixedState.edited) {
          setMixedState((prev) => ({ ...prev, edited: true }));
        }
        const parsed = parseValue(raw);
        setValue(parsed);
        // Exiting mixed with the same underlying value bypasses useControllableState's Object.is guard.
        if (wasMixed && Object.is(parsed, value)) {
          onValueChange?.(parsed);
        }
      }}
      onFocus={(event) => {
        setDraft(isMixed ? "" : formatValue(value));
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (isMixed) {
          setFocused(false);
          setDraft("");
          onBlur?.(event);
          return;
        }
        const parsed = parseValue(event.target.value);
        const next = parsed === null ? null : clampOnBlur ? clampToBounds(parsed) : parsed;
        setValue(next);
        setDraft(formatValue(next));
        setFocused(false);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || isMixed) return;

        if (event.key === KEYS.Enter) {
          const parsed = parseValue(event.currentTarget.value);
          const next = parsed === null ? null : clampOnBlur ? clampToBounds(parsed) : parsed;
          setValue(next);
          setDraft(formatValue(next));
          return;
        }

        if (event.key === KEYS.ArrowUp || event.key === KEYS.ArrowDown) {
          event.preventDefault();
          stepValue(event.key === KEYS.ArrowUp ? 1 : -1);
        }
      }}
      disabled={disabled}
      variant={variant}
      density={density}
      label={label}
      error={error}
      helperText={helperText}
      rightSlot={stepperSlot}
      aria-valuenow={isMixed ? undefined : (value ?? undefined)}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={isMixed ? mixedLabel : value === null ? undefined : formattedValue}
    />
  );
}
