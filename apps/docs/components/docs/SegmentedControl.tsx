"use client";

import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";
import { cn } from "@punctul/shared/style";
import type { ReactNode } from "react";

export interface SegmentedControlOption {
  value: string;
  label: ReactNode;
}

export interface SegmentedControlProps {
  options: readonly SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string | undefined;
  columns?: boolean | undefined;
  ariaLabel?: string | undefined;
}

/** Single-choice segmented control shared by docs chrome and playgrounds. */
export function SegmentedControl({
  options,
  value,
  onChange,
  className,
  columns = false,
  ariaLabel,
}: SegmentedControlProps) {
  return (
    <RadioGroup
      variant="soft"
      density="ultra"
      value={value}
      onValueChange={onChange}
      aria-label={ariaLabel}
      className={cn(columns && "grid grid-cols-3", className)}
    >
      {options.map((option) => (
        <RadioGroupItem key={option.value} value={option.value} label={option.label} />
      ))}
    </RadioGroup>
  );
}

/** Maps a string list to the option shape used by `SegmentedControl`. */
export function stringOptions(options: readonly string[]): SegmentedControlOption[] {
  return options.map((option) => ({ value: option, label: option }));
}
