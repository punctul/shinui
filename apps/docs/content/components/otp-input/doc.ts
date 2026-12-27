import type { DocItem } from "../../types";

export const doc = {
  slug: "otp-input",
  title: "OTP Input",
  description:
    "One-time-code input with a single accessible native field, visual digit slots, and optional masking.",
  rsc: false,
  npmImport: 'import { OtpInput } from "@punctul/core/otp-input";',
  props: [
    {
      component: "OtpInput",
      name: "value",
      type: "string",
      description: "Controlled digit-only code",
    },
    {
      component: "OtpInput",
      name: "defaultValue",
      type: "string",
      defaultValue: '""',
      description: "Initial uncontrolled code",
    },
    {
      component: "OtpInput",
      name: "onValueChange",
      type: "(value: string) => void",
      description: "Callback invoked with the sanitized digits after every change",
    },
    {
      component: "OtpInput",
      name: "onComplete",
      type: "(value: string) => void",
      description: "Callback invoked when the code reaches the configured length",
    },
    {
      component: "OtpInput",
      name: "length",
      type: "number",
      defaultValue: "6",
      description: "Number of digits and visual slots",
    },
    {
      component: "OtpInput",
      name: "mask",
      type: "boolean",
      defaultValue: "false",
      description: "Replaces filled slot digits with bullets",
    },
    {
      component: "OtpInput",
      name: "label",
      type: "ReactNode",
      description: "Field label associated with the native input",
    },
    {
      component: "OtpInput",
      name: "error",
      type: "ReactNode",
      description: "Invalid state and validation message",
    },
    {
      component: "OtpInput",
      name: "description",
      type: "ReactNode",
      description: "Canonical guidance rendered below the slots when there is no error",
    },
    {
      component: "OtpInput",
      name: "helperText",
      type: "ReactNode",
      description: "Deprecated alias for `description`; `description` takes precedence",
    },
    {
      component: "OtpInput",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Slot height, gap, and font size scale",
    },
    {
      component: "OtpInput",
      name: "variant",
      type: "'default' | 'filled' | 'flush'",
      defaultValue: "'default'",
      description: "Visual skin of the OTP control surface",
    },
  ],
} satisfies DocItem;
