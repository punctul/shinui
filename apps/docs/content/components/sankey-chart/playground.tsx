"use client";

import {
  SankeyChart,
  type SankeyChartLink,
  type SankeyChartNode,
} from "@punctul/core/sankey-chart";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";
import { chartCommonControls } from "../../common-controls";

const ACQUISITION_NODES: readonly SankeyChartNode[] = [
  { id: "organic", label: "Organic", pattern: 1 },
  { id: "paid", label: "Paid ads", pattern: 2 },
  { id: "referral", label: "Referral", pattern: 3 },
  { id: "signup", label: "Signup", pattern: 4 },
  { id: "active", label: "Activated", pattern: 1 },
  { id: "churn", label: "Churned", color: "danger", pattern: 2 },
];

const ACQUISITION_LINKS: readonly SankeyChartLink[] = [
  { source: "organic", target: "signup", value: 520 },
  { source: "paid", target: "signup", value: 380 },
  { source: "referral", target: "signup", value: 160 },
  { source: "signup", target: "active", value: 640 },
  { source: "signup", target: "churn", value: 420 },
];

const BUDGET_NODES: readonly SankeyChartNode[] = [
  { id: "revenue", label: "Revenue" },
  { id: "product", label: "Product" },
  { id: "sales", label: "Sales" },
  { id: "ops", label: "Operations" },
  { id: "profit", label: "Profit", color: "success" },
  { id: "rd", label: "R&D" },
  { id: "support", label: "Support" },
  { id: "infra", label: "Infrastructure" },
];

const BUDGET_LINKS: readonly SankeyChartLink[] = [
  { source: "revenue", target: "product", value: 300 },
  { source: "revenue", target: "sales", value: 250 },
  { source: "revenue", target: "ops", value: 250 },
  { source: "product", target: "profit", value: 180 },
  { source: "product", target: "rd", value: 120 },
  { source: "sales", target: "profit", value: 200 },
  { source: "sales", target: "support", value: 50 },
  { source: "ops", target: "profit", value: 160 },
  { source: "ops", target: "infra", value: 90 },
];

interface SankeyChartPlaygroundProps {
  dataset: "acquisition" | "budget";
  fullWidth: boolean;
  accessibleData: boolean;
  animate: boolean;
  height: number;
  nodeWidth: number;
  nodePadding: number;
  showLabels: boolean;
  showDataTable: boolean;
  valueFormat: "number" | "currency";
}

export const Playground = definePlayground<SankeyChartPlaygroundProps>({
  component: "SankeyChart",
  controls: {
    ...chartCommonControls,
    dataset: {
      options: ["acquisition", "budget"],
      default: "acquisition",
      description: "Flow dataset shown in the preview",
    },
    height: {
      min: 220,
      max: 360,
      step: 20,
      default: 280,
    },
    nodeWidth: {
      min: 8,
      max: 24,
      step: 2,
      default: 14,
    },
    nodePadding: {
      min: 2,
      max: 20,
      step: 2,
      default: 8,
    },
    showLabels: {
      default: true,
    },
    showDataTable: {
      default: false,
      description: "Render the accessible flow table visibly below the chart",
    },
    valueFormat: {
      options: ["number", "currency"],
      default: "number",
      description: "Value formatter used by flow titles and the data table",
    },
  },
  snippet: (values) => `<SankeyChart
  nodes={${values.dataset === "acquisition" ? "acquisitionNodes" : "budgetNodes"}}
  links={${values.dataset === "acquisition" ? "acquisitionLinks" : "budgetLinks"}}
  width={560}
  height={${values.height}}
  nodeWidth={${values.nodeWidth}}
  nodePadding={${values.nodePadding}}${values.showLabels ? "" : "\n  showLabels={false}"}${
    values.fullWidth ? "\n  fullWidth" : ""
  }${values.accessibleData ? "" : "\n  accessibleData={false}"}${
    values.animate ? "" : "\n  animate={false}"
  }${values.showDataTable ? "\n  showDataTable" : ""}${values.valueFormat === "currency" ? '\n  formatValue={(value) => "$" + value}' : ""}
/>`,
  render: (values) => {
    const nodes = values.dataset === "acquisition" ? ACQUISITION_NODES : BUDGET_NODES;
    const links = values.dataset === "acquisition" ? ACQUISITION_LINKS : BUDGET_LINKS;

    return (
      <>
        <div>
          <Heading level={4} size="h5">
            {values.dataset === "acquisition" ? "Acquisition flow" : "Budget allocation"}
          </Heading>
          <Text variant="muted">
            Ribbon thickness follows flow volume; hover a ribbon to dim the others.
          </Text>
        </div>

        <SankeyChart
          nodes={nodes}
          links={links}
          width={560}
          height={values.height}
          nodeWidth={values.nodeWidth}
          nodePadding={values.nodePadding}
          showLabels={values.showLabels}
          fullWidth={values.fullWidth}
          accessibleData={values.accessibleData}
          animate={values.animate}
          showDataTable={values.showDataTable}
          formatValue={
            values.valueFormat === "currency" ? (value: number) => `$${value}` : undefined
          }
          ariaLabel={
            values.dataset === "acquisition" ? "Acquisition flow" : "Budget allocation flow"
          }
        />
      </>
    );
  },
});
