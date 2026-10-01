"use client";

import { Input } from "@punctul/core/input";
import { definePlayground } from "@/components/playground/define-playground";

interface InputPlaygroundProps {
  variant: "default" | "filled" | "flush";
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  hasError: boolean;
  leftSlot: string;
  rightSlot: string;
  label: string;
  placeholder: string;
  helperText: string;
}

export const Playground = definePlayground<InputPlaygroundProps>({
  component: "Input",
  controls: {
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    hasError: {
      default: false,
    },
    leftSlot: {
      kind: "slot",
      options: ["user", "settings", "check", "star", "none"],
      default: "user",
    },
    rightSlot: {
      kind: "slot",
      options: ["none", "check", "info", "search"],
      default: "none",
      description: "Optional trailing icon rendered inside the field",
    },
    label: {
      default: "Email address",
    },
    placeholder: {
      default: "you@example.com",
    },
    helperText: {
      default: "We will never share your personal email.",
    },
  },
  snippet: (values) => {
    const rightSlotLine = values.rightSlot !== "none" ? `\n  rightSlot={<Check size={16} />}` : "";

    return `<Input
  variant="${values.variant}"
  density="${values.density}"
  label="${values.label}"
  placeholder="${values.placeholder}"
  helperText="${values.helperText}"${values.disabled ? "\n  disabled" : ""}${
    values.hasError ? '\n  error="Please provide a valid address"' : ""
  }
  leftSlot={<User size={16} />}${rightSlotLine}
/>`;
  },
  render: (values, { slotIcon, getSlotIcon }) => {
    return (
      <Input
        variant={values.variant}
        density={values.density}
        disabled={values.disabled}
        leftSlot={slotIcon}
        rightSlot={values.rightSlot === "none" ? undefined : getSlotIcon(values.rightSlot)}
        label={values.label}
        placeholder={values.placeholder}
        helperText={values.helperText}
        error={values.hasError ? "Please provide a valid address" : undefined}
      />
    );
  },
});
