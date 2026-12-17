"use client";

import { useControllableState } from "@punctul/primitives/state";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type ChangeEvent, type CSSProperties, useId, useState } from "react";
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
    showValue = false,
    showValueTooltip = false,
    formatValue,
    color,
    density = "default",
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

  const [val, setVal] = useControllableState({
    value: controlledValue,
    defaultValue: safeDefault,
    onChange: onValueChange,
  });
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);

  const generatedId = useId();
  const inputId = providedId || `shin-slider-${generatedId}`;

  const rawVal = typeof val === "number" && Number.isFinite(val) ? val : safeDefault;
  const currentVal = clamp(rawVal, safeMin, safeMax);
  const span = safeMax - safeMin;
  const percentage = span > 0 ? clamp(((currentVal - safeMin) / span) * 100, 0, 100) : 0;
  const formattedVal = formatValue ? formatValue(currentVal) : `${currentVal}`;
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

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
          aria-invalid={ariaInvalid}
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
        />
      </div>
    </div>
  );
}
