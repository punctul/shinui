"use client";

import { AreaChart } from "@punctul/core/area-chart";
import { Badge } from "@punctul/core/badge";
import { BarChart } from "@punctul/core/bar-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { Text } from "@punctul/core/typography";
import { VirtualList, VirtualListItem } from "@punctul/core/virtual-list";
import { BarChart3, ListOrdered, Zap } from "lucide-react";
import { useState } from "react";

const ROW_COUNT = 100_000;
const numberFormatter = new Intl.NumberFormat("en-US");

const CHART_DATA = [
  { label: "Jan", value: 42 },
  { label: "Feb", value: 48 },
  { label: "Mar", value: 45 },
  { label: "Apr", value: 61 },
  { label: "May", value: 58 },
  { label: "Jun", value: 72 },
  { label: "Jul", value: 69 },
  { label: "Aug", value: 84 },
  { label: "Sep", value: 79 },
  { label: "Oct", value: 92 },
  { label: "Nov", value: 88 },
  { label: "Dec", value: 104 },
] as const;

const ROW_STATUS = ["indexed", "indexed", "indexed", "review", "indexed"] as const;

export function LiveDataDemo() {
  const [rows] = useState(() => Array.from({ length: ROW_COUNT }, (_, index) => index));

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <div className="flex flex-wrap items-center gap-xs">
            <Badge variant="soft" density="compact" leftSlot={<Zap size={12} />}>
              Client island
            </Badge>
            <Badge variant="outline" density="compact">
              100,000 rows
            </Badge>
            <Badge variant="outline" density="compact">
              SVG chart
            </Badge>
          </div>
          <Text as="span" variant="caption">
            This data preview is a client island
          </Text>
        </div>
        <CardTitle>Feel the data UI in the browser</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="virtual-list" variant="line" density="compact">
          <TabsList>
            <TabsTrigger value="virtual-list">
              <ListOrdered size={14} aria-hidden="true" />
              <span>VirtualList</span>
            </TabsTrigger>
            <TabsTrigger value="chart">
              <BarChart3 size={14} aria-hidden="true" />
              <span>LineChart</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="virtual-list" className="space-y-sm">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <Text variant="muted">
                Scroll the list. Only the visible rows are mounted; the rest stay in the index.
              </Text>
              <Badge variant="ghost" density="compact">
                {numberFormatter.format(ROW_COUNT)} records
              </Badge>
            </div>
            <VirtualList
              data={rows}
              itemHeight={32}
              overscan={6}
              density="compact"
              style={{ height: 320 }}
              aria-label="100,000 row virtualized demo"
            >
              {(row) => (
                <VirtualListItem
                  leftSlot={
                    <code className="w-20 shrink-0">#{numberFormatter.format(row + 1)}</code>
                  }
                  rightSlot={
                    <span className="flex shrink-0 items-center gap-md">
                      <span className="hidden sm:inline">tenant-{row % 12}</span>
                      <Badge
                        variant="soft"
                        density="ultra"
                        color={
                          ROW_STATUS[row % ROW_STATUS.length] === "review" ? "warning" : "success"
                        }
                      >
                        {ROW_STATUS[row % ROW_STATUS.length]}
                      </Badge>
                    </span>
                  }
                >
                  <span className="truncate">Event {numberFormatter.format(row)}</span>
                </VirtualListItem>
              )}
            </VirtualList>
          </TabsContent>

          <TabsContent value="chart" className="space-y-sm">
            <Text variant="muted">
              Hover the chart for the crosshair and tooltip. The same component renders a visually
              hidden data table for assistive technology.
            </Text>
            <div className="flex flex-col md:flex-row items-center justify-between gap-sm">
              <BarChart
                data={CHART_DATA}
                fullWidth
                ariaLabel="Monthly throughput from January to December"
                showGrid
                xTicksCount={6}
                formatTickY={(value) => `${value}k`}
              />
              <AreaChart
                data={CHART_DATA}
                fullWidth
                ariaLabel="Monthly throughput from January to December"
                showGrid
                formatTickY={(value) => `${value}k`}
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
