"use client";

import { Textarea } from "@punctul/core/textarea";
import { useEffect, useState } from "react";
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
  description: string;
  helperText: string;
  defaultValue: string;
}

function TextareaDemo({ values }: { values: TextareaPlaygroundProps }) {
  const [text, setText] = useState(values.defaultValue);
  useEffect(() => {
    setText(values.defaultValue);
  }, [values.defaultValue]);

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
      value={text}
      onChange={(event) => setText(event.target.value)}
      error={values.hasError ? "Project description is too short" : undefined}
      description={!values.hasError ? values.description || undefined : undefined}
      helperText={!values.hasError ? values.helperText : undefined}
    />
  );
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
    description: {
      default: "",
      description: "Canonical helper text; overrides the deprecated helperText alias when set",
    },
    helperText: {
      default: "Maximum 200 characters",
    },
    defaultValue: {
      default: "ShinUI is an ultra-fast, modern React UI library.",
    },
  },
  snippet: (values) =>
    `${
      values.showCount
        ? `const [text, setText] = useState(${JSON.stringify(values.defaultValue)});\n\n`
        : ""
    }<Textarea
  variant="${values.variant}"
  density="${values.density}"
  label="${values.label}"
  placeholder="${values.placeholder}"
  ${
    values.showCount
      ? "value={text}\n  onChange={(event) => setText(event.target.value)}"
      : `defaultValue="${values.defaultValue}"`
  }${values.autoResize ? "\n  autoResize" : ""}${
    values.showCount ? "\n  showCount\n  maxLength={200}" : ""
  }${values.disabled ? "\n  disabled" : ""}${
    values.hasError
      ? '\n  error="Project description is too short"'
      : values.description
        ? `\n  description="${values.description}"`
        : `\n  helperText="${values.helperText}"`
  }
/>`,
  render: (values) => <TextareaDemo values={values} />,
});
