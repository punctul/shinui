"use client";

import { useMergedRefs, useSlidingIndicator } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { useId, useMemo } from "react";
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
    density = "default",
    orientation,
    variant = "default",
    color,
    style,
    children,
    ref: forwardedRef,
    "aria-invalid": ariaInvalid,
    ...restProps
  } = props;
  const generatedName = useId();
  const groupName = providedName || `shin-radio-group-${generatedName}`;
  const resolvedOrientation = orientation ?? (variant !== "default" ? "horizontal" : "vertical");
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  const [value, setValue] = useControllableState({
    value: controlledValue,
    defaultValue,
    onChange: onValueChange,
    isControlled: isValueControlled,
  });

  // Mirrors the Tabs soft indicator: measure the active option and move one
  // absolutely-positioned overlay instead of animating each item's background.
  const { containerRef: groupRef, indicatorRef } = useSlidingIndicator<HTMLDivElement>({
    enabled: variant === "soft",
    updateKey: `${value ?? ""}:${density}:${resolvedOrientation}:${variant}`,
    resolveTarget: (group) => {
      const checked = group.querySelector<HTMLInputElement>(".shin-radio-input:checked");
      return checked?.closest<HTMLElement>(".shin-radio-item") ?? null;
    },
  });
  const mergedGroupRef = useMergedRefs<HTMLDivElement>(forwardedRef, groupRef);

  const colorProps = getColorProps(color, style);

  const contextValue = useMemo(
    () => ({
      value,
      onValueChange: setValue,
      name: groupName,
      disabled,
      required,
      density,
      color,
    }),
    [value, setValue, groupName, disabled, required, density, color],
  );

  return (
    <RadioGroupContext value={contextValue}>
      <div
        ref={mergedGroupRef}
        role="radiogroup"
        aria-orientation={resolvedOrientation}
        aria-invalid={isInvalid ? "true" : undefined}
        className={cn("shin-radio-group", className)}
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
          aria-describedby={descId}
          className="shin-radio-input"
          onChange={() => onValueChange(itemValue)}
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
