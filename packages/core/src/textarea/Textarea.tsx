import { cn } from "@punctul/shared/style";
import { FieldError, FieldHelper, FieldLabel, useField } from "../utils/field";
import type { TextareaProps } from "./types";

/**
 * ShinUI Textarea (Pure Server Component - 0 KB JS client).
 * Multi-line text input with constraint validation, density scales,
 * and zero-JS auto-resize via CSS `field-sizing: content`.
 */
export function Textarea({
  className,
  variant = "default",
  density,
  label,
  error,
  description,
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
  const effectiveHelper = description ?? helperText;
  const {
    fieldId: textareaId,
    errorId,
    helperId,
    isInvalid,
    getDescribedBy,
  } = useField({
    id: providedId,
    prefix: "textarea",
    error,
    helperText: effectiveHelper,
    ariaInvalid,
    ariaDescribedBy,
  });
  const countId = showCount && maxLength !== undefined ? `${textareaId}-count` : undefined;

  const currentLength = typeof value === "string" ? value.length : undefined;

  return (
    <div
      className={cn("shin-textarea-container", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      <FieldLabel htmlFor={textareaId} label={label} required={required} />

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
          aria-describedby={getDescribedBy(countId)}
          className={cn("shin-textarea", autoResize && "shin-textarea-autoresize")}
          {...props}
        />
      </div>

      {(error || effectiveHelper || (showCount && maxLength !== undefined)) && (
        <div className="shin-textarea-bottom-row">
          {error ? (
            <FieldError id={errorId}>{error}</FieldError>
          ) : effectiveHelper ? (
            <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>
          ) : (
            <span />
          )}

          {showCount && maxLength !== undefined && (
            <span id={countId} className="shin-textarea-count">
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
