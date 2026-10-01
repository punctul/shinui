"use client";

import { SegmentedControl } from "../../docs/SegmentedControl";
import { getPresetIcon } from "../PlaygroundControls";
import { SelectControl } from "./select-control";

export interface SlotControlProps {
  options?: readonly string[] | string[] | undefined;
  value: string;
  onChange: (value: string) => void;
  className?: string | undefined;
  ariaLabel?: string | undefined;
}

export function SlotControl({
  options = ["none", "rocket", "star", "arrow", "plus", "sparkles"],
  value,
  onChange,
  className,
  ariaLabel,
}: SlotControlProps) {
  if (options.length <= 6) {
    return (
      <SegmentedControl
        options={options.map((option) => ({
          value: option,
          label:
            option === "none" ? (
              option
            ) : (
              <>
                {getPresetIcon(option)}
                <span className="shin-sr-text">{option}</span>
              </>
            ),
        }))}
        value={value}
        onChange={onChange}
        className={className}
        ariaLabel={ariaLabel}
      />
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
