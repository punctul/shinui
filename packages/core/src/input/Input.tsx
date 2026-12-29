import { cn } from "@punctul/shared/style";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";
import { FieldError, FieldHelper, FieldLabel, useField } from "../internal/components/field";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  variant?: ShinFieldVariant;
  density?: ShinDensity | undefined;
  label?: ReactNode;
  error?: ReactNode;
  /** Canonical helper text shown below the input when there is no error. */
  description?: ReactNode;
  /** Logical inline-start slot. */
  startSlot?: ReactNode;
  /** Logical inline-end slot. */
  endSlot?: ReactNode;
}

/**
 * ShinUI Input.
 * Native text input with constraint validation, density scales, and slot extensibility.
 */
export function Input({
  className,
  variant = "default",
  density,
  label,
  error,
  description,
  startSlot,
  endSlot,
  id: providedId,
  disabled,
  required,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: InputProps) {
  const {
    fieldId: inputId,
    errorId,
    helperId,
    isInvalid,
    getDescribedBy,
  } = useField({
    id: providedId,
    prefix: "input",
    error,
    description,
    ariaInvalid,
    ariaDescribedBy,
  });

  return (
    <div
      className={cn("shin-input-container", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      <FieldLabel htmlFor={inputId} label={label} required={required} />

      <div
        className="shin-input-wrapper shin-control"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        {startSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-start">{startSlot}</span>
        )}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={getDescribedBy()}
          className="shin-input"
          {...props}
        />

        {endSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-end">{endSlot}</span>
        )}
      </div>

      {error && <FieldError id={errorId}>{error}</FieldError>}

      {!error && description && <FieldHelper id={helperId}>{description}</FieldHelper>}
    </div>
  );
}
