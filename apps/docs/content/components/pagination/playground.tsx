"use client";

import { Pagination, type PaginationDensity } from "@punctul/core/pagination";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface PaginationPlaygroundProps {
  density: PaginationDensity;
  color: string;
  activePage: "1" | "2" | "3" | "10";
  showLabels: boolean;
  showEllipsis: boolean;
  customArrows: boolean;
}

export const Playground = definePlayground<PaginationPlaygroundProps>({
  component: "Pagination",
  controls: {
    density: {
      options: ["default", "compact"],
      default: "default",
      description: "Spacing scale of pagination buttons",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "secondary", "accent"],
      description: "Active indicator accent token",
    },
    activePage: {
      options: ["1", "2", "3", "10"],
      default: "2",
      description: "Currently selected page index",
    },
    showLabels: {
      default: true,
      description: "Display text labels next to arrow chevrons",
    },
    showEllipsis: {
      default: true,
      description: "Display ellipsis for truncated pages",
    },
    customArrows: {
      demo: true,
      default: false,
      description: "Replace Prev/Next content through children",
    },
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    const prev = values.customArrows
      ? "<Pagination.Prev>\n      <span>← Back</span>\n    </Pagination.Prev>"
      : `<Pagination.Prev${values.showLabels ? "" : ' label=""'} />`;
    const next = values.customArrows
      ? "<Pagination.Next>\n      <span>Next →</span>\n    </Pagination.Next>"
      : `<Pagination.Next${values.showLabels ? "" : ' label=""'} />`;
    return `<Pagination density="${values.density}"${colorAttr}>
  <Pagination.Content>
    ${prev}
    <Pagination.Item isActive={${values.activePage === "1"}}>1</Pagination.Item>
    <Pagination.Item isActive={${values.activePage === "2"}}>2</Pagination.Item>
    <Pagination.Item isActive={${values.activePage === "3"}}>3</Pagination.Item>${values.showEllipsis ? `\n    <Pagination.Ellipsis />\n    <Pagination.Item isActive={${values.activePage === "10"}}>10</Pagination.Item>` : ""}
    ${next}
  </Pagination.Content>
</Pagination>`;
  },
  render: (values) => (
    <Pagination
      density={values.density}
      color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
    >
      <Pagination.Content>
        {values.customArrows ? (
          <Pagination.Prev>
            <span>← Back</span>
          </Pagination.Prev>
        ) : (
          <Pagination.Prev {...(values.showLabels ? {} : { label: "" })} />
        )}
        <Pagination.Item isActive={values.activePage === "1"}>1</Pagination.Item>
        <Pagination.Item isActive={values.activePage === "2"}>2</Pagination.Item>
        <Pagination.Item isActive={values.activePage === "3"}>3</Pagination.Item>
        {values.showEllipsis && (
          <>
            <Pagination.Ellipsis />
            <Pagination.Item isActive={values.activePage === "10"}>10</Pagination.Item>
          </>
        )}
        {values.customArrows ? (
          <Pagination.Next>
            <span>Next →</span>
          </Pagination.Next>
        ) : (
          <Pagination.Next {...(values.showLabels ? {} : { label: "" })} />
        )}
      </Pagination.Content>
    </Pagination>
  ),
});
