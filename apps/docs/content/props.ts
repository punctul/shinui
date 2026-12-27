import type { DocPropItem } from "./types";

interface PropPresetOptions {
  component: string;
  description?: string | undefined;
  defaultValue?: string | undefined;
}

/** Shared chart `fullWidth` prop. */
export function fullWidthProp(component: string): DocPropItem {
  return {
    component,
    name: "fullWidth",
    type: "boolean",
    defaultValue: "false",
    description:
      "Stretch the chart to fill its container width; height follows the design width/height ratio",
  };
}

/** Shared chart loading / error / empty state props. */
export function chartStateProps(
  component: string,
  options: { empty?: boolean } = {},
): DocPropItem[] {
  const props: DocPropItem[] = [
    {
      component,
      name: "loading",
      type: "boolean",
      defaultValue: "false",
      description: "Shows the shared chart loading placeholder instead of marks",
    },
    {
      component,
      name: "error",
      type: "ReactNode",
      description: "Error message; renders the shared chart error placeholder",
    },
  ];

  if (options.empty !== false) {
    props.push({
      component,
      name: "emptyContent",
      type: "ReactNode",
      defaultValue: "'No data available'",
      description: "Custom message for the empty-data placeholder",
    });
  }

  return props;
}

/** Shared chart accessible-data-table prop. */
export function accessibleDataProp(component: string): DocPropItem {
  return {
    component,
    name: "accessibleData",
    type: "boolean",
    defaultValue: "true",
    description: "Renders a visually hidden semantic data table mirroring the chart data",
  };
}

/** Shared chart numeric value formatter prop. */
export function formatValueProp(
  component: string,
  options: { description?: string | undefined } = {},
): DocPropItem {
  return {
    component,
    name: "formatValue",
    type: "(value: number) => string",
    description:
      options.description ??
      "Formats numeric values in tooltips, labels, and the accessible data table (default: String(value)); axis ticks use formatTickX/formatTickY",
  };
}

/** Shared chart visible data-table prop. */
export function showDataTableProp(component: string): DocPropItem {
  return {
    component,
    name: "showDataTable",
    type: "boolean",
    defaultValue: "false",
    description: "Renders the semantic data table visibly below the chart",
  };
}

/** Shared chart entrance-animation prop. */
export function animateProp(component: string): DocPropItem {
  return {
    component,
    name: "animate",
    type: "boolean",
    defaultValue: "true",
    description: "Draws the chart in on mount; automatically disabled under prefers-reduced-motion",
  };
}

/** Shared intent color prop used by most styled components. */
export function colorProp(options: PropPresetOptions): DocPropItem {
  return {
    component: options.component,
    name: "color",
    type: "ShinColorProp",
    defaultValue: options.defaultValue ?? "'primary'",
    description:
      options.description ??
      "Semantic intent token (info, primary, secondary, accent, success, warning, danger, neutral, muted, subtle, chart-1..8) or a custom CSS color",
  };
}

/** Shared density prop. */
export function densityProp(options: PropPresetOptions): DocPropItem {
  return {
    component: options.component,
    name: "density",
    type: "'compact' | 'default' | 'ultra'",
    defaultValue: options.defaultValue ?? "'default'",
    description: options.description ?? "Padding and font size density",
  };
}
