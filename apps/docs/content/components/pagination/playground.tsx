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
  },
  snippet: (values) => {
    const colorAttr = values.color && values.color !== "default" ? ` color="${values.color}"` : "";
    return `<Pagination density="${values.density}"${colorAttr}>
  <Pagination.Content>
    <Pagination.Prev${values.showLabels ? "" : ' label=""'} />
    <Pagination.Item isActive={${values.activePage === "1"}}>1</Pagination.Item>
    <Pagination.Item isActive={${values.activePage === "2"}}>2</Pagination.Item>
    <Pagination.Item isActive={${values.activePage === "3"}}>3</Pagination.Item>${values.showEllipsis ? `\n    <Pagination.Ellipsis />\n    <Pagination.Item isActive={${values.activePage === "10"}}>10</Pagination.Item>` : ""}
    <Pagination.Next${values.showLabels ? "" : ' label=""'} />
  </Pagination.Content>
</Pagination>`;
  },
  render: (values) => (
    <Pagination
      density={values.density}
      color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
    >
      <Pagination.Content>
        <Pagination.Prev {...(values.showLabels ? {} : { label: "" })} />
        <Pagination.Item isActive={values.activePage === "1"}>1</Pagination.Item>
        <Pagination.Item isActive={values.activePage === "2"}>2</Pagination.Item>
        <Pagination.Item isActive={values.activePage === "3"}>3</Pagination.Item>
        {values.showEllipsis && (
          <>
            <Pagination.Ellipsis />
            <Pagination.Item isActive={values.activePage === "10"}>10</Pagination.Item>
          </>
        )}
        <Pagination.Next {...(values.showLabels ? {} : { label: "" })} />
      </Pagination.Content>
    </Pagination>
  ),
});
