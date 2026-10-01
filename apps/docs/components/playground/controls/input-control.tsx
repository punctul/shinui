"use client";

import { Input } from "@punctul/core/input";

export interface InputControlProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function InputControl({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
}: InputControlProps) {
  return (
    <Input
      density="compact"
      value={value}
      placeholder={placeholder}
      aria-label={ariaLabel ?? placeholder ?? "Input value"}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    />
  );
}
