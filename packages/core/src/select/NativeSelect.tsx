import { cn } from "@punctul/shared/style";
import { FieldError, FieldHelper, FieldLabel, useField } from "../utils/field";
import { ChevronDownIcon } from "../utils/icons";
import type { NativeSelectProps } from "./types";

/**
 * ShinUI NativeSelect (Pure Server Component - 0 KB JS client).
 * Styled native HTML `<select>` with custom SVG chevron, constraint validation,
 * and density scales.
 */
export function NativeSelect({
  className,
  variant = "default",
  density,
  label,
  description,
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
  defaultValue,
  ...props
}: NativeSelectProps) {
  const effectiveHelper = description ?? helperText;
  const {
    fieldId: selectId,
    errorId,
    helperId,
    isInvalid,
    getDescribedBy,
  } = useField({
    id: providedId,
    prefix: "select",
    error,
    helperText: effectiveHelper,
    ariaInvalid,
    ariaDescribedBy,
  });

  return (
    <div
      className={cn("shin-select-container", className)}
      data-density={density}
      data-invalid={isInvalid ? "true" : undefined}
    >
      <FieldLabel htmlFor={selectId} label={label} required={required} />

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
          aria-describedby={getDescribedBy()}
          className="shin-select-native"
          {...props}
          defaultValue={
            props.value === undefined && defaultValue === undefined && placeholder
              ? ""
              : defaultValue
          }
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
            <ChevronDownIcon />
          </span>
        )}
      </div>

      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : effectiveHelper ? (
        <FieldHelper id={helperId}>{effectiveHelper}</FieldHelper>
      ) : null}
    </div>
  );
}
