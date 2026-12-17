import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { useId } from "react";
import type { TextareaProps } from "./types";

/**
 * ShinUI Textarea (Pure Server Component - 0 KB JS client).
 * Multi-line text input with constraint validation, density scales,
 * and zero-JS auto-resize via CSS `field-sizing: content`.
 */
export function Textarea({
  className,
  variant = "default",
  density = "default",
  label,
  error,
  helperText,
  autoResize = false,
  showCount = false,
  maxLength,
  value,
  defaultValue,
  id: providedId,
  disabled,
  required,
  rows = 3,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = providedId || `shin-textarea-${generatedId}`;
  const errorId = error ? `${textareaId}-error` : undefined;
  const helperId = helperText && !error ? `${textareaId}-helper` : undefined;
  const countId = showCount && maxLength !== undefined ? `${textareaId}-count` : undefined;
  const isInvalid = !!error || ariaInvalid === true || ariaInvalid === "true";

  const currentLength = typeof value === "string" ? value.length : undefined;

  return (
    <div
      className={cn("shin-textarea-container", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {label && (
        <label htmlFor={textareaId} className="shin-field-label">
          {label}
          {required && (
            <span className="shin-field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className="shin-textarea-wrapper shin-control"
        data-variant={variant}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
      >
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy(ariaDescribedBy, errorId, helperId, countId)}
          className={cn("shin-textarea", autoResize && "shin-textarea-autoresize")}
          {...props}
        />
      </div>

      {(error || helperText || (showCount && maxLength !== undefined)) && (
        <div className="shin-textarea-bottom-row">
          {error ? (
            <span id={errorId} className="shin-field-error" role="alert">
              {error}
            </span>
          ) : helperText ? (
            <span id={helperId} className="shin-field-helper">
              {helperText}
            </span>
          ) : (
            <span />
          )}

          {showCount && maxLength !== undefined && (
            <span
              id={countId}
              className="shin-textarea-count"
              aria-live={currentLength !== undefined ? "polite" : undefined}
            >
              {currentLength !== undefined
                ? `${currentLength} / ${maxLength}`
                : `Max ${maxLength} characters`}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
