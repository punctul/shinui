"use client";

import { DescriptionList } from "@punctul/core/description-list";
import { definePlayground } from "@/components/playground/define-playground";

interface DescriptionListPlaygroundProps {
  orientation: "vertical" | "horizontal";
  density: "compact" | "default" | "ultra";
  divided: boolean;
}

const ROWS = [
  { term: "Status", value: "Active" },
  { term: "Region", value: "us-east-1" },
  { term: "Owner", value: "Platform Engineering" },
  { term: "Last deploy", value: "2026-12-09 21:14 UTC" },
] as const;

export const Playground = definePlayground<DescriptionListPlaygroundProps>({
  component: "DescriptionList",
  module: "@punctul/core/description-list",
  controls: {
    orientation: {
      demo: true,
      options: ["horizontal", "vertical"],
      default: "horizontal",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    divided: {
      demo: true,
      default: true,
    },
  },
  snippet: (values) => `<DescriptionList
  orientation="${values.orientation}"
  density="${values.density}"${values.divided ? "\n  divided" : ""}
>
  <DescriptionList.Item>
    <DescriptionList.Term>Status</DescriptionList.Term>
    <DescriptionList.Description>Active</DescriptionList.Description>
  </DescriptionList.Item>
</DescriptionList>`,
  render: (values) => (
    <DescriptionList
      orientation={values.orientation}
      density={values.density}
      divided={values.divided}
      className="w-full max-w-lead"
    >
      {ROWS.map((row) => (
        <DescriptionList.Item key={row.term}>
          <DescriptionList.Term>{row.term}</DescriptionList.Term>
          <DescriptionList.Description>{row.value}</DescriptionList.Description>
        </DescriptionList.Item>
      ))}
    </DescriptionList>
  ),
});
