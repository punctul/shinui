"use client";

import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type ChangeEvent, type CSSProperties, useId } from "react";
import type { ColorPickerProps } from "./types";

/**
 * Normalizes the formats the native color input can display. Alpha and other
 * CSS color spaces stay in the chip only; the input falls back to black.
 */
function toHexColor(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const color = value.trim();

  const long = color.match(/^#([0-9a-f]{6})$/i);
  if (long?.[1]) return `#${long[1]}`.toLowerCase();

  const short = color.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i);
  if (short?.[1] && short[2] && short[3]) {
    return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  }

  const rgb = color.match(/^rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/i);
  if (!rgb?.[1] || !rgb[2] || !rgb[3]) return undefined;

  const hex = (channel: string) => Math.min(255, Number(channel)).toString(16).padStart(2, "0");
  return `#${hex(rgb[1])}${hex(rgb[2])}${hex(rgb[3])}`;
}

/**
 * Canonicalizes the formats the native picker understands (#fff, #ffffff,
 * rgb()); other formats (case-sensitive `var()` names, named colors) compare
 * by trimmed string.
 */
function normalizeColor(value: string): string {
  return toHexColor(value) ?? value.trim();
}

/**
 * ShinUI ColorPicker.
 * Native radio swatches plus an optional `<input type="color">` custom well.
 *
 * shortcut: no `required`/alpha UI — a hidden input cannot enforce native
 * constraint validation and the native color input has no alpha channel.
 */
export function ColorPicker(props: ColorPickerProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    label,
    value: controlledValue,
    defaultValue,
    onValueChange,
    swatches = [],
    allowCustom = false,
    customLabel = "Custom color",
    disabled = false,
    name,
    density = "default",
    color,
    className,
    style,
    ...rest
  } = props;

  const [value, setValue] = useControllableState<string | undefined>({
    value: controlledValue,
    defaultValue,
    onChange: (nextValue) => {
      if (nextValue !== undefined) onValueChange?.(nextValue);
    },
    isControlled: isValueControlled,
  });

  const generatedName = useId();
  const groupName = name || `shin-color-picker-${generatedName}`;
  const colorProps = getColorProps(color, style);
  const customHex = toHexColor(value) ?? "#000000";
  const normalizedValue = value === undefined ? undefined : normalizeColor(value);
  const matchesValue = (swatchValue: string) =>
    normalizedValue !== undefined && normalizeColor(swatchValue) === normalizedValue;
  const isPreset = swatches.some((swatch) => matchesValue(swatch.value));

  const handleCustomChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.currentTarget.value);
  };

  return (
    <fieldset
      className={cn("shin-color-picker", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      {...colorProps}
      {...rest}
    >
      {label && <legend className="shin-color-picker-label">{label}</legend>}

      <div className="shin-color-picker-swatches">
        {swatches.map((swatch) => (
          <label
            key={swatch.value}
            title={swatch.label}
            className="shin-color-picker-swatch"
            data-disabled={disabled ? "true" : undefined}
            style={{ "--shin-color-picker-swatch": swatch.value } as CSSProperties}
          >
            <input
              type="radio"
              className="shin-color-picker-input"
              name={groupName}
              value={swatch.value}
              checked={matchesValue(swatch.value)}
              disabled={disabled}
              aria-label={swatch.label}
              onChange={() => setValue(swatch.value)}
            />
            <span className="shin-color-picker-chip" aria-hidden="true" />
          </label>
        ))}

        {allowCustom && (
          <label
            title={customLabel}
            className="shin-color-picker-swatch shin-color-picker-custom"
            data-disabled={disabled ? "true" : undefined}
            data-active={value !== undefined && !isPreset ? "true" : undefined}
            style={{ "--shin-color-picker-swatch": value ?? "transparent" } as CSSProperties}
          >
            <input
              type="color"
              className="shin-color-picker-color"
              value={customHex}
              disabled={disabled}
              aria-label={customLabel}
              onChange={handleCustomChange}
            />
            <span className="shin-color-picker-chip" aria-hidden="true" />
          </label>
        )}
      </div>

      {name && !isPreset && (
        <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />
      )}
    </fieldset>
  );
}
