"use client";

import { OtpInput } from "@punctul/core/otp-input";
import { Heading, Text } from "@punctul/core/typography";
import { useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface OtpInputPlaygroundProps {
  length: number;
  mask: boolean;
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  label: string;
  disabled: boolean;
  hasError: boolean;
  description: string;
}

function OtpPreview({ values }: { values: OtpInputPlaygroundProps }) {
  const length = Math.max(4, Math.min(8, Math.round(values.length)));
  const [code, setCode] = useState("");
  const complete = code.length === length;

  return (
    <div className="flex flex-col gap-sm">
      <OtpInput
        label={values.label}
        length={length}
        mask={values.mask}
        density={values.density}
        variant={values.variant}
        disabled={values.disabled}
        value={code}
        onValueChange={setCode}
        error={values.hasError ? "That code is not valid" : undefined}
        description={values.hasError ? undefined : values.description || undefined}
        helperText={values.hasError ? undefined : "Paste the full code or type it digit by digit."}
      />
      <Text variant="muted">
        {complete ? "Code complete" : `${code.length} of ${length} digits`}
      </Text>
    </div>
  );
}

export const Playground = definePlayground<OtpInputPlaygroundProps>({
  component: "OtpInput",
  controls: {
    length: {
      min: 4,
      max: 8,
      step: 1,
      default: 6,
    },
    mask: {
      default: false,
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
      default: "Verification code",
    },
    disabled: {
      default: false,
    },
    hasError: {
      default: false,
      description: "Show the validation message",
    },
    description: {
      default: "",
      description: "Canonical helper text; overrides the default helper when set",
    },
  },
  snippet: (values) => `<OtpInput
  label="${values.label}"
  length={${values.length}}${values.mask ? "\n  mask" : ""}
  density="${values.density}"
  variant="${values.variant}"${values.disabled ? "\n  disabled" : ""}${values.description ? `\n  description="${values.description}"` : ""}
  onComplete={(code) => console.log("Verified", code)}
/>`,
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Two-factor verification
        </Heading>
        <Text variant="muted">
          One native input keeps paste, autofill, and screen readers working; the slots are visual.
        </Text>
      </div>
      <OtpPreview values={values} />
    </>
  ),
});
