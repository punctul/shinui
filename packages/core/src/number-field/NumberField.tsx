"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useMounted } from "@punctul/primitives/sensors";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { useRef, useState } from "react";
import { Input } from "../input/Input";
import { ChevronDownIcon } from "../internal/components/icons";
import type { NumberFieldProps } from "./types";

const NUMBER_CACHE_LIMIT = 64;
const numberFormatterCache = new Map<string, Intl.NumberFormat | null>();

interface NumberSyntax {
  group: string;
  decimal: string;
  digits: Map<string, string>;
}
const numberSyntaxCache = new Map<string, NumberSyntax>();

function trimNumberCache<T>(cache: Map<string, T>, limit: number): void {
  if (cache.size < limit) return;
  const oldest = cache.keys().next().value;
  if (oldest !== undefined) cache.delete(oldest);
}

/**
 * Bad consumer input (invalid BCP 47 locale or currency code) must not crash a
 * controlled field; fall back to plain string formatting and en-US separators.
 */
function createFormatter(
  locale: string | undefined,
  format: Intl.NumberFormatOptions | undefined,
): Intl.NumberFormat | null {
  if (locale === undefined && format === undefined) return null;
  const key = `${locale ?? ""}\u0000${format === undefined ? "" : JSON.stringify(format)}`;
  if (numberFormatterCache.has(key)) {
    return numberFormatterCache.get(key) ?? null;
  }
  let formatter: Intl.NumberFormat | null = null;
  try {
    formatter = new Intl.NumberFormat(locale, format);
  } catch {
    formatter = null;
  }
  trimNumberCache(numberFormatterCache, NUMBER_CACHE_LIMIT);
  numberFormatterCache.set(key, formatter);
  return formatter;
}

