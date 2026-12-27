"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { type SyntheticEvent, useRef, useState } from "react";
import { FieldError, FieldHelper, FieldLabel, useField } from "../utils/field";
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
  description,
  helperText,
  density,
  variant = "default",
  id: providedId,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onFocus,
  onBlur,
  onSelect,
  onClick,
  onKeyUp,
  onPaste,
  ref,
  ...props
}: OtpInputProps) {
  const safeLength = Number.isFinite(length) && length > 0 ? Math.floor(length) : 6;
  const isControlled = controlledValue !== undefined;

  const [rawCode, setCode] = useControllableState<string>({
    value: controlledValue,
    defaultValue: defaultValue ?? "",
    onChange: (next) => {
      onValueChange?.(next);
      if (next.length === safeLength) onComplete?.(next);
    },
  });

  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs<HTMLInputElement>(ref, inputRef);

  useFormReset(
    inputRef,
    () => {
      if (!isControlled) setCode(defaultValue ?? "");
    },
    !isControlled,
  );

  const code = rawCode.replace(/\D/g, "").slice(0, safeLength);
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<{ start: number; end: number } | null>(null);

  const syncSelection = (target: HTMLInputElement) => {
    const start = target.selectionStart ?? code.length;
    const end = target.selectionEnd ?? start;
    setSelection({ start, end });
  };

  const activeStart = focused
    ? Math.min(selection ? selection.start : code.length, safeLength - 1)
    : -1;
  const activeEnd = focused
    ? Math.min(
        selection ? Math.max(selection.end - 1, selection.start) : code.length,
        safeLength - 1,
      )
    : -1;

  const effectiveHelper = description ?? helperText;
  const {
    fieldId: inputId,
    errorId,
    helperId,
    isInvalid,
    getDescribedBy,
  } = useField({
    id: providedId,
    prefix: "otp-input",
    error,
    helperText: effectiveHelper,
    ariaInvalid,
    ariaDescribedBy,
  });

  return (
    <div
      className={cn("shin-otp-input-container", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
    >
      <FieldLabel htmlFor={inputId} label={label} required={required} />

      <div
        className="shin-otp-input-boxes"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {Array.from({ length: safeLength }, (_, index) => {
          const char = code[index];
          const isActive = focused && index >= activeStart && index <= activeEnd;
          const showCaret = focused && !char && index === activeStart;
          return (
            <span
              key={index}
              className="shin-otp-input-slot"
              aria-hidden="true"
              data-filled={char ? "true" : undefined}
              data-active={isActive ? "true" : undefined}
            >
              {char ? (
                mask ? (
                  "•"
                ) : (
                  char
                )
              ) : showCaret ? (
                <span className="shin-otp-input-caret" />
              ) : (
                ""
              )}
            </span>
          );
        })}

        <input
          {...props}
          ref={mergedRef}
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
          aria-describedby={getDescribedBy()}
          className="shin-otp-input-native"
          onChange={(event) => {
            const raw = event.target.value;
            const digitsOnly = raw.replace(/\D/g, "");
            // Mid-code typing on an already-full OTP overwrites the slot at the
            // caret instead of silently truncating the trailing digit.
            if (
              digitsOnly.length === safeLength + 1 &&
              code.length === safeLength &&
              event.target.selectionStart !== null &&
              event.target.selectionStart <= safeLength
            ) {
              const insertPos = Math.max(0, event.target.selectionStart - 1);
              const inserted = digitsOnly[insertPos] ?? "";
              const replaced =
                code.slice(0, insertPos) + inserted + code.slice(insertPos + 1, safeLength);
              setCode(replaced);
              const nextCaret = Math.min(insertPos + 1, safeLength);
              setSelection({ start: nextCaret, end: nextCaret });
              requestAnimationFrame(() => {
                inputRef.current?.setSelectionRange?.(nextCaret, nextCaret);
              });
              return;
            }
            const next = digitsOnly.slice(0, safeLength);
            setCode(next);
            const nextPos = Math.min(event.target.selectionStart ?? next.length, next.length);
            setSelection({ start: nextPos, end: nextPos });
          }}
          onPaste={(event) => {
            const digits = event.clipboardData.getData("text").replace(/\D/g, "");
            if (!disabled && !props.readOnly && digits) {
              event.preventDefault();
              const target = event.currentTarget;
              const start = target.selectionStart ?? code.length;
              const end = target.selectionEnd ?? code.length;
              const replacesAll = digits.length >= safeLength;
              const next = replacesAll
                ? digits.slice(0, safeLength)
                : (code.slice(0, start) + digits + code.slice(end)).slice(0, safeLength);
              const nextCaret = replacesAll
                ? next.length
                : Math.min(start + digits.length, safeLength);
              setCode(next);
              setSelection({ start: nextCaret, end: nextCaret });
              requestAnimationFrame(() => {
                inputRef.current?.setSelectionRange?.(nextCaret, nextCaret);
              });
            }
            onPaste?.(event);
          }}
          onSelect={(event: SyntheticEvent<HTMLInputElement>) => {
            syncSelection(event.currentTarget);
            onSelect?.(event);
          }}
          onClick={(event) => {
            syncSelection(event.currentTarget);
            onClick?.(event);
          }}
          onKeyUp={(event) => {
            syncSelection(event.currentTarget);
            onKeyUp?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            syncSelection(event.currentTarget);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            setSelection(null);
            onBlur?.(event);
          }}
        />
      </div>

      {error && <FieldError id={errorId}>{error}</FieldError>}

      {!error && effectiveHelper && <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>}
    </div>
  );
}
