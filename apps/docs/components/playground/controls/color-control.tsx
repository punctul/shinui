"use client";

import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { cn } from "@punctul/shared/style";
import { DEFAULT_PLAYGROUND_COLORS } from "../../../lib/playground-url";

const COLOR_SWATCHES: Record<string, string> = {
  default: "var(--shin-fg-muted)",
  primary: "var(--shin-primary)",
  secondary: "var(--shin-secondary)",
  accent: "var(--shin-accent)",
  info: "var(--shin-info)",
  success: "var(--shin-success)",
  warning: "var(--shin-warning)",
  danger: "var(--shin-danger)",
};

interface ColorControlProps {
  options?: readonly string[] | string[] | undefined;
  value: string;
  onChange: (value: string) => void;
  className?: string | undefined;
  ariaLabel?: string | undefined;
}

export function ColorControl({
  options = DEFAULT_PLAYGROUND_COLORS,
  value,
  onChange,
  className,
  ariaLabel,
}: ColorControlProps) {
  return (
    <ToggleGroup
      type="single"
      variant="soft"
      indicator="sliding"
      density="compact"
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      {...(ariaLabel !== undefined ? { "aria-label": ariaLabel } : {})}
      className={cn("grid grid-cols-3", className)}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          <span
            aria-hidden="true"
            className="shin-docs-color-swatch"
            style={{ backgroundColor: COLOR_SWATCHES[option] }}
          />
          {option}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
