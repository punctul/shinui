"use client";

import { Heading, Text } from "@punctul/core/typography";
import type { WaterfallChartDatum } from "@punctul/core/waterfall-chart";
import { WaterfallChart } from "@punctul/core/waterfall-chart";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

const PROFIT_WALK: readonly WaterfallChartDatum[] = [
  { label: "Revenue", value: 420 },
  { label: "COGS", value: -168 },
  { label: "Payroll", value: -96 },
  { label: "Marketing", value: -54 },
  { label: "Infrastructure", value: -27 },
  { label: "Taxes", value: -18 },
];

const CASH_FLOW: readonly WaterfallChartDatum[] = [
  { label: "Opening", value: 500 },
  { label: "Sales", value: 320 },
  { label: "Refunds", value: -90 },
  { label: "Payroll", value: -180 },
  { label: "Infra", value: -45 },
  { label: "Taxes", value: -38 },
];

interface WaterfallChartPlaygroundProps {
  dataset: "profit" | "cash";
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  height: number;
  increaseColor: string;
  decreaseColor: string;
  showGrid: boolean;
  showLabels: boolean;
  showDataTable: boolean;
  valueFormat: "number" | "currency";
}

export const Playground = definePlayground<WaterfallChartPlaygroundProps>({
  component: "WaterfallChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["profit", "cash"],
      default: "profit",
      description: "Signed-delta dataset shown in the preview",
    },
    height: {
      min: 200,
      max: 320,
      step: 20,
      default: 260,
    },
    increaseColor: {
      kind: "color",
      options: ["success", "accent", "primary", "chart-1", "chart-2"],
      default: "success",
      description: "Color for positive deltas",
    },
    decreaseColor: {
      kind: "color",
      options: ["danger", "warning", "chart-5", "chart-7"],
      default: "danger",
      description: "Color for negative deltas",
    },
    showGrid: {
      default: true,
    },
    showLabels: {
      default: true,
    },
    showDataTable: {
      default: false,
      description: "Render the accessible data table visibly below the chart",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by titles and the data table",
    },
  },
  snippet: (values) => {
    const formatter =
      values.valueFormat === "currency"
        ? '\n  formatValue={(value) => `$${value.toLocaleString("en-US")}`}'
        : "";
    return `<WaterfallChart
  data={${values.dataset === "profit" ? "profitWalk" : "cashFlow"}}
  width={560}
  height={${values.height}}
  increaseColor="${values.increaseColor}"
  decreaseColor="${values.decreaseColor}"${values.showGrid ? "" : "\n  showGrid={false}"}${
    values.showLabels ? "" : "\n  showLabels={false}"
  }${values.fullWidth ? "\n  fullWidth" : ""}${values.accessibleData ? "" : "\n  accessibleData={false}"}${
    values.animate ? "" : "\n  animate={false}"
  }${values.showDataTable ? "\n  showDataTable" : ""}${formatter}
/>`;
  },
  render: (values) => {
    const data = values.dataset === "profit" ? PROFIT_WALK : CASH_FLOW;
    const formatValue =
      values.valueFormat === "currency"
        ? (value: number) => `$${value.toLocaleString("en-US")}`
        : undefined;

    return (
      <>
        <div>
          <Heading level={4} size="h5">
            {values.dataset === "profit" ? "Profit bridge" : "Cash flow bridge"}
          </Heading>
          <Text variant="muted">
            Each bar starts where the previous one ended; connectors show the running total.
          </Text>
        </div>

        <WaterfallChart
          data={data}
          width={560}
          height={values.height}
          increaseColor={values.increaseColor as ShinColorProp}
          decreaseColor={values.decreaseColor as ShinColorProp}
          showGrid={values.showGrid}
          showLabels={values.showLabels}
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          animate={values.animate}
          showDataTable={values.showDataTable}
          formatValue={formatValue}
          ariaLabel={values.dataset === "profit" ? "Profit bridge" : "Cash flow bridge"}
        />
      </>
    );
  },
});
