"use client";

import { ColorPicker } from "@punctul/core/color-picker";
import { InlineCode, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

const SWATCHES = [
  { value: "#141414", label: "Graphite" },
  { value: "#4f8ae8", label: "Blue" },
  { value: "#22a06b", label: "Green" },
  { value: "#d64545", label: "Red" },
  { value: "#f5f5f5", label: "White" },
];

interface ColorPickerPlaygroundProps {
  density: "compact" | "default" | "ultra";
  allowCustom: boolean;
  disabled: boolean;
  color: string;
  alpha: boolean;
  hexInput: boolean;
  description: string;
  error: string;
}

function ColorPickerDemo({
  density,
  allowCustom,
  disabled,
  color,
  alpha,
  hexInput,
  description,
  error,
}: ColorPickerPlaygroundProps) {
  const [value, setValue] = useState("#4f8ae8");

  return (
    <div className="flex flex-col gap-sm">
      <ColorPicker
        label="Stroke color"
        value={value}
        onValueChange={setValue}
        swatches={SWATCHES}
        allowCustom={allowCustom}
        density={density}
        disabled={disabled}
        alpha={alpha}
        hexInput={hexInput}
        description={description || undefined}
        error={error || undefined}
        color={color === "default" ? undefined : (color as ShinColorProp)}
      />
      <Text variant="caption">
        Current value: <InlineCode>{value}</InlineCode>
      </Text>
    </div>
  );
}

export const Playground = definePlayground<ColorPickerPlaygroundProps>({
  component: "ColorPicker",
  module: "@punctul/core/color-picker",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    allowCustom: {
      default: false,
    },
    alpha: {
      default: false,
      description: "Enable RGBA editing (hex8 + alpha slider)",
    },
    hexInput: {
      default: false,
      description: "Show the hex input without alpha",
    },
    disabled: {
      default: false,
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "accent", "success", "danger"],
      description: "Intent color for the selected ring",
    },
    description: {
      default: "Used for outlines and highlights.",
    },
    error: {
      default: "",
      description: "Validation message; hides the description and sets aria-invalid",
    },
  },
  snippet: (values) => `<ColorPicker
  label="Stroke color"
  value={color}
  onValueChange={setColor}
  swatches={[
    { value: "#141414", label: "Graphite" },
    { value: "#4f8ae8", label: "Blue" },
  ]}${values.allowCustom ? "\n  allowCustom" : ""}${
    values.alpha ? "\n  alpha" : values.hexInput ? "\n  hexInput" : ""
  }${values.color !== "default" ? `\n  color="${values.color}"` : ""}
  density="${values.density}"${values.disabled ? "\n  disabled" : ""}${values.description ? `\n  description="${values.description}"` : ""}${values.error ? `\n  error="${values.error}"` : ""}
/>`,
  render: (values) => <ColorPickerDemo {...values} />,
});
