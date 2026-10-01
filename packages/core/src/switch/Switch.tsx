"use client";

import { useControllableState } from "@punctul/primitives/state";
import { cn } from "@punctul/shared/style";
import { getColorProps, type ShinColorProp, type ShinDensity } from "@punctul/tokens";
import type { ComponentProps, ReactNode } from "react";

export interface SwitchProps extends Omit<ComponentProps<"input">, "type" | "role" | "size"> {
  density?: ShinDensity;
  onCheckedChange?: (checked: boolean) => void;
  label?: ReactNode;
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
  density = "default",
  checked,
  defaultChecked,
  disabled,
  onCheckedChange,
  onChange,
  label,
  id,
  color,
  style,
  "aria-invalid": ariaInvalid,
  ...props
}: SwitchProps) {
  const colorProps = getColorProps(color, style);
  const isInvalid = ariaInvalid === true || ariaInvalid === "true";

  const [isChecked, setChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked ?? false,
  });

  return (
    <label
      className={cn("shin-switch", className)}
      data-density={density}
      data-disabled={disabled ? "true" : undefined}
      data-invalid={isInvalid ? "true" : undefined}
      {...colorProps}
    >
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="shin-switch-input"
        checked={isChecked}
        disabled={disabled}
        aria-checked={isChecked}
        aria-invalid={isInvalid ? "true" : undefined}
        onChange={(e) => {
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
}