function getNumberSyntax(locale: string | undefined): NumberSyntax {
  const key = locale ?? "";
  const cached = numberSyntaxCache.get(key);
  if (cached) return cached;

  const digits = new Map<string, string>();
  for (let digit = 0; digit <= 9; digit += 1) {
    digits.set(String(digit), String(digit));
  }

  let syntax: NumberSyntax;
  try {
    const formatter = new Intl.NumberFormat(locale);
    const parts = formatter.formatToParts(12345.6);
    for (let digit = 0; digit <= 9; digit += 1) {
      const localized = formatter.format(digit);
      if (localized.length === 1) digits.set(localized, String(digit));
    }
    syntax = {
      group: parts.find((part) => part.type === "group")?.value ?? "",
      decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
      digits,
    };
  } catch {
    syntax = { group: ",", decimal: ".", digits };
  }
  trimNumberCache(numberSyntaxCache, NUMBER_CACHE_LIMIT);
  numberSyntaxCache.set(key, syntax);
  return syntax;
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
  description,
  density,
  variant = "default",
  disabled,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  name,
  ...props
}: NumberFieldProps) {
  const isControlled = controlledValue !== undefined;
  const [value, setValue] = useControllableState<number | null>({
    value: controlledValue,
    defaultValue: defaultValue ?? null,
    onChange: onValueChange,
  });
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedInputRef = useMergedRefs<HTMLInputElement>(ref, inputRef);

  useFormReset(
    inputRef,
    () => {
      if (!isControlled) {
        setValue(defaultValue ?? null);
        setDraft(editValue(defaultValue ?? null));
      }
    },
    !isControlled,
  );

  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const mounted = useMounted();
  // Keep SSR and the hydration pass deterministic (en-US) when no locale is
  // given, then switch to the runtime default locale after mount.
  const effectiveLocale = locale ?? (mounted ? undefined : "en-US");
  const [mixedState, setMixedState] = useState({ mixed, edited: false });
  if (mixed !== mixedState.mixed) {
    setMixedState({ mixed, edited: false });
  }
  const isMixed = mixed && !mixedState.edited;

  const formatter = createFormatter(effectiveLocale, format);

  const formatValue = (next: number | null): string => {
    if (next === null) return "";
    if (formatter) return formatter.format(next);
    // Without a formatter, show the decimal separator that `parseValue` reads:
    // "1.5" parsed with a comma-decimal locale would turn into 15.
    return String(next).replace(".", getNumberSyntax(effectiveLocale).decimal);
  };

  // The text while editing: every digit, no compact suffix or currency/unit symbol, so it
  // can be read back. A percent field still shows 25 for 0.25.
  const editValue = (next: number | null): string => {
    if (next === null) return "";
    const shown = format?.style === "percent" ? Number((next * 100).toPrecision(15)) : next;
    const plain = createFormatter(effectiveLocale, {
      useGrouping: false,
      maximumFractionDigits: 20,
    });
    return plain ? plain.format(shown) : String(shown);
  };

  const parseValue = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (trimmed === "") return null;

    const { group, decimal, digits } = getNumberSyntax(effectiveLocale);
    const isAccountingNegative =
      format?.currencySign === "accounting" && trimmed.startsWith("(") && trimmed.endsWith(")");

    const withoutParens = isAccountingNegative ? trimmed.slice(1, -1) : trimmed;
    const withoutGroups = group ? withoutParens.split(group).join("") : withoutParens;
    const asciiDigits = withoutGroups.replace(/\p{Nd}/gu, (char) => digits.get(char) ?? "");
    const normalized = asciiDigits
      .replace(/[\u2212\u2013]/g, "-")
      .replace(/\s/g, "")
      .split(decimal)
      .join(".")
      .replace(/[^0-9.-]/g, "");

    if (normalized === "" || normalized === "-" || normalized === "." || normalized === "-.") {
      return null;
    }

    const rawParsed = Number(normalized);
    if (!Number.isFinite(rawParsed)) return null;
    const parsed = isAccountingNegative ? -Math.abs(rawParsed) : rawParsed;
    // Percent style formats 0.25 as "25%"; typed text must scale back down.
    return format?.style === "percent" ? parsed / 100 : parsed;
  };

  // Keep the focused draft in sync with external value changes without
  // clobbering in-progress typing whose parsed value already matches.
  const [prevValue, setPrevValue] = useState(value);
  if (!Object.is(prevValue, value)) {
    setPrevValue(value);
    if (focused && !isMixed && !Object.is(parseValue(draft), value)) {
      setDraft(editValue(value));
    }
  }

  const lowerBound = min !== undefined && Number.isFinite(min) ? min : -Infinity;
  const upperBound = max !== undefined && Number.isFinite(max) ? max : Infinity;
  const clampToBounds = (next: number): number => clamp(next, lowerBound, upperBound);

  // Blur or Enter on untouched text keeps the exact value.
  const commitDraft = (raw: string): void => {
    const parsed = raw === editValue(value) ? value : parseValue(raw);
    const next = parsed === null ? null : clampOnBlur ? clampToBounds(parsed) : parsed;
    setValue(next);
    setDraft(editValue(next));
  };

  // A percent field stores 0.25 for "25%", so one step is one percentage point.
  const defaultStep = format?.style === "percent" ? 0.01 : 1;
  const safeStep = step !== undefined && Number.isFinite(step) && step > 0 ? step : defaultStep;

  const isReadOnly = Boolean(props.readOnly);

  const stepValue = (direction: 1 | -1, multiplier = 1) => {
    if (isMixed || disabled || isReadOnly) return;
    const stepped = clampToBounds((value ?? 0) + direction * safeStep * multiplier);
    // Addition exposes binary float noise (0.2 + 0.1 -> 0.30000000000000004)
    // in the unformatted display. Keep 15 significant digits, enough for any
    // real input, without touching integer steps.
    const next = Number.isInteger(stepped) ? stepped : Number.parseFloat(stepped.toPrecision(15));
    setValue(next);
    if (focused) setDraft(editValue(next));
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
        disabled={disabled || isReadOnly || isMixed || atMax}
        onMouseDown={(event) => event.preventDefault()}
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
        disabled={disabled || isReadOnly || isMixed || atMin}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => stepValue(-1)}
      >
        <ChevronDownIcon className="shin-number-field-stepper-icon" />
      </button>
    </span>
  ) : undefined;

  // Placed before `{...props}` so consumers can override `inputMode` (e.g.
  // `inputMode="text"` for negative input on iOS decimal keypads).
  const field = (
    <Input
      inputMode="decimal"
      {...props}
      ref={mergedInputRef}
      className={cn("shin-number-field", className)}
      type="text"
      role="spinbutton"
      placeholder={isMixed ? mixedLabel : props.placeholder}
      value={displayValue}
      data-shin-name={name}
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
        setDraft(isMixed ? "" : editValue(value));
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
        commitDraft(event.target.value);
        setFocused(false);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || isMixed || isReadOnly) return;

        if (event.key === KEYS.Enter) {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          commitDraft(event.currentTarget.value);
          return;
        }

        if (event.key === KEYS.ArrowUp || event.key === KEYS.ArrowDown) {
          event.preventDefault();
          stepValue(event.key === KEYS.ArrowUp ? 1 : -1);
        } else if (event.key === KEYS.PageUp || event.key === KEYS.PageDown) {
          event.preventDefault();
          stepValue(event.key === KEYS.PageUp ? 1 : -1, 10);
        } else if (
          event.key === KEYS.Home &&
          min !== undefined &&
          (event.shiftKey || event.ctrlKey || event.currentTarget.value === "")
        ) {
          event.preventDefault();
          setValue(min);
          if (focused) setDraft(editValue(min));
        } else if (
          event.key === KEYS.End &&
          max !== undefined &&
          (event.shiftKey || event.ctrlKey || event.currentTarget.value === "")
        ) {
          event.preventDefault();
          setValue(max);
          if (focused) setDraft(editValue(max));
        }
      }}
      disabled={disabled}
      variant={variant}
      density={density}
      label={label}
      error={error}
      description={description}
      endSlot={stepperSlot}
      aria-valuenow={isMixed ? undefined : (value ?? undefined)}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={isMixed ? mixedLabel : value === null ? undefined : formattedValue}
    />
  );

  if (!name) return field;
  // The visible input holds formatted text ("$1,234.50"); submit the number.
  return (
    <>
      {field}
      <input
        type="hidden"
        name={name}
        form={props.form}
        disabled={disabled || undefined}
        value={isMixed || value === null ? "" : String(value)}
      />
    </>
  );
}
