"use client";

import { TreeSelect, type TreeSelectOption } from "@punctul/core/tree-select";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

const CATEGORIES: readonly TreeSelectOption[] = [
  {
    value: "engineering",
    label: "Engineering",
    children: [
      {
        value: "frontend",
        label: "Frontend",
        children: [{ value: "design-systems", label: "Design systems" }],
      },
      { value: "backend", label: "Backend" },
      { value: "platform", label: "Platform" },
    ],
  },
  {
    value: "product",
    label: "Product",
    children: [
      { value: "research", label: "Research" },
      { value: "design", label: "Design" },
    ],
  },
  { value: "operations", label: "Operations", disabled: true },
];

interface TreeSelectPlaygroundProps {
  density: "compact" | "default" | "ultra";
  variant: "default" | "filled" | "flush";
  label: string;
  placeholder: string;
  indent: string;
  disabled: boolean;
}

export const Playground = definePlayground<TreeSelectPlaygroundProps>({
  component: "TreeSelect",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    variant: {
      options: ["default", "filled", "flush"],
      default: "default",
    },
    label: {
      default: "Team category",
    },
    placeholder: {
      default: "Choose a category...",
    },
    indent: {
      demo: true,
      default: "  ",
      description: "Per-depth prefix; the default is two non-breaking spaces",
    },
    disabled: {
      default: false,
    },
  },
  snippet: (values) => `<TreeSelect
  data={categories}
  label="${values.label}"
  placeholder="${values.placeholder}"
  density="${values.density}"
  variant="${values.variant}"
  indent="${values.indent}"${values.disabled ? "\n  disabled" : ""}
  helperText="Nested options are flattened and indented."
/>`,
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          Hierarchical picker
        </Heading>
        <Text variant="muted">
          A native single-select keeps the tree accessible; labels are indented by depth.
        </Text>
      </div>

      <TreeSelect
        data={CATEGORIES}
        label={values.label}
        placeholder={values.placeholder}
        density={values.density}
        variant={values.variant}
        indent={values.indent}
        disabled={values.disabled}
        helperText="Nested options are flattened and indented."
      />
    </>
  ),
});
