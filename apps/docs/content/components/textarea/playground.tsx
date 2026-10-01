"use client";

import { Textarea } from "@punctul/core/textarea";
import { definePlayground } from "@/components/playground/define-playground";

interface TextareaPlaygroundProps {
  variant: "default" | "filled" | "flush";
  density: "compact" | "default" | "ultra";
  autoResize: boolean;
  showCount: boolean;
  disabled: boolean;
  hasError: boolean;
  label: string;
  placeholder: string;
  helperText: string;
  defaultValue: string;
}

export const Playground = definePlayground<TextareaPlaygroundProps>({
  component: "Textarea",
  controls: {
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    autoResize: {
      demo: true,
      default: true,
      description: "Uses CSS field-sizing: content without running scrollHeight resize loops",
    },
    showCount: {
      demo: true,
      default: true,
    },
    disabled: {
      default: false,
    },
    hasError: {
      default: false,
    },
    label: {
      default: "Project description",
    },
    placeholder: {
      default: "Enter multi-line details...",
    },
    helperText: {
      default: "Maximum 200 characters",
    },
    defaultValue: {
      default: "ShinUI is an ultra-fast, modern React UI library.",
    },
  },
  snippet: (values) => `<Textarea
  variant="${values.variant}"
  density="${values.density}"
  label="${values.label}"
  placeholder="${values.placeholder}"
  defaultValue="${values.defaultValue}"${values.autoResize ? "\n  autoResize" : ""}${
    values.showCount ? "\n  showCount" : ""
  }${values.disabled ? "\n  disabled" : ""}${
    values.hasError
      ? '\n  error="Project description is too short"'
      : `\n  helperText="${values.helperText}"`
  }
/>`,
  render: (values) => {
    return (
      <Textarea
        variant={values.variant}
        density={values.density}
        autoResize={values.autoResize}
        showCount={values.showCount}
        disabled={values.disabled}
        maxLength={200}
        label={values.label.length > 0 ? values.label : undefined}
        placeholder={values.placeholder}
        defaultValue={values.defaultValue}
        error={values.hasError ? "Project description is too short" : undefined}
        helperText={!values.hasError ? values.helperText : undefined}
      />
    );
  },
});
