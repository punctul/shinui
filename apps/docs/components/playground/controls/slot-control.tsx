"use client";

import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { getPresetIcon } from "../PlaygroundControls";
import { PRESET_ICON_NAMES } from "../preset-icons";
import { SelectControl } from "./select-control";

const DEFAULT_SLOT_OPTIONS: readonly string[] = ["none", ...PRESET_ICON_NAMES];

interface SlotControlProps {
  options?: readonly string[] | string[] | undefined;
  value: string;
  onChange: (value: string) => void;
  className?: string | undefined;
  ariaLabel?: string | undefined;
}

export function SlotControl({
  options = DEFAULT_SLOT_OPTIONS,
  value,
  onChange,
  className,
  ariaLabel,
}: SlotControlProps) {
  if (options.length <= 6) {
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
        className={className}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option}>
            {option === "none" ? (
              option
            ) : (
              <>
                {getPresetIcon(option)}
                <span className="shin-sr-text">{option}</span>
              </>
            )}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    );
  }

  return (
    <SelectControl
      options={options}
      value={value}
      onChange={onChange}
      className={className}
      ariaLabel={ariaLabel}
    />
  );
}
