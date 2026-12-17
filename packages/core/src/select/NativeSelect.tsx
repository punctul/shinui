import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useId } from "react";
import type { NativeSelectProps } from "./types";

/**
 * ShinUI NativeSelect (Pure Server Component - 0 KB JS client).
 * Styled native HTML `<select>` with custom SVG chevron, constraint validation,
 * and density scales.
 */
export function NativeSelect({
  className,
  variant = "default",
  density = "default",
  label,
  error,
  helperText,
  placeholder,
  hideChevron = false,
  id: providedId,
  disabled,
  required,
  children,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: NativeSelectProps) {
  const generatedId = useId();
  const selectId = providedId || `shin-select-${generatedId}`;
  const errorId = error ? `${selectId}-error` : undefined;
  const helperId = helperText && !error ? `${selectId}-helper` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";

  return (
    <div
      className={cn("shin-select-container", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {label && (
        <label htmlFor={selectId} className="shin-field-label">
          {label}
          {required && (
            <span className="shin-field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className="shin-select-wrapper shin-control"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          required={required}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
          className="shin-select-native"
          {...props}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {children}
        </select>

        {!hideChevron && (
          <span className="shin-select-chevron" aria-hidden="true">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        )}
      </div>

      {error ? (
        <span id={errorId} className="shin-field-error" role="alert">
          {error}
        </span>
      ) : helperText ? (
        <span id={helperId} className="shin-field-helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
