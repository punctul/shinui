import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import { type ComponentProps, type ReactNode, useId } from "react";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  variant?: ShinFieldVariant;
  density?: ShinDensity;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
}

/**
 * ShinUI Input.
 * Native text input with constraint validation, density scales, and slot extensibility.
 */
export function Input({
  className,
  variant = "default",
  density = "default",
  label,
  error,
  helperText,
  leftSlot,
  rightSlot,
  id: providedId,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = providedId || `shin-input-${generatedId}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText && !error ? `${inputId}-helper` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div
      className={cn("shin-input-container", className)}
      data-density={density}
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
        className="shin-input-wrapper shin-control"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {leftSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-left">{leftSlot}</span>
        )}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
          className="shin-input"
          {...props}
        />

        {rightSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-right">{rightSlot}</span>
        )}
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
