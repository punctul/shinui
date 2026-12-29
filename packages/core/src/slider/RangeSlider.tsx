"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { describedBy, isRtlElement } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type CSSProperties, type MouseEvent, useId, useRef, useState } from "react";
import { FieldError, FieldHelper } from "../internal/components/field";
import type { RangeSliderProps } from "./types";

/**
 * ShinUI RangeSlider (Client island).
 * Dual-thumb range built from two native `<input type="range">` elements with
 * min-gap enforcement, RTL-aware fill, and the shared Slider tokens.
 */
export function RangeSlider({
  className,
  value: controlledValue,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  minGap = 0,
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
  name,
  style,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
  minLabel,
  maxLabel = "Maximum value",
  ref: forwardedRef,
  ...props
}: RangeSliderProps) {
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  const span = safeMax - safeMin;
  const safeGap = Number.isFinite(minGap) ? clamp(minGap, 0, span) : 0;

  const normalize = (pair: readonly [number, number] | undefined): [number, number] => {
    const rawA = pair && Number.isFinite(pair[0]) ? pair[0] : safeMin;
    const rawB = pair && Number.isFinite(pair[1]) ? pair[1] : safeMax;
    const clampedA = clamp(rawA, safeMin, safeMax);
    const clampedB = clamp(rawB, safeMin, safeMax);
    let low = Math.min(clampedA, clampedB);
    let high = Math.max(clampedA, clampedB);
    if (high - low < safeGap) {
      high = Math.min(safeMax, low + safeGap);
      low = Math.max(safeMin, high - safeGap);
    }
    return [low, high];
  };

  const fallback: [number, number] = [safeMin, safeMax];
  const initialPair = defaultValue ? normalize(defaultValue) : fallback;
  const isControlled = controlledValue !== undefined;
  const [pair, setPair] = useControllableState<[number, number]>({
    value: controlledValue,
    defaultValue: initialPair,
    onChange: onValueChange,
  });
  const lowInputRef = useRef<HTMLInputElement | null>(null);
  const mergedLowInputRef = useMergedRefs<HTMLInputElement>(lowInputRef, forwardedRef);
  const [draggingThumb, setDraggingThumb] = useState<"min" | "max" | null>(null);
  const [focusedThumb, setFocusedThumb] = useState<"min" | "max" | null>(null);
  const activeThumb = draggingThumb ?? focusedThumb;
  useFormReset(
    lowInputRef,
    () => {
      if (!isControlled) setPair(defaultValue ? normalize(defaultValue) : [safeMin, safeMax]);
    },
    !isControlled,
  );

  const [currentLow, currentHigh] = normalize(pair);
  const toPercent = (value: number) =>
    span > 0 ? clamp(((value - safeMin) / span) * 100, 0, 100) : 0;
  const lowPercent = toPercent(currentLow);
  const highPercent = toPercent(currentHigh);
  const formattedLow = formatValue ? formatValue(currentLow) : `${currentLow}`;
  const formattedHigh = formatValue ? formatValue(currentHigh) : `${currentHigh}`;
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";
  const generatedId = useId();
  const inputId = providedId || `shin-range-slider-${generatedId}`;
  const labelId = `${inputId}-label`;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = description && !error ? `${inputId}-helper` : undefined;
  const inputDescribedBy = describedBy(ariaDescribedBy, errorId, helperId);
  const lowAriaLabel = minLabel ?? "Minimum value";

  const colorProps = getColorProps(color, style);
  const styleVars = {
    "--range-start": `${lowPercent}%`,
    "--range-end": `${highPercent}%`,
  } as CSSProperties;

  const setLow = (raw: number) => {
    const upperBound = Math.max(safeMin, currentHigh - safeGap);
    const nextLow = clamp(raw, safeMin, upperBound);
    if (nextLow === currentLow) return;
    setPair([nextLow, currentHigh]);
  };

  const setHigh = (raw: number) => {
    const lowerBound = Math.min(safeMax, currentLow + safeGap);
    const nextHigh = clamp(raw, lowerBound, safeMax);
    if (nextHigh === currentHigh) return;
    setPair([currentLow, nextHigh]);
  };

  const handleTrackClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled || (event.target as { tagName?: string } | null)?.tagName === "INPUT") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || span <= 0) return;
    let ratio = (event.clientX - rect.left) / rect.width;
    if (isRtlElement(event.currentTarget)) {
      ratio = 1 - ratio;
    }
    const raw = safeMin + clamp(ratio, 0, 1) * span;
    const numericStep = Number(step);
    const rawSnapped =
      Number.isFinite(numericStep) && numericStep > 0
        ? safeMin + Math.round((raw - safeMin) / numericStep) * numericStep
        : raw;
    const snapped = Number.isInteger(rawSnapped)
      ? rawSnapped
      : Number.parseFloat(rawSnapped.toPrecision(15));
    const distLow = Math.abs(snapped - currentLow);
    const distHigh = Math.abs(snapped - currentHigh);
    if (distLow < distHigh || (distLow === distHigh && snapped <= currentLow)) setLow(snapped);
    else setHigh(snapped);
  };

  return (
    <fieldset
      className={cn("shin-slider-container", "shin-range-slider-container", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      aria-labelledby={label ? labelId : undefined}
      aria-label={!label ? ariaLabel : undefined}
      {...colorProps}
    >
      {(label || showValue) && (
        <div className="shin-slider-header">
          {label && (
            <label id={labelId} htmlFor={inputId} className="shin-slider-label">
              {label}
            </label>
          )}
          {showValue && (
            <span className="shin-slider-value" aria-hidden="true">
              {formattedLow} – {formattedHigh}
            </span>
          )}
        </div>
      )}

      {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking the track positions the nearest thumb; keyboard users use the two range inputs */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handling lives on the native range inputs */}
      <div className="shin-slider-range" style={styleVars} onClick={handleTrackClick}>
        {showValueTooltip && (
          <>
            <span
              className="shin-slider-range-tooltip"
              data-thumb="min"
              data-visible={activeThumb === "min" ? "true" : undefined}
              aria-hidden="true"
            >
              {formattedLow}
            </span>
            <span
              className="shin-slider-range-tooltip"
              data-thumb="max"
              data-visible={activeThumb === "max" ? "true" : undefined}
              aria-hidden="true"
            >
              {formattedHigh}
            </span>
          </>
        )}
        <span className="shin-slider-range-track" aria-hidden="true" />
        <span className="shin-slider-range-fill" aria-hidden="true" />
        <input
          {...props}
          ref={mergedLowInputRef}
          id={inputId}
          name={name}
          data-shin-value-type="array"
          type="range"
          min={safeMin}
          max={safeMax}
          step={step}
          value={currentLow}
          disabled={disabled}
          aria-label={lowAriaLabel}
          aria-describedby={inputDescribedBy}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-valuetext={formatValue ? formattedLow : undefined}
          data-top={lowPercent > 50 ? "true" : undefined}
          className="shin-slider-range-input"
          onPointerDown={(event) => {
            props.onPointerDown?.(event);
            if (!disabled) setDraggingThumb("min");
          }}
          onPointerUp={(event) => {
            props.onPointerUp?.(event);
            setDraggingThumb(null);
          }}
          onPointerCancel={(event) => {
            props.onPointerCancel?.(event);
            setDraggingThumb(null);
          }}
          onFocus={(event) => {
            props.onFocus?.(event);
            setFocusedThumb("min");
          }}
          onBlur={(event) => {
            props.onBlur?.(event);
            setFocusedThumb(null);
          }}
          onChange={(event) => setLow(Number(event.target.value))}
        />
        <input
          {...props}
          id={`${inputId}-max`}
          name={name}
          data-shin-value-type="array"
          type="range"
          min={safeMin}
          max={safeMax}
          step={step}
          value={currentHigh}
          disabled={disabled}
          aria-label={maxLabel}
          aria-describedby={inputDescribedBy}
          aria-invalid={isInvalid ? "true" : undefined}
          aria-valuetext={formatValue ? formattedHigh : undefined}
          className="shin-slider-range-input"
          onPointerDown={(event) => {
            props.onPointerDown?.(event);
            if (!disabled) setDraggingThumb("max");
          }}
          onPointerUp={(event) => {
            props.onPointerUp?.(event);
            setDraggingThumb(null);
          }}
          onPointerCancel={(event) => {
            props.onPointerCancel?.(event);
            setDraggingThumb(null);
          }}
          onFocus={(event) => {
            props.onFocus?.(event);
            setFocusedThumb("max");
          }}
          onBlur={(event) => {
            props.onBlur?.(event);
            setFocusedThumb(null);
          }}
          onChange={(event) => setHigh(Number(event.target.value))}
        />
      </div>

      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : description ? (
        <FieldHelper id={helperId}>{description}</FieldHelper>
      ) : null}
    </fieldset>
  );
}
