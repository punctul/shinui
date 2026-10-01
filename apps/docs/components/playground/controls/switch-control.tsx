"use client";

import { Switch } from "@punctul/core/switch";

export interface SwitchControlProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function SwitchControl({
  checked,
  onChange,
  label,
  ariaLabel,
  className,
}: SwitchControlProps) {
  return (
    <Switch
      density="compact"
      checked={checked}
      onCheckedChange={onChange}
      label={label ?? (checked ? "Enabled" : "Disabled")}
      aria-label={ariaLabel}
      className={className}
    />
  );
}
