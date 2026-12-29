"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { describedBy } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type ChangeEvent, type CSSProperties, type Ref, useId, useRef, useState } from "react";
import { FieldError, FieldHelper } from "../internal/components/field";
import type { SliderProps } from "./types";

/**
 * ShinUI Slider.
 * Accessible native `<input type="range">` with custom track fill and spring thumb.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Slider(allProps: SliderProps) {
  const {
    className,
    value: controlledValue,
    defaultValue,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    label,
    description,
    error,
    showValue = false,
    showValueTooltip = false,
    formatValue,
    color,
    density,
    disabled = false,
    id: providedId,
    style,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onFocus,
    onBlur,
    onChange,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    ...props
  } = allProps as SliderProps & {
    onChange?: ((event: ChangeEvent<HTMLInputElement>) => void) | undefined;
  };

  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const safeDefault =
    defaultValue !== undefined && Number.isFinite(defaultValue)
      ? clamp(defaultValue, safeMin, safeMax)
      : safeMin;

  const isControlled = controlledValue !== undefined;
  const [val, setVal] = useControllableState({
    value: controlledValue,
    defaultValue: safeDefault,
    onChange: onValueChange,
  });
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedInputRef = useMergedRefs<HTMLInputElement>(
    (props as { ref?: Ref<HTMLInputElement> }).ref,
    inputRef,
  );
  useFormReset(
    inputRef,
    () => {
      if (!isControlled) setVal(safeDefault);
    },
    !isControlled,
  );
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);

  const generatedId = useId();
  const inputId = providedId || `shin-slider-${generatedId}`;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = description && !error ? `${inputId}-helper` : undefined;

  const rawVal = typeof val === "number" && Number.isFinite(val) ? val : safeDefault;
  const currentVal = clamp(rawVal, safeMin, safeMax);
  const span = safeMax - safeMin;
  const percentage = span > 0 ? clamp(((currentVal - safeMin) / span) * 100, 0, 100) : 0;
  const formattedVal = formatValue ? formatValue(currentVal) : `${currentVal}`;
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  const colorProps = getColorProps(color, style);
  const customColorVar = colorProps.style?.["--shin-c" as keyof CSSProperties] as
    | string
    | undefined;
  const inputStyle = {
    "--slider-percent": `${percentage}%`,
    ...(customColorVar ? { "--shin-c": customColorVar } : {}),
  } as CSSProperties;

  return (
    <div
      className={cn("shin-slider-container", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...colorProps}
    >
      {(label || showValue) && (
        <div className="shin-slider-header">
          {label && (
            <label htmlFor={inputId} className="shin-slider-label">
              {label}
            </label>
          )}
          {showValue && (
            <span className="shin-slider-value" aria-hidden="true">
              {formattedVal}
            </span>
          )}
        </div>
      )}

      <div className="shin-slider-track-wrapper">
        {showValueTooltip && (
          <span
            className="shin-slider-tooltip"
            data-visible={dragging || focused ? "true" : "false"}
            style={{ "--slider-percent": `${percentage}%` } as CSSProperties}
            aria-hidden="true"
          >
            {formattedVal}
          </span>
        )}
        <input
          id={inputId}
          type="range"
          min={safeMin}
          max={safeMax}
          step={step}
          value={currentVal}
          disabled={disabled}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
          aria-valuetext={formatValue ? formattedVal : undefined}
          data-color={colorProps["data-color"]}
          style={inputStyle}
          className="shin-slider-input"
          onPointerDown={(e) => {
            onPointerDown?.(e);
            if (!disabled) setDragging(true);
          }}
          onPointerUp={(e) => {
            onPointerUp?.(e);
            setDragging(false);
          }}
          onPointerCancel={(e) => {
            onPointerCancel?.(e);
            setDragging(false);
          }}
          onFocus={(e) => {
            onFocus?.(e);
            setFocused(true);
          }}
          onBlur={(e) => {
            onBlur?.(e);
            setDragging(false);
            setFocused(false);
          }}
          onChange={(e) => {
            setVal(Number(e.target.value));
            onChange?.(e);
          }}
          {...props}
          ref={mergedInputRef}
        />
      </div>

      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : description ? (
        <FieldHelper id={helperId}>{description}</FieldHelper>
      ) : null}
    </div>
  );
}
