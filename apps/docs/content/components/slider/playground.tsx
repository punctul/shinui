"use client";

import { RangeSlider, Slider } from "@punctul/core/slider";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface SliderPlaygroundProps {
  value: number;
  color: string;
  min: number;
  max: number;
  step: number;
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  showValue: boolean;
  showValueTooltip: boolean;
  label: string;
  description: string;
  error: string;
  range: boolean;
  minGap: number;
}

export const Playground = definePlayground<SliderPlaygroundProps>({
  component: "Slider",
  controls: {
    value: {
      default: 65,
      min: 0,
      max: 100,
      step: 1,
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent", "success", "warning", "danger"],
      description: "Active track and thumb color token",
    },
    min: {
      default: 0,
      min: 0,
      max: 50,
      step: 5,
    },
    max: {
      default: 100,
      min: 50,
      max: 200,
      step: 10,
    },
    step: {
      default: 1,
      min: 1,
      max: 10,
      step: 1,
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    showValue: {
      demo: true,
      default: true,
    },
    showValueTooltip: {
      default: false,
    },
    label: {
      default: "Master volume",
    },
    description: {
      default: "Adjusts the output level.",
    },
    error: {
      default: "",
      description: "Validation message; hides the description and sets aria-invalid",
    },
    range: {
      demo: true,
      default: false,
      description: "Switches the demo to RangeSlider (dual thumb)",
    },
    minGap: {
      demo: true,
      min: 0,
      max: 30,
      step: 1,
      default: 10,
      description: "Minimum gap between range thumbs",
    },
  },
  snippet: (values) => {
    const fieldText = `${values.description ? `\n  description="${values.description}"` : ""}${values.error ? `\n  error="${values.error}"` : ""}`;
    return values.range
      ? `<RangeSlider
  defaultValue={[${Math.max(values.min, values.value - 20)}, ${values.value}]}
  min={${values.min}}
  max={${values.max}}
  step={${values.step}}
  minGap={${values.minGap}}
  density="${values.density}"${values.showValue ? "\n  showValue" : ""}${values.showValueTooltip ? "\n  showValueTooltip" : ""}${values.disabled ? "\n  disabled" : ""}
  label="${values.label}"${fieldText}
/>`
      : `<Slider
  defaultValue={${values.value}}
  min={${values.min}}
  max={${values.max}}
  step={${values.step}}
  density="${values.density}"${values.color !== "default" ? `\n  color="${values.color}"` : ""}${values.disabled ? "\n  disabled" : ""}${values.showValue ? "\n  showValue" : ""}${values.showValueTooltip ? "\n  showValueTooltip" : ""}
  label="${values.label}"${fieldText}
/>`;
  },
  render: (values) => {
    if (values.range) {
      return (
        <RangeSlider
          key={`range-${values.value}-${values.min}-${values.max}`}
          defaultValue={[Math.max(values.min, values.value - 20), values.value]}
          color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
          min={values.min}
          max={values.max}
          step={values.step}
          minGap={values.minGap}
          density={values.density}
          disabled={values.disabled}
          showValue={values.showValue}
          showValueTooltip={values.showValueTooltip}
          label={values.label.length > 0 ? values.label : undefined}
          description={values.description || undefined}
          error={values.error || undefined}
        />
      );
    }
    return (
      <Slider
        key={`slider-${values.value}-${values.min}-${values.max}`}
        defaultValue={values.value}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
        min={values.min}
        max={values.max}
        step={values.step}
        density={values.density}
        disabled={values.disabled}
        showValue={values.showValue}
        showValueTooltip={values.showValueTooltip}
        label={values.label.length > 0 ? values.label : undefined}
        description={values.description || undefined}
        error={values.error || undefined}
      />
    );
  },
});
