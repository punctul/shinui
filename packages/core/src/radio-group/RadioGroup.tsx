"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs, useSlidingIndicator } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { useId, useMemo, useRef } from "react";
import { FieldError, FieldHelper } from "../utils/field";
import { RadioGroupContext, useRadioGroupContext } from "./RadioGroupContext";
import type { RadioGroupItemProps, RadioGroupProps } from "./types";

/**
 * ShinUI RadioGroup Root.
 * Groups native radio options with controlled/uncontrolled state synchronization.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function RadioGroup(props: RadioGroupProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    className,
    value: controlledValue,
    defaultValue,
    onValueChange,
    name: providedName,
    disabled = false,
    required,
    density,
    orientation,
    variant = "default",
    color,
    style,
    label,
    description,
    error,
    children,
    ref: forwardedRef,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    "aria-labelledby": ariaLabelledBy,
    ...restProps
  } = props;
  const generatedName = useId();
  const generatedFieldId = useId();
  const groupName = providedName || `shin-radio-group-${generatedName}`;
  const fieldId = `shin-radio-group-${generatedFieldId}`;
  const labelId = `${fieldId}-label`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = description && !error ? `${fieldId}-helper` : undefined;
  const resolvedOrientation = orientation ?? (variant !== "default" ? "horizontal" : "vertical");
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";
  const hasField = Boolean(label || description || error);

  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange: (next) => {
      if (next !== undefined) onValueChange?.(next);
    },
    isControlled: isValueControlled,
  });

  const resetAnchorRef = useRef<HTMLDivElement | null>(null);
  useFormReset(
    resetAnchorRef,
    () => {
      if (!isValueControlled) setValue(defaultValue);
    },
    !isValueControlled,
  );

  // Mirrors the Tabs soft indicator: measure the active option and move one
  // absolutely-positioned overlay instead of animating each item's background.
  const { containerRef: groupRef, indicatorRef } = useSlidingIndicator<HTMLDivElement>({
    enabled: variant === "soft",
    updateKey: `${value ?? ""}:${density ?? "inherit"}:${resolvedOrientation}:${variant}`,
    resolveTarget: (group) => {
      const checked = group.querySelector<HTMLInputElement>(".shin-radio-input:checked");
      return checked?.closest<HTMLElement>(".shin-radio-item") ?? null;
    },
  });
  const mergedGroupRef = useMergedRefs<HTMLDivElement>(forwardedRef, groupRef, resetAnchorRef);

  const colorProps = getColorProps(color, style);

  const contextValue = useMemo(
    () => ({
      value,
      onValueChange: (next: string) => setValue(next),
      name: groupName,
      disabled,
      required,
      density,
      color,
    }),
    [value, setValue, groupName, disabled, required, density, color],
  );

  const radiogroup = (
    <div
      ref={mergedGroupRef}
      role="radiogroup"
      aria-orientation={resolvedOrientation}
      aria-invalid={isInvalid ? "true" : undefined}
      aria-labelledby={describedBy(ariaLabelledBy, label ? labelId : undefined)}
      aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
      className={hasField ? "shin-radio-group" : cn("shin-radio-group", className)}
      data-orientation={resolvedOrientation}
      data-variant={variant}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...colorProps}
      {...restProps}
    >
      {variant === "soft" && (
        <span ref={indicatorRef} className="shin-radio-indicator" aria-hidden="true" />
      )}
      {children}
    </div>
  );

  if (!hasField) {
    return <RadioGroupContext value={contextValue}>{radiogroup}</RadioGroupContext>;
  }

  return (
    <RadioGroupContext value={contextValue}>
      <div
        className={cn("shin-radio-group-field", className)}
        data-invalid={isInvalid ? "true" : undefined}
      >
        {label && (
          <span id={labelId} className="shin-field-label">
            {label}
            {required && (
              <span className="shin-field-required" aria-hidden="true">
                *
              </span>
            )}
          </span>
        )}
        {radiogroup}
        {error ? (
          <FieldError id={errorId}>{error}</FieldError>
        ) : description ? (
          <FieldHelper id={helperId}>{description}</FieldHelper>
        ) : null}
      </div>
    </RadioGroupContext>
  );
}

/**
 * ShinUI RadioGroupItem.
 * Individual radio option inheriting group context, state, and name.
 */
export function RadioGroupItem({
  className,
  value: itemValue,
  label,
  description,
  disabled: itemDisabled,
  required: itemRequired,
  id: providedId,
  color,
  style,
  onChange,
  "aria-describedby": itemAriaDescribedBy,
  ...props
}: RadioGroupItemProps) {
  const {
    value,
    onValueChange,
    name,
    disabled: groupDisabled,
    required: groupRequired,
    density,
    color: groupColor,
  } = useRadioGroupContext();

  const generatedId = useId();
  const inputId = providedId || `shin-radio-${generatedId}`;
  const descId = description ? `${inputId}-description` : undefined;

  const isChecked = value === itemValue;
  const isDisabled = groupDisabled || itemDisabled;
  const isRequired = itemRequired ?? groupRequired;

  const effectiveColor = color ?? groupColor;
  const colorProps = getColorProps(effectiveColor, style);

  return (
    <label
      htmlFor={inputId}
      className={cn("shin-radio-item", className)}
      data-density={density}
      data-disabled={isDisabled ? "true" : undefined}
      {...colorProps}
    >
      <span className="shin-radio-control">
        <input
          id={inputId}
          type="radio"
          name={name}
          value={itemValue}
          checked={isChecked}
          disabled={isDisabled}
          required={isRequired}
          aria-describedby={describedBy(itemAriaDescribedBy, descId)}
          className="shin-radio-input"
          onChange={(event) => {
            onValueChange(itemValue);
            onChange?.(event);
          }}
          {...props}
        />
        <span className="shin-radio-circle" aria-hidden="true">
          <span className="shin-radio-dot" />
        </span>
      </span>

      {(label || description) && (
        <div className="shin-radio-text">
          {label && <span className="shin-radio-label">{label}</span>}
          {description && (
            <span id={descId} className="shin-field-description">
              {description}
            </span>
          )}
        </div>
      )}
    </label>
  );
}
