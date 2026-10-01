"use client";

import { TimePicker } from "@punctul/core/time-picker";
import { definePlayground } from "@/components/playground/define-playground";

interface TimePickerPlaygroundProps {
  variant: "default" | "filled" | "flush";
  density: "compact" | "default" | "ultra";
  step: "60" | "300" | "900" | "1";
  disabled: boolean;
  required: boolean;
  label: string;
  helperText: string;
}

export const Playground = definePlayground<TimePickerPlaygroundProps>({
  component: "TimePicker",
  controls: {
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    step: {
      options: ["60", "300", "900", "1"],
      default: "60",
      description: "Seconds precision; 1 shows seconds",
    },
    disabled: {
      default: false,
    },
    required: {
      default: false,
    },
    label: {
      default: "Start time",
    },
    helperText: {
      default: "Local time",
    },
  },
  snippet: (values) => `<TimePicker
  variant="${values.variant}"
  density="${values.density}"
  step={${values.step}}
  label="${values.label}"
  helperText="${values.helperText}"${values.required ? "\n  required" : ""}${values.disabled ? "\n  disabled" : ""}
  defaultValue="09:00"
  min="08:00"
  max="17:30"
/>`,
  render: (values) => (
    <TimePicker
      variant={values.variant}
      density={values.density}
      step={Number(values.step)}
      label={values.label}
      helperText={values.helperText}
      required={values.required}
      disabled={values.disabled}
      defaultValue="09:00"
      min="08:00"
      max="17:30"
    />
  ),
});
