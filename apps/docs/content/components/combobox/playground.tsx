"use client";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
} from "@punctul/core/combobox";
import { definePlayground } from "@/components/playground/define-playground";

const FRAMEWORKS = [
  { value: "next", label: "Next.js 16 (App Router)" },
  { value: "react", label: "React 19 Pure" },
  { value: "bun", label: "Bun Runtime" },
  { value: "vite", label: "Vite 6" },
];

interface ComboboxPlaygroundProps {
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  disabled: boolean;
  multiple: boolean;
  placement: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  strategy: "absolute" | "fixed";
  resetSearchOnClose: boolean;
  placeholder: string;
  label: string;
  description: string;
  clearable: boolean;
  loading: boolean;
}

export const Playground = definePlayground<ComboboxPlaygroundProps>({
  component: "Combobox",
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
    multiple: {
      default: false,
    },
    placement: {
      options: ["bottom-start", "bottom-end", "top-start", "top-end"],
      default: "bottom-start",
      description: "Floating content placement relative to the trigger",
    },
    strategy: {
      options: ["absolute", "fixed"],
      default: "absolute",
      description: "CSS positioning strategy",
    },
    resetSearchOnClose: {
      default: true,
      description: "Clear the search query when the popup closes",
    },
    placeholder: {
      demo: true,
      default: "Select framework...",
    },
    label: {
      default: "Framework",
    },
    description: {
      default: "Search or pick a framework.",
    },
    clearable: {
      default: false,
    },
    loading: {
      default: false,
    },
  },
  snippet: (values) =>
    `<Combobox density="${values.density}" variant="${values.variant}" placement="${values.placement}" strategy="${values.strategy}"${values.multiple ? " multiple" : ""}${values.disabled ? " disabled" : ""}${values.resetSearchOnClose ? "" : " resetSearchOnClose={false}"}${values.label ? `\n  label="${values.label}"` : ""}${values.description ? `\n  description="${values.description}"` : ""}${values.clearable ? "\n  clearable" : ""}${values.loading ? "\n  loading" : ""} getOptionLabel={(value) => FRAMEWORKS.find((f) => f.value === value)?.label}>\n  <ComboboxTrigger placeholder="${values.placeholder}"${values.label ? "" : ' aria-label="Framework"'} />\n  <ComboboxContent>\n    <ComboboxInput placeholder="Search framework..." />\n    <ComboboxList>\n      <ComboboxEmpty>No frameworks found.</ComboboxEmpty>\n      <ComboboxGroup>\n        <ComboboxLabel>Frameworks</ComboboxLabel>\n        <ComboboxItem value="next">Next.js 16 (App Router)</ComboboxItem>\n        <ComboboxItem value="react">React 19 Pure</ComboboxItem>\n        <ComboboxItem value="vite">Vite 6</ComboboxItem>\n      </ComboboxGroup>\n      <ComboboxSeparator />\n      <ComboboxGroup>\n        <ComboboxLabel>Runtimes</ComboboxLabel>\n        <ComboboxItem value="bun">Bun Runtime</ComboboxItem>\n      </ComboboxGroup>\n    </ComboboxList>\n  </ComboboxContent>\n</Combobox>`,
  render: (values) => {
    return (
      <Combobox
        density={values.density}
        variant={values.variant}
        disabled={values.disabled}
        multiple={values.multiple}
        placement={values.placement}
        strategy={values.strategy}
        resetSearchOnClose={values.resetSearchOnClose}
        defaultValue={values.multiple ? ["react", "bun"] : "next"}
        label={values.label || undefined}
        description={values.description || undefined}
        clearable={values.clearable}
        loading={values.loading}
        getOptionLabel={(value) => FRAMEWORKS.find((f) => f.value === value)?.label}
      >
        <ComboboxTrigger
          aria-label={values.label ? undefined : "Framework"}
          placeholder={values.placeholder}
        />
        <ComboboxContent>
          <ComboboxInput placeholder="Search framework..." />
          <ComboboxList>
            <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
            <ComboboxGroup>
              <ComboboxLabel>Frameworks</ComboboxLabel>
              <ComboboxItem value="next">Next.js 16 (App Router)</ComboboxItem>
              <ComboboxItem value="react">React 19 Pure</ComboboxItem>
              <ComboboxItem value="vite">Vite 6</ComboboxItem>
            </ComboboxGroup>
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxLabel>Runtimes</ComboboxLabel>
              <ComboboxItem value="bun">Bun Runtime</ComboboxItem>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
  },
});
