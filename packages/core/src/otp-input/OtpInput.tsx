"use client";

import { useControllableState } from "@punctul/primitives/state";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useId, useState } from "react";
import type { OtpInputProps } from "./types";

/**
 * ShinUI OtpInput.
 * Accessible single-input one-time-code field with visual slots, optional
 * masking, and native autofill support.
 */
export function OtpInput({
  className,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onComplete,
  length = 6,
  mask = false,
  label,
  error,
  helperText,
  density = "default",
  variant = "default",
  id: providedId,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onFocus,
  onBlur,
  ref,
  ...props
}: OtpInputProps) {
  const safeLength = Number.isFinite(length) && length > 0 ? Math.floor(length) : 6;

  const [rawCode, setCode] = useControllableState<string>({
    value: controlledValue,
    defaultValue: defaultValue ?? "",
    onChange: (next) => {
      onValueChange?.(next);
      if (next.length === safeLength) onComplete?.(next);
    },
  });

  const code = rawCode.replace(/\D/g, "").slice(0, safeLength);
  const [focused, setFocused] = useState(false);
  const activeIndex = focused ? Math.min(code.length, safeLength - 1) : -1;

  const generatedId = useId();
  const inputId = providedId || `shin-otp-input-${generatedId}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText && !error ? `${inputId}-helper` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div
      className={cn("shin-otp-input-container", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {label && (
        <label htmlFor={inputId} className="shin-field-label">
          {label}
          {required && (
            <span className="shin-field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className="shin-otp-input-boxes"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {Array.from({ length: safeLength }, (_, index) => {
          const char = code[index];
          return (
            <span
              key={index}
              className="shin-otp-input-slot"
              aria-hidden="true"
              data-filled={char ? "true" : undefined}
              data-active={focused && index === activeIndex ? "true" : undefined}
            >
              {char ? (mask ? "•" : char) : ""}
            </span>
          );
        })}

        <input
          {...props}
          ref={ref}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          // No native maxLength: it truncates a pasted/autofilled code before
          // non-digits are stripped ("123 456" -> "123 45"). The value below is
          // already sliced to `safeLength` after sanitizing.
          value={code}
          disabled={disabled}
          required={required}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
          className="shin-otp-input-native"
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, "").slice(0, safeLength));
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
      </div>

      {error && (
        <span id={errorId} className="shin-field-error" role="alert">
          {error}
        </span>
      )}

      {!error && helperText && (
        <span id={helperId} className="shin-field-helper">
          {helperText}
        </span>
      )}
    </div>
  );
}
