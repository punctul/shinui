"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { describedBy } from "@punctul/shared/dom";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { useEffect, useId, useRef, useState } from "react";
import type { CheckboxProps } from "./types";

/**
 * ShinUI Checkbox.
 * Accessible native `<input type="checkbox">` supporting indeterminate state,
 * SVG icons, and 3-tier density scales.
 * Modern Data-Attribute Hybrid architecture with Intent Channel color bridging.
 */
export function Checkbox({
  className,
  density,
  checked,
  defaultChecked,
  indeterminate = false,
  disabled,
  onCheckedChange,
  onChange,
  label,
  description,
  error,
  id: providedId,
  ref: externalRef,
  color,
  style,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = providedId || `shin-checkbox-${generatedId}`;
  const descId = description ? `${inputId}-desc` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === "true";

  const innerRef = useRef<HTMLInputElement | null>(null);
  const mergedInputRef = useMergedRefs<HTMLInputElement>(innerRef, externalRef);
  const [indeterminateState, setIndeterminateState] = useState({
    prop: indeterminate,
    cleared: false,
  });
  // A new prop value re-arms indeterminate; a user toggle clears only uncontrolled local state.
  if (indeterminateState.prop !== indeterminate) {
    setIndeterminateState({ prop: indeterminate, cleared: false });
  }
  const isControlled = checked !== undefined;
  const isIndeterminate = isControlled
    ? indeterminate
    : indeterminateState.prop && !indeterminateState.cleared;

  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  const colorProps = getColorProps(color, style);

  return (
    <div
      className={cn("shin-checkbox-container", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...colorProps}
    >
      <label htmlFor={inputId} className="shin-checkbox-label-wrapper">
        <span className="shin-checkbox-control shin-touch-target">
          <input
            ref={mergedInputRef}
            id={inputId}
            type="checkbox"
            checked={checked}
            defaultChecked={defaultChecked}
            disabled={disabled}
            aria-checked={isIndeterminate ? "mixed" : checked}
            aria-describedby={describedBy(ariaDescribedBy, descId, errorId)}
            aria-invalid={isInvalid ? "true" : undefined}
            className="shin-checkbox-input"
            onChange={(e) => {
              if (isControlled) {
                if (isIndeterminate && innerRef.current) {
                  innerRef.current.indeterminate = true;
                }
              } else if (isIndeterminate) {
                setIndeterminateState((prev) => ({ ...prev, cleared: true }));
                if (innerRef.current) innerRef.current.indeterminate = false;
              }
              onChange?.(e);
              onCheckedChange?.(e.target.checked);
            }}
            {...props}
          />

          <span className="shin-checkbox-box" aria-hidden="true">
            <svg
              aria-hidden="true"
              className="shin-checkbox-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline
                className="shin-checkbox-path-check"
                points="4 12 9 17 20 6"
                pathLength={1}
              />
              <line
                className="shin-checkbox-path-indeterminate"
                x1="5"
                y1="12"
                x2="19"
                y2="12"
                pathLength={1}
              />
            </svg>
          </span>
        </span>

        {(label || description) && (
          <div className="shin-checkbox-text">
            {label && <span className="shin-checkbox-label">{label}</span>}
            {description && (
              <span id={descId} className="shin-field-description">
                {description}
              </span>
            )}
          </div>
        )}
      </label>

      {error && (
        <span id={errorId} className="shin-field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
