"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@punctul/core/select";
import { definePlayground } from "@/components/playground/define-playground";

interface SelectPlaygroundProps {
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  disabled: boolean;
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  strategy: "absolute" | "fixed";
  defaultValue: "sin" | "tok" | "fra" | "us-west";
  placeholder: string;
  label: string;
  description: string;
  clearable: boolean;
  loading: boolean;
}

export const Playground = definePlayground<SelectPlaygroundProps>({
  component: "Select",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    placement: {
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy for the floating content",
    },
    defaultValue: {
      options: ["tok", "sin", "fra", "us-west"],
      default: "tok",
    },
    placeholder: {
      demo: true,
      default: "Select deployment region...",
    },
    label: {
      default: "Deployment region",
    },
    description: {
      default: "Choose the region closest to your users.",
    },
    clearable: {
      default: false,
    },
    loading: {
      default: false,
    },
  },
  snippet: (values) =>
    `<Select density="${values.density}" variant="${values.variant}" placement="${values.placement}" strategy="${values.strategy}" defaultValue="${values.defaultValue}"${values.label ? `\n  label="${values.label}"` : ""}${values.description ? `\n  description="${values.description}"` : ""}${values.clearable ? "\n  clearable" : ""}${values.loading ? "\n  loading" : ""}>\n  <SelectTrigger${values.label ? "" : ' aria-label="Deployment region"'}>\n    <SelectValue placeholder="${values.placeholder}" />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectItem value="sin">Singapore (ap-southeast-1)</SelectItem>\n    <SelectItem value="tok">Tokyo (ap-northeast-1)</SelectItem>\n    <SelectItem value="fra">Frankfurt (eu-central-1)</SelectItem>\n    <SelectItem value="us-west">US West (Oregon)</SelectItem>\n  </SelectContent>\n</Select>`,
  render: (values) => {
    return (
      <Select
        density={values.density}
        variant={values.variant}
        disabled={values.disabled}
        placement={values.placement}
        strategy={values.strategy}
        defaultValue={values.defaultValue}
        label={values.label || undefined}
        description={values.description || undefined}
        clearable={values.clearable}
        loading={values.loading}
      >
        <SelectTrigger aria-label={values.label ? undefined : "Deployment region"}>
          <SelectValue placeholder={values.placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="sin">Singapore (ap-southeast-1)</SelectItem>
          <SelectItem value="tok">Tokyo (ap-northeast-1)</SelectItem>
          <SelectItem value="fra">Frankfurt (eu-central-1)</SelectItem>
          <SelectItem value="us-west">US West (Oregon)</SelectItem>
        </SelectContent>
      </Select>
    );
  },
});
