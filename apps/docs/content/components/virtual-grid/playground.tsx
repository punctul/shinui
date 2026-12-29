"use client";

import { Card, CardDescription, CardHeader, CardTitle } from "@punctul/core/card";
import { VirtualGrid } from "@punctul/core/virtual-list";
import { useMemo } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface VirtualGridPlaygroundProps {
  itemCount: number;
  minItemWidth: number;
  maxColumns: number;
  rowHeight: number;
  gap: number;
  overscan: number;
}

function GridDemo(values: VirtualGridPlaygroundProps) {
  const servers = useMemo(
    () =>
      Array.from({ length: values.itemCount }, (_, index) => ({
        id: index + 1,
        name: `edge-${String(index + 1).padStart(3, "0")}`,
        load: Math.round(10 + ((index * 13) % 85)),
      })),
    [values.itemCount],
  );

  return (
    <VirtualGrid
      data={servers}
      minItemWidth={values.minItemWidth}
      {...(values.maxColumns > 0 ? { maxColumns: values.maxColumns } : {})}
      rowHeight={values.rowHeight}
      gap={values.gap}
      overscan={values.overscan}
      className="h-75 w-full"
    >
      {(server) => (
        <Card density="ultra" className="h-full">
          <CardHeader>
            <CardTitle>{server.name}</CardTitle>
            <CardDescription>
              Load {server.load}% | <strong>{server.id}</strong>
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </VirtualGrid>
  );
}

export const Playground = definePlayground<VirtualGridPlaygroundProps>({
  component: "VirtualGrid",
  controls: {
    itemCount: {
      min: 50,
      max: 1000,
      step: 50,
      default: 400,
      description: "Number of virtual grid cards",
    },
    minItemWidth: {
      min: 120,
      max: 240,
      step: 10,
      default: 120,
      description: "Responsive auto-fitting column min-width",
    },
    maxColumns: {
      min: 0,
      max: 8,
      step: 1,
      default: 0,
      description: "Maximum columns (0 = auto-fit)",
    },
    rowHeight: {
      min: 60,
      max: 140,
      step: 10,
      default: 60,
      description: "Row height of each grid card",
    },
    gap: {
      min: 8,
      max: 24,
      step: 4,
      default: 8,
      description: "Gap spacing between items",
    },
    overscan: {
      min: 1,
      max: 10,
      step: 1,
      default: 3,
      description: "Offscreen buffer rows rendered",
    },
  },
  snippet: (values) => `<VirtualGrid
  data={servers}
  minItemWidth={${values.minItemWidth}}${values.maxColumns > 0 ? `\n  maxColumns={${values.maxColumns}}` : ""}
  rowHeight={${values.rowHeight}}
  gap={${values.gap}}
  overscan={${values.overscan}}
  style={{ height: 320 }}
>
  {(server) => (
    <div className="server-card">
      <span>{server.name}</span>
      <span>Load {server.load}%</span>
    </div>
  )}
</VirtualGrid>`,
  render: (values) => <GridDemo {...values} />,
});
