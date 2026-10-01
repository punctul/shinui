"use client";

import { SegmentedControl } from "../../docs/SegmentedControl";

const DEFAULT_PLAYGROUND_COLORS = [
  "default",
  "primary",
  "secondary",
  "accent",
  "success",
  "warning",
  "danger",
] as const;

const COLOR_SWATCHES: Record<string, string> = {
  default: "var(--shin-fg-muted)",
  primary: "var(--shin-primary)",
  secondary: "var(--shin-secondary)",
  accent: "var(--shin-accent)",
  success: "var(--shin-success)",
  warning: "var(--shin-warning)",
  danger: "var(--shin-danger)",
};

export interface ColorControlProps {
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
    <SegmentedControl
      options={options.map((option) => ({
        value: option,
        label: (
          <>
            <span
              aria-hidden="true"
              className="shin-docs-color-swatch"
              style={{ backgroundColor: COLOR_SWATCHES[option] }}
            />
            {option}
          </>
        ),
      }))}
      value={value}
      onChange={onChange}
      className={className}
      columns
      ariaLabel={ariaLabel}
    />
  );
}
