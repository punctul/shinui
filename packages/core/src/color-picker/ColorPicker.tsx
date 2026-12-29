"use client";

import { useFormReset } from "@punctul/primitives/form";
import { useMergedRefs } from "@punctul/primitives/performance";
import { useControllableState } from "@punctul/primitives/state";
import { KEYS } from "@punctul/shared/constants";
import { describedBy } from "@punctul/shared/dom";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import {
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  useId,
  useRef,
  useState,
} from "react";
import { Input } from "../input/Input";
import { FieldError, FieldHelper } from "../internal/components/field";
import { Slider } from "../slider/Slider";
import { colorsEqual, formatHex, parseColor, toNativeHex } from "./color";
import type { ColorPickerProps } from "./types";

/**
 * ShinUI ColorPicker.
 * Native radio swatches plus an optional `<input type="color">` custom well
 * and opt-in hex/alpha editors.
 *
 * shortcut: no `required` — a hidden input cannot enforce native constraint
 * validation; validate through a Form schema when needed. Use `description`
 * and `error` for inline guidance and validation messaging.
 */
export function ColorPicker(props: ColorPickerProps) {
  const isValueControlled = Object.hasOwn(props, "value");
  const {
    label,
    description,
    error,
    value: controlledValue,
    defaultValue,
    onValueChange,
    swatches = [],
    allowCustom = false,
    customLabel = "Custom color",
    disabled = false,
    name,
    density,
    color,
    alpha = false,
    hexInput = false,
    alphaLabel = "Alpha",
    hexLabel = "Hex color",
    className,
    style,
    ref,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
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

  const fieldsetRef = useRef<HTMLFieldSetElement | null>(null);
  const mergedFieldsetRef = useMergedRefs(fieldsetRef, ref);

  const generatedName = useId();
  const groupName = name || `shin-color-picker-${generatedName}`;
  const fieldId = `shin-color-picker-${generatedName}`;
  const errorId = error ? `${fieldId}-error` : undefined;
  const helperId = description && !error ? `${fieldId}-helper` : undefined;
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";
  const colorProps = getColorProps(color, style);
  const alphaEnabled = alpha;
  const showHex = hexInput || alphaEnabled;
  const parsedValue = parseColor(value);
  const matchesValue = (swatchValue: string) => {
    if (value === undefined) return false;
    const swatchColor = parseColor(swatchValue);
    if (parsedValue && swatchColor) return colorsEqual(parsedValue, swatchColor);
    if (!parsedValue && !swatchColor) return value.trim() === swatchValue.trim();
    return false;
  };
  const isPreset = swatches.some((swatch) => matchesValue(swatch.value));
  const customHex =
    parsedValue && (alphaEnabled || parsedValue.a === 255) ? toNativeHex(parsedValue) : "#000000";
  const canonicalValue =
    value === undefined ? "" : parsedValue ? formatHex(parsedValue, alphaEnabled) : value;
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const hexValue = hexDraft ?? canonicalValue;

  useFormReset(
    fieldsetRef,
    () => {
      setHexDraft(null);
      if (!isValueControlled) setValue(defaultValue);
    },
    true,
  );

  const commitHex = (raw: string) => {
    const parsed = parseColor(raw);
    if (!parsed) {
      setHexDraft(null);
      return;
    }
    setHexDraft(null);
    setValue(formatHex(parsed, alphaEnabled));
  };

  const baseColor = parsedValue ?? { r: 0, g: 0, b: 0, a: 255 };

  const handleCustomChange = (event: ChangeEvent<HTMLInputElement>) => {
    const parsed = parseColor(event.currentTarget.value);
    if (!parsed) {
      setValue(event.currentTarget.value);
      return;
    }
    if (alphaEnabled) {
      setValue(formatHex({ ...parsed, a: parsedValue?.a ?? 255 }, true));
    } else {
      setValue(formatHex(parsed, false));
    }
  };

  const handleHexKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === KEYS.Enter) {
      event.preventDefault();
      commitHex(event.currentTarget.value);
    } else if (event.key === KEYS.Escape) {
      setHexDraft(null);
    }
  };

  return (
    <fieldset
      ref={mergedFieldsetRef}
      className={cn("shin-color-picker", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      aria-invalid={isInvalid ? "true" : undefined}
      aria-describedby={describedBy(ariaDescribedBy, errorId, helperId)}
      {...colorProps}
      {...rest}
    >
      {label && <legend className="shin-color-picker-label">{label}</legend>}

      {!error && description && <FieldHelper id={helperId}>{description}</FieldHelper>}

      <div className="shin-color-picker-swatches">
        {swatches.map((swatch) => {
          const parsedSwatch = parseColor(swatch.value);
          const swatchValue =
            alphaEnabled && parsedSwatch ? formatHex(parsedSwatch, true) : swatch.value;
          return (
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
                value={swatchValue}
                checked={matchesValue(swatch.value)}
                disabled={disabled}
                aria-label={swatch.label}
                onChange={() => setValue(swatchValue)}
              />
              <span className="shin-color-picker-chip" aria-hidden="true" />
            </label>
          );
        })}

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

      {showHex && (
        <div className="shin-color-picker-editor">
          <Input
            className="shin-color-picker-hex"
            label={hexLabel}
            density={density}
            value={hexValue}
            placeholder={alphaEnabled ? "#rrggbbaa" : "#rrggbb"}
            disabled={disabled}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setHexDraft(event.currentTarget.value)}
            onBlur={(event) => {
              if (hexDraft !== null) commitHex(event.currentTarget.value);
            }}
            onKeyDown={handleHexKeyDown}
          />
          {alphaEnabled && (
            <Slider
              className="shin-color-picker-alpha"
              label={alphaLabel}
              density={density}
              min={0}
              max={255}
              step={1}
              value={baseColor.a}
              disabled={disabled}
              showValue
              formatValue={(next) => `${Math.round((next / 255) * 100)}%`}
              onValueChange={(next) => {
                setValue(formatHex({ ...baseColor, a: clamp(Math.round(next), 0, 255) }, true));
              }}
            />
          )}
        </div>
      )}

      {error && <FieldError id={errorId}>{error}</FieldError>}

      {name && !isPreset && (
        <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />
      )}
    </fieldset>
  );
}
