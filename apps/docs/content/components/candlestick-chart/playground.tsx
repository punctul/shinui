"use client";

import { CandlestickChart } from "@punctul/core/candlestick-chart";
import { Heading, Text } from "@punctul/core/typography";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

interface CandlestickPlaygroundProps {
  fullWidth: boolean;
  accessibleData: boolean;
  showDataTable: boolean;
  animate: boolean;
  showGrid: boolean;
  maxPoints: number;
  interactive: boolean;
  bullishColor: string;
  bearishColor: string;
  height: number;
  valueFormat: "number" | "currency";
}

const stockSessions = [
  { label: "Oct 01", open: 172.5, high: 176.8, low: 171.2, close: 175.4 },
  { label: "Oct 02", open: 175.4, high: 179.2, low: 174.5, close: 178.6 },
  { label: "Oct 03", open: 178.6, high: 181.0, low: 176.4, close: 177.1 },
  { label: "Oct 04", open: 177.1, high: 178.5, low: 173.0, close: 174.2 },
  { label: "Oct 05", open: 174.2, high: 179.8, low: 173.8, close: 179.5 },
  { label: "Oct 08", open: 179.5, high: 184.2, low: 178.9, close: 183.8 },
  { label: "Oct 09", open: 183.8, high: 187.0, low: 182.5, close: 186.4 },
  { label: "Oct 10", open: 186.4, high: 188.5, low: 183.2, close: 184.1 },
  { label: "Oct 11", open: 184.1, high: 189.6, low: 183.9, close: 188.9 },
  { label: "Oct 12", open: 188.9, high: 192.4, low: 187.5, close: 191.7 },
  { label: "Oct 15", open: 191.7, high: 194.2, low: 190.4, close: 193.1 },
  { label: "Oct 16", open: 193.1, high: 196.8, low: 192.0, close: 196.2 },
  { label: "Oct 17", open: 196.2, high: 198.4, low: 194.8, close: 195.1 },
  { label: "Oct 18", open: 195.1, high: 197.2, low: 192.6, close: 193.4 },
  { label: "Oct 19", open: 193.4, high: 199.1, low: 192.9, close: 198.6 },
  { label: "Oct 22", open: 198.6, high: 202.4, low: 197.8, close: 201.9 },
  { label: "Oct 23", open: 201.9, high: 204.0, low: 199.5, close: 200.2 },
  { label: "Oct 24", open: 200.2, high: 205.6, low: 199.8, close: 204.8 },
  { label: "Oct 25", open: 204.8, high: 208.2, low: 203.1, close: 207.4 },
  { label: "Oct 26", open: 207.4, high: 210.5, low: 205.9, close: 209.8 },
];

export const Playground = definePlayground<CandlestickPlaygroundProps>({
  component: "CandlestickChart",
  controls: {
    ...chartCommonControls,
    showDataTable: {
      default: false,
      description: "Render the semantic data table visibly below the chart",
    },
    showGrid: {
      default: true,
      description: "Render horizontal price grid lines",
    },
    maxPoints: {
      min: 2,
      max: 500,
      step: 1,
      default: 500,
      description: "Maximum candles rendered; larger datasets are evenly sampled",
    },
    interactive: {
      default: true,
      description: "Enable hover crosshair and OHLC tooltips",
    },
    bullishColor: {
      kind: "color",
      options: ["success", "primary", "accent"],
      default: "success",
      description: "Color when close >= open",
    },
    bearishColor: {
      kind: "color",
      options: ["danger", "warning", "muted"],
      default: "danger",
      description: "Color when close < open",
    },
    height: {
      min: 180,
      max: 320,
      step: 20,
      default: 240,
      description: "Height of the candlestick chart",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by tooltip OHLC values and the data table",
    },
  },
  snippet: (values) => `<CandlestickChart${values.fullWidth ? "\n  fullWidth" : ""}
  data={stockSessions}
  width={560}
  height={${values.height}}
  bullishColor="${values.bullishColor}"
  bearishColor="${values.bearishColor}"${values.showGrid ? "\n  showGrid" : ""}${values.maxPoints !== 500 ? `\n  maxPoints={${values.maxPoints}}` : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value.toFixed(2)}' : ""}${values.interactive ? "" : "\n  interactive={false}"}${values.showDataTable ? "\n  showDataTable" : ""}
/>`,
  render: (values) => (
    <>
      <div>
        <Heading level={4} size="h5">
          NVDA Daily Trading Session
        </Heading>
        <Text variant="muted">High-precision OHLC candlestick bars with wicks.</Text>
      </div>

      <CandlestickChart
        fullWidth={values.fullWidth}
        accessibleData={values.accessibleData}
        showDataTable={values.showDataTable}
        animate={values.animate}
        data={stockSessions}
        width={540}
        height={values.height}
        bullishColor={values.bullishColor as ShinColorProp}
        bearishColor={values.bearishColor as ShinColorProp}
        showGrid={values.showGrid}
        maxPoints={values.maxPoints}
        interactive={values.interactive}
        formatValue={
          values.valueFormat === "currency" ? (value: number) => `$${value.toFixed(2)}` : undefined
        }
      />
    </>
  ),
});
