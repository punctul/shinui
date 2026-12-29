import {
  accessibleDataProp,
  animateProp,
  chartStateProps,
  formatValueProp,
  fullWidthProp,
  showDataTableProp,
} from "../../props";
import type { DocItem } from "../../types";

export const doc = {
  slug: "candlestick-chart",
  title: "Candlestick Chart",
  description:
    "Financial trading OHLC (Open, High, Low, Close) chart in pure SVG with bullish (green) and bearish (red) wicks, price grid lines, and interactive inspection.",
  rsc: false,
  npmImport: 'import { CandlestickChart } from "@punctul/core/candlestick-chart";',
  props: [
    fullWidthProp("CandlestickChart"),
    ...chartStateProps("CandlestickChart"),
    accessibleDataProp("CandlestickChart"),
    showDataTableProp("CandlestickChart"),
    animateProp("CandlestickChart"),
    {
      component: "CandlestickChart",
      name: "data",
      type: "readonly CandlestickDataPoint[]",
      required: true,
      description: "Financial OHLC data array: { label: string | number, open, high, low, close }",
    },
    {
      component: "CandlestickChart",
      name: "width",
      type: "number",
      defaultValue: "480",
      description: "Chart SVG width in pixels",
    },
    {
      component: "CandlestickChart",
      name: "height",
      type: "number",
      defaultValue: "240",
      description: "Chart SVG height in pixels",
    },
    {
      component: "CandlestickChart",
      name: "bullishColor",
      type: "ShinColorProp",
      defaultValue: "'success'",
      description: "Color for candles where close >= open",
    },
    {
      component: "CandlestickChart",
      name: "bearishColor",
      type: "ShinColorProp",
      defaultValue: "'danger'",
      description: "Color for candles where close < open",
    },
    {
      component: "CandlestickChart",
      name: "showGrid",
      type: "boolean",
      defaultValue: "true",
      description: "Renders price level grid guidelines",
    },
    {
      component: "CandlestickChart",
      name: "maxPoints",
      type: "number",
      defaultValue: "500",
      description: "Maximum candles rendered; larger datasets are evenly sampled before layout",
    },
    {
      component: "CandlestickChart",
      name: "padding",
      type: "ChartPadding",
      defaultValue: "{ top: 20, right: 24, bottom: 32, left: 44 }",
      description: "Chart boundary padding",
    },
    formatValueProp("CandlestickChart", {
      description:
        "Formats numeric OHLC values in tooltips and the accessible data table (default: String(value)); percentage change stays derived",
    }),
    {
      component: "CandlestickChart",
      name: "ariaLabel",
      type: "string",
      description: "Accessible label for the chart SVG",
    },
    {
      component: "CandlestickChart",
      name: "labels",
      type: "{ period?: string; open?: string; high?: string; low?: string; close?: string }",
      description:
        "Localized field names for the tooltip and the accessible data table; missing keys stay in English",
    },
    {
      component: "CandlestickChart",
      name: "interactive",
      type: "boolean",
      defaultValue: "true",
      description: "Enables hover tracking and the value tooltip",
    },
  ],
} satisfies DocItem;
