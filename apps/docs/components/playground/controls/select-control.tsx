"use client";

import { NativeSelect } from "@punctul/core/select/native";

export interface SelectControlProps {
  options: readonly string[] | string[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function SelectControl({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SelectControlProps) {
  return (
    <NativeSelect
      density="compact"
      aria-label={ariaLabel ?? "Select option"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </NativeSelect>
  );
}
