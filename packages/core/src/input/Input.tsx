import { cn } from "@punctul/shared/style";
import type { ShinDensity, ShinFieldVariant } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";
import { FieldError, FieldHelper, FieldLabel, useField } from "../utils/field";

export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  variant?: ShinFieldVariant;
  density?: ShinDensity | undefined;
  label?: ReactNode;
  error?: ReactNode;
  /** Canonical helper text shown below the input when there is no error. */
  description?: ReactNode;
  /** @deprecated Use `description` instead. */
  helperText?: ReactNode;
  /** Logical inline-start slot; preferred over the deprecated `leftSlot` alias. */
  startSlot?: ReactNode;
  /** Logical inline-end slot; preferred over the deprecated `rightSlot` alias. */
  endSlot?: ReactNode;
  /** @deprecated Use `startSlot` instead. */
  leftSlot?: ReactNode;
  /** @deprecated Use `endSlot` instead. */
  rightSlot?: ReactNode;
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
  helperText,
  startSlot,
  endSlot,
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
  const effectiveHelper = description ?? helperText;
  const leadingSlot = startSlot ?? leftSlot;
  const trailingSlot = endSlot ?? rightSlot;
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
    helperText: effectiveHelper,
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
        {leadingSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-left">{leadingSlot}</span>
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

        {trailingSlot && (
          <span className="shin-slot shin-input-slot shin-input-slot-right">{trailingSlot}</span>
        )}
      </div>

      {error && <FieldError id={errorId}>{error}</FieldError>}

      {!error && effectiveHelper && <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>}
    </div>
  );
}
