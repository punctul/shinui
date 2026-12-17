"use client";

import { Transfer, type TransferItem } from "@punctul/core/transfer";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

const FEATURES: readonly TransferItem[] = [
  { value: "analytics", label: "Analytics dashboard" },
  { value: "exports", label: "CSV exports" },
  { value: "webhooks", label: "Webhooks", disabled: true },
  { value: "sso", label: "SAML SSO" },
  { value: "audit", label: "Audit log" },
  { value: "retention", label: "Data retention controls" },
];

interface TransferPlaygroundProps {
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  leftTitle: string;
  rightTitle: string;
  moveRightLabel: string;
  moveLeftLabel: string;
}

export const Playground = definePlayground<TransferPlaygroundProps>({
  component: "Transfer",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    leftTitle: {
      default: "Available features",
      description: "Left panel heading",
    },
    rightTitle: {
      default: "Enabled features",
      description: "Right panel heading",
    },
    moveRightLabel: {
      demo: true,
      default: "Move selected right",
      description: "Accessible label for the move-right button",
    },
    moveLeftLabel: {
      demo: true,
      default: "Move selected left",
      description: "Accessible label for the move-left button",
    },
  },
  snippet: (values) => `<Transfer
  data={features}
  defaultValue={["analytics", "audit"]}
  density="${values.density}"
  titles={["${values.leftTitle}", "${values.rightTitle}"]}${values.disabled ? "\n  disabled" : ""}
  ariaLabel="Feature access"
  moveRightLabel="${values.moveRightLabel}"
  moveLeftLabel="${values.moveLeftLabel}"
/>`,
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Feature access
        </Heading>
        <Text variant="muted">
          Check items, then move them between the available and enabled panels.
        </Text>
      </div>

      <Transfer
        data={FEATURES}
        defaultValue={["analytics", "audit"]}
        density={values.density}
        disabled={values.disabled}
        titles={[values.leftTitle, values.rightTitle]}
        ariaLabel="Feature access"
        moveRightLabel={values.moveRightLabel || undefined}
        moveLeftLabel={values.moveLeftLabel || undefined}
      />
    </>
  ),
});
