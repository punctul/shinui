"use client";

import { NumberField } from "@punctul/core/number-field";
import { Heading, Text } from "@punctul/core/typography";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

type NumberFormatStyle = "plain" | "currency" | "percent";

interface NumberFieldPlaygroundProps {
  formatStyle: NumberFormatStyle;
  locale: "en-US" | "vi-VN" | "de-DE" | "ar-EG";
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  label: string;
  initialValue: number;
  min: number;
  max: number;
  step: number;
  stepper: boolean;
  clampOnBlur: boolean;
  disabled: boolean;
  hasError: boolean;
  mixed: boolean;
  description: string;
}

function formatOptions(style: NumberFormatStyle): Intl.NumberFormatOptions | undefined {
  if (style === "currency") return { style: "currency", currency: "USD" };
  if (style === "percent") return { style: "percent" };
  return undefined;
}

function NumberFieldPreview({ values }: { values: NumberFieldPlaygroundProps }) {
  const [value, setValue] = useState<number | null>(values.initialValue);
  const min = Math.min(values.min, values.max);
  const max = Math.max(values.min, values.max);

  return (
    <div className="flex flex-col gap-sm">
      <NumberField
        label={values.label}
        value={value}
        onValueChange={setValue}
        min={min}
        max={max}
        step={values.step}
        locale={values.locale}
        format={formatOptions(values.formatStyle)}
        density={values.density}
        variant={values.variant}
        stepper={values.stepper}
        clampOnBlur={values.clampOnBlur}
        disabled={values.disabled}
        mixed={values.mixed}
        mixedLabel="Mixed"
        error={values.hasError ? "Value must stay within the configured bounds" : undefined}
        description={values.hasError ? undefined : values.description || undefined}
        helperText={values.hasError ? undefined : `Current value: ${value ?? "empty"}`}
      />
      <Text variant="muted">
        Arrow keys and the stepper clamp at {min} and {max}.
      </Text>
    </div>
  );
}

export const Playground = definePlayground<NumberFieldPlaygroundProps>({
  component: "NumberField",
  controls: {
    formatStyle: {
      options: ["plain", "currency", "percent"],
      default: "currency",
      description: "Intl format preset applied to the displayed value",
    },
    locale: {
      options: ["en-US", "vi-VN", "de-DE", "ar-EG"],
      default: "en-US",
      description: "Locale used to parse and format the value",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    label: {
      default: "Seat count",
    },
    initialValue: {
      min: 0,
      max: 100,
      step: 1,
      default: 2,
      description: "Starting value in the preview",
    },
    min: {
      min: -100,
      max: 100,
      step: 1,
      default: 0,
    },
    max: {
      min: -100,
      max: 100,
      step: 1,
      default: 100,
    },
    step: {
      min: 0.1,
      max: 10,
      step: 0.1,
      default: 1,
    },
    stepper: {
      default: true,
    },
    clampOnBlur: {
      default: true,
    },
    disabled: {
      default: false,
    },
    hasError: {
      default: false,
      description: "Show the validation message",
    },
    mixed: {
      default: false,
      description: "Show the multi-select mixed placeholder",
    },
    description: {
      default: "",
      description: "Canonical helper text; overrides the live value helper when set",
    },
  },
  snippet: (values) => {
    const format = formatOptions(values.formatStyle);
    const formatLine = format
      ? `\n  format={{ style: "${format.style}"${format.currency ? `, currency: "${format.currency}"` : ""} }}`
      : "";
    return `<NumberField
  label="${values.label}"
  defaultValue={${values.initialValue}}
  min={${values.min}}
  max={${values.max}}
  step={${values.step}}
  locale="${values.locale}"${formatLine}
  density="${values.density}"
  variant="${values.variant}"${values.stepper ? "" : "\n  stepper={false}"}${
    values.clampOnBlur ? "" : "\n  clampOnBlur={false}"
  }${values.disabled ? "\n  disabled" : ""}${values.mixed ? "\n  mixed" : ""}${values.hasError ? '\n  error="Value must stay within the configured bounds"' : values.description ? `\n  description="${values.description}"` : ""}
/>`;
  },
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Budget guardrail
        </Heading>
        <Text variant="muted">
          Type a value, use the arrow keys, or click the stepper; formatting follows the locale.
        </Text>
      </div>
      <NumberFieldPreview key={values.initialValue} values={values} />
    </>
  ),
});
