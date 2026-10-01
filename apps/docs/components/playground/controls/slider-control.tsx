"use client";

import { Slider } from "@punctul/core/slider";

export interface SliderControlProps {
  value: number;
  min?: number | undefined;
  max?: number | undefined;
  step?: number | undefined;
  onChange: (value: number) => void;
  ariaLabel?: string | undefined;
  className?: string | undefined;
}

export function SliderControl({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  ariaLabel,
  className,
}: SliderControlProps) {
  return (
    <Slider
      density="compact"
      min={min}
      max={max}
      step={step}
      value={value}
      onValueChange={onChange}
      showValue
      aria-label={ariaLabel ?? "Range slider"}
      className={className}
    />
  );
}
