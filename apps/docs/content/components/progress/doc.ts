import type { DocItem } from "../../types";

export const doc = {
  slug: "progress",
  title: "Progress",
  description:
    "Accessible progress bar with determinate values, indeterminate buffers, and intent colors.",
  rsc: true,
  npmImport: 'import { Progress } from "@punctul/core/progress";',
  props: [
    {
      component: "Progress",
      name: "value",
      type: "number",
      defaultValue: "0",
      description: "Current completion value",
    },
    {
      component: "Progress",
      name: "max",
      type: "number",
      defaultValue: "100",
      description: "Maximum scale limit (defaults to 100)",
    },
    {
      component: "Progress",
      name: "indeterminate",
      type: "boolean",
      defaultValue: "false",
      description: "Renders infinite looping animation for undetermined wait times",
    },
    {
      component: "Progress",
      name: "variant",
      type: "'primary' | 'success' | 'warning' | 'danger'",
      defaultValue: "'primary'",
      description:
        "Deprecated — use color. Preset alias of the matching intent color; color wins when both are provided",
    },
    {
      component: "Progress",
      name: "color",
      type: "ShinColorProp",
      description:
        "Semantic intent token (primary, accent, success, warning, danger) or custom CSS color (0 KB inline styles for tokens, takes precedence over variant)",
    },
    {
      component: "Progress",
      name: "density",
      type: "'compact' | 'default' | 'ultra'",
      defaultValue: "'default'",
      description: "Bar height and label density scale",
    },
    {
      component: "Progress",
      name: "showValue",
      type: "boolean",
      defaultValue: "false",
      description: "Renders the formatted value beside the label (hidden when indeterminate)",
    },
    {
      component: "Progress",
      name: "label",
      type: "ReactNode",
      description: "Accessible text label rendered above the bar",
    },
    {
      component: "Progress",
      name: "formatValue",
      type: "(value: number, max: number) => string",
      description: "Custom value formatter; defaults to the rounded percentage (e.g. '75%')",
    },
    {
      component: "Progress",
      name: "indeterminateLabel",
      type: "string",
      defaultValue: "'Loading...'",
      description: "Accessible value text announced while indeterminate",
    },
  ],
} satisfies DocItem;
