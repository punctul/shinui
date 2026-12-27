"use client";

import { Input } from "@punctul/core/input";
import { InputInteractive } from "@punctul/core/input/interactive";
import { definePlayground } from "@/components/playground/define-playground";

interface InputPlaygroundProps {
  variant: "default" | "filled" | "flush";
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  hasError: boolean;
  interactive: boolean;
  clearable: boolean;
  revealPassword: boolean;
  type: "text" | "password";
  leftSlot: string;
  rightSlot: string;
  label: string;
  placeholder: string;
  description: string;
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
    interactive: {
      codegen: false,
      default: false,
      description: "Client Component InputInteractive with clear and password reveal actions",
    },
    clearable: {
      default: false,
      description: "Show a clear button when the field has a value (InputInteractive only)",
    },
    revealPassword: {
      default: false,
      description:
        'Show a password visibility toggle when type is "password" (InputInteractive only)',
    },
    type: {
      options: ["text", "password"],
      default: "text",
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
    description: {
      default: "",
      description: "Canonical helper text; overrides the deprecated helperText alias when set",
    },
    helperText: {
      default: "We will never share your personal email.",
    },
  },
  snippet: (values) => {
    const component = values.interactive ? "InputInteractive" : "Input";
    const rightSlotLine = values.rightSlot !== "none" ? `\n  rightSlot={<Check size={16} />}` : "";
    const helperLine = values.description
      ? `\n  description="${values.description}"`
      : `\n  helperText="${values.helperText}"`;
    const typeLine = values.type === "password" ? `\n  type="password"` : "";
    const interactiveLines = values.interactive
      ? `${values.clearable ? "\n  clearable" : ""}${values.revealPassword ? "\n  revealPassword" : ""}`
      : "";

    return `<${component}
  variant="${values.variant}"
  density="${values.density}"
  label="${values.label}"
  placeholder="${values.placeholder}"${helperLine}${typeLine}${values.disabled ? "\n  disabled" : ""}${
    values.hasError ? '\n  error="Please provide a valid address"' : ""
  }${interactiveLines}
  leftSlot={<User size={16} />}${rightSlotLine}
/>`;
  },
  render: (values, { slotIcon, getSlotIcon }) => {
    const Comp = values.interactive ? InputInteractive : Input;
    return (
      <Comp
        variant={values.variant}
        density={values.density}
        disabled={values.disabled}
        type={values.type}
        leftSlot={slotIcon}
        rightSlot={values.rightSlot === "none" ? undefined : getSlotIcon(values.rightSlot)}
        label={values.label}
        placeholder={values.placeholder}
        description={values.description || undefined}
        helperText={values.helperText}
        error={values.hasError ? "Please provide a valid address" : undefined}
        {...(values.interactive
          ? { clearable: values.clearable, revealPassword: values.revealPassword }
          : {})}
      />
    );
  },
});
