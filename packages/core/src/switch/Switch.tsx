"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp, type ShinDensity } from "@punctul/tokens";
import { type ComponentProps, type ReactNode, useRef } from "react";
import { FieldError, FieldHelper, useField } from "../internal/components/field";

export interface SwitchProps extends Omit<ComponentProps<"input">, "type" | "role" | "size"> {
  density?: ShinDensity;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
  /** Canonical helper text shown below the switch when there is no error. */
  description?: ReactNode;
  /** Validation message; sets invalid styling and `aria-invalid` on the input. */
  error?: ReactNode;
  color?: ShinColorProp | undefined;
}

/**
 * ShinUI Switch.
 * Accessible native `<input type="checkbox" role="switch">` with smooth spring transitions.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 *
 * `aria-checked` is kept in sync for both controlled and uncontrolled usage
 * (a static value would go stale once an uncontrolled switch is toggled).
 */
export function Switch({
  className,
  density,
  checked,
  defaultChecked,
  disabled,
  readOnly,
  onCheckedChange,
  onChange,
  onClick,
  label,
  description,
  error,
  id: providedId,
  color,
  style,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...props
}: SwitchProps) {
  const {
    fieldId: inputId,
    errorId,
    helperId,
    isInvalid,
    getDescribedBy,
  } = useField({
    id: providedId,
    prefix: "switch",
    error,
    description,
    ariaInvalid,
    ariaDescribedBy,
  });
  const colorProps = getColorProps(color, style);
  const isControlled = checked !== undefined;
  const hasFieldText = Boolean(description || error);

  const [isChecked, setChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked ?? false,
  });

  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs<HTMLInputElement>(ref, inputRef);

  useFormReset(
    inputRef,
    () => {
      if (!isControlled) setChecked(defaultChecked ?? false);
    },
    !isControlled,
  );

  const control = (
    <label
      className={hasFieldText ? "shin-switch" : cn("shin-switch", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-readonly={readOnly ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...colorProps}
    >
      <input
        ref={mergedRef}
        id={inputId}
        type="checkbox"
        role="switch"
        className="shin-switch-input"
        checked={isChecked}
        disabled={disabled}
        readOnly={readOnly}
        aria-checked={isChecked}
        aria-readonly={readOnly ? "true" : undefined}
        aria-invalid={isInvalid ? "true" : undefined}
        aria-describedby={getDescribedBy()}
        onClick={(e) => {
          if (readOnly) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        onChange={(e) => {
          if (readOnly) return;
          setChecked(e.target.checked);
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...props}
      />
      <span className="shin-switch-track" aria-hidden="true">
        <span className="shin-switch-thumb" />
      </span>
      {label && <span className="shin-switch-label">{label}</span>}
    </label>
  );

  if (!hasFieldText) return control;

  return (
    <div
      className={cn("shin-switch-field", className)}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {control}
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : (
        <FieldHelper id={helperId}>{description}</FieldHelper>
      )}
    </div>
  );
}
