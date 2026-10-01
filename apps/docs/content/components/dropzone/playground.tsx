"use client";

import { Dropzone } from "@punctul/core/dropzone";
import { definePlayground } from "@/components/playground/define-playground";

interface DropzonePlaygroundProps {
  density: "compact" | "default" | "ultra";
  disabled: boolean;
  clickToBrowse: boolean;
  multiple: boolean;
  accept: string;
  maxSizeMb: number;
  minSizeMb: number;
  maxFiles: number;
}

export const Playground = definePlayground<DropzonePlaygroundProps>({
  component: "Dropzone",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    disabled: {
      default: false,
    },
    clickToBrowse: {
      default: true,
    },
    multiple: {
      default: true,
    },
    accept: {
      default: "image/*,.pdf",
    },
    maxSizeMb: {
      min: 0,
      max: 50,
      step: 1,
      default: 5,
      description: "Maximum file size in MB (0 disables the limit)",
    },
    minSizeMb: {
      min: 0,
      max: 10,
      step: 1,
      default: 0,
      description: "Minimum file size in MB (0 disables the limit)",
    },
    maxFiles: {
      min: 1,
      max: 10,
      step: 1,
      default: 3,
      description: "Maximum files accepted when multiple is enabled",
    },
  },
  snippet: (values) => `<Dropzone
  density="${values.density}"${values.clickToBrowse ? "" : "\n  clickToBrowse={false}"}
  accept="${values.accept}"${values.multiple ? "\n  multiple" : ""}${
    values.maxFiles > 1 && values.multiple ? `\n  maxFiles={${values.maxFiles}}` : ""
  }${values.maxSizeMb > 0 ? `\n  maxSize={${values.maxSizeMb} * 1024 * 1024}` : ""}${
    values.minSizeMb > 0 ? `\n  minSize={${values.minSizeMb} * 1024 * 1024}` : ""
  }${values.disabled ? "\n  disabled" : ""}
/>`,
  render: (values) => {
    return (
      <Dropzone
        density={values.density}
        disabled={values.disabled}
        clickToBrowse={values.clickToBrowse}
        multiple={values.multiple}
        accept={values.accept}
        {...(values.maxSizeMb > 0 ? { maxSize: values.maxSizeMb * 1024 * 1024 } : {})}
        {...(values.minSizeMb > 0 ? { minSize: values.minSizeMb * 1024 * 1024 } : {})}
        {...(values.multiple ? { maxFiles: values.maxFiles } : {})}
      />
    );
  },
});
