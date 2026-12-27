"use client";

import { Button } from "@punctul/core/button";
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
  customRows: boolean;
  titleAs: "h3" | "h4" | "h5";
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
    customRows: {
      demo: true,
      default: false,
      description: "Replace the default Checkbox rows through renderItem",
    },
    titleAs: {
      options: ["h3", "h4", "h5"],
      default: "h3",
      description: "Heading level used for the two panel titles",
    },
  },
  snippet: (values) => `<Transfer
  data={features}
  defaultValue={["analytics", "audit"]}
  density="${values.density}"
  titles={["${values.leftTitle}", "${values.rightTitle}"]}${values.titleAs !== "h3" ? `\n  titleAs="${values.titleAs}"` : ""}${values.disabled ? "\n  disabled" : ""}${
    values.customRows
      ? '\n  renderItem={(item, state) => (\n    <Button\n      type="button"\n      variant={state.checked ? "solid" : "outline"}\n      density={state.density}\n      disabled={state.disabled}\n      aria-pressed={state.checked}\n      onClick={() => state.onCheckedChange(!state.checked)}\n    >\n      {item.label}\n    </Button>\n  )}'
      : ""
  }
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
        titleAs={values.titleAs}
        ariaLabel="Feature access"
        moveRightLabel={values.moveRightLabel || undefined}
        moveLeftLabel={values.moveLeftLabel || undefined}
        {...(values.customRows
          ? {
              renderItem: (item, state) => (
                <Button
                  type="button"
                  variant={state.checked ? "solid" : "outline"}
                  density={state.density}
                  disabled={state.disabled}
                  aria-pressed={state.checked}
                  onClick={() => state.onCheckedChange(!state.checked)}
                >
                  {item.label}
                </Button>
              ),
            }
          : {})}
      />
    </>
  ),
});
