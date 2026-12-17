"use client";

import { AreaChart } from "@punctul/core/area-chart";
import { Badge } from "@punctul/core/badge";
import { BarChart } from "@punctul/core/bar-chart";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@punctul/core/card";
import { DonutChart } from "@punctul/core/donut-chart";
import { Sparkline } from "@punctul/core/sparkline";
import { StatusIndicator } from "@punctul/core/status-indicator";
import { type ColumnDef, DataTable } from "@punctul/core/table/data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Heading, Text } from "@punctul/core/typography";
import { VirtualList, type VirtualListHandle } from "@punctul/core/virtual-list";
import { useEffect, useMemo, useRef, useState } from "react";

interface TransactionRecord extends Record<string, unknown> {
  id: string;
  user: string;
  amount: number;
  status: "Completed" | "Pending" | "Failed";
  sparkline: number[];
  date: string;
}

const MONTHLY_DATA = [
  { label: "Jan", value: 340 },
  { label: "Feb", value: 580 },
  { label: "Mar", value: 490 },
  { label: "Apr", value: 810 },
  { label: "May", value: 950 },
  { label: "Jun", value: 1240 },
  { label: "Jul", value: 1100 },
];

const SPLINE_POINTS = [42, 68, 55, 89, 120, 112, 145, 138, 175, 160, 210];

const TABLE_COLUMNS: ColumnDef<TransactionRecord>[] = [
  {
    id: "id",
    header: "Transaction ID",
    accessorKey: "id",
    width: 120,
    enableResizing: true,
  },
  {
    id: "user",
    header: "Customer",
    accessorKey: "user",
    enableSorting: true,
    width: 160,
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    width: 130,
    cell: ({ value }) => {
      const val = String(value);
      const color = val === "Completed" ? "success" : val === "Pending" ? "warning" : "danger";
      return (
        <Badge variant="soft" color={color} density="compact">
          {val}
        </Badge>
      );
    },
  },
  {
    id: "amount",
    header: "Amount ($)",
    accessorKey: "amount",
    align: "right",
    enableSorting: true,
    width: 120,
    cell: ({ value }) => <strong>${Number(value).toLocaleString()}</strong>,
  },
  {
    id: "sparkline",
    header: "Trend (7D)",
    accessorKey: "sparkline",
    width: 140,
    cell: ({ value }) => (
      <Sparkline data={value as number[]} width={100} height={24} color="var(--shin-primary)" />
    ),
  },
  { id: "date", header: "Timestamp", accessorKey: "date", width: 120 },
];

/**
 * Interactive stress-suite island for the Benchmarks page: a 100k-item
 * VirtualList, a 5k-row virtualized DataTable, and SVG micro-charts behind one Tabs
 * switcher. The surrounding page stays a Server Component.
 */
export function BenchmarkStressSuite() {
  const [activeTab, setActiveTab] = useState<"list" | "table" | "charts">("list");

  // 1. Stress Test Data: 100,000 Log Items
  const [itemCount, setItemCount] = useState<number>(100000);
  const virtualListRef = useRef<VirtualListHandle>(null);
  const [renderedRows, setRenderedRows] = useState(0);
  const [fps, setFps] = useState<number | null>(null);

  // Count the rows the virtualizer actually mounted; this is the real proof of
  // DOM recycling, not a hard-coded "~18 nodes" claim.
  useEffect(() => {
    if (activeTab !== "list") return;
    const container = virtualListRef.current?.getContainer();
    if (!container) return;
    const update = () => {
      setRenderedRows(virtualListRef.current?.getRenderedCount() ?? 0);
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [activeTab]);

  // Sample the browser's frame rate while the virtual list is visible. The
  // number is honest about the display: 60 on a 60 Hz panel, 120 on 120 Hz.
  useEffect(() => {
    if (activeTab !== "list") {
      setFps(null);
      return;
    }
    let frame = 0;
    let frames = 0;
    let last = performance.now();
    const sample = (now: number) => {
      frames += 1;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      frame = requestAnimationFrame(sample);
    };
    frame = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(frame);
  }, [activeTab]);

  const logsData = useMemo(() => {
    const levels: ("INFO" | "WARN" | "ERROR")[] = ["INFO", "WARN", "ERROR"];
    return Array.from({ length: itemCount }, (_, i) => ({
      id: i + 1,
      timestamp: `2026-10-01 21:${(i % 60).toString().padStart(2, "0")}:${((i * 7) % 60).toString().padStart(2, "0")}.${(i % 999).toString().padStart(3, "0")}`,
      level: levels[i % 3]!,
      message: `Cluster node-worker-${(i % 16) + 1} synchronized chunk ${(i * 41) % 10000} successfully`,
      latency: 12 + ((i * 17) % 85),
    }));
  }, [itemCount]);

  // 2. Stress Test Data: 5,000 Transactions for Table
  const transactionsData: TransactionRecord[] = useMemo(() => {
    const statuses: ("Completed" | "Pending" | "Failed")[] = ["Completed", "Pending", "Failed"];
    const names = [
      "Shin Alpha",
      "Nguyen Tech",
      "Cyber Corp",
      "Aero Dynamic",
      "Quantum Labs",
      "Hyperion AI",
    ];

    return Array.from({ length: 5000 }, (_, i) => {
      const base = 50 + (i % 200);
      return {
        id: `TXN-${100000 + i}`,
        user: names[i % names.length]!,
        amount: 120 + ((i * 37) % 2500),
        status: statuses[i % 3]!,
        sparkline: [base, base + 15, base - 10, base + 30, base + 20, base + 45],
        date: "2026-10-01",
      };
    });
  }, []);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => setActiveTab(val as "list" | "table" | "charts")}
      variant="line"
    >
      <TabsList>
        <TabsTrigger value="list">🚀 100k VirtualList</TabsTrigger>
        <TabsTrigger value="table">📊 Virtual &amp; Data Table</TabsTrigger>
        <TabsTrigger value="charts">📈 Hardware-Accelerated Micro-Charts</TabsTrigger>
      </TabsList>

      <TabsContent value="list" className="space-y-lg">
        <div className="flex items-center justify-between flex-wrap gap-lg mb-lg">
          <div className="flex items-center gap-sm">
            <Text as="span" variant="muted">
              Item count:
            </Text>
            <ToggleGroup
              type="single"
              density="compact"
              aria-label="Virtual list item count"
              value={String(itemCount)}
              onValueChange={(value) => {
                if (value.length > 0) setItemCount(Number(value));
              }}
            >
              <ToggleGroupItem value="10000">10,000</ToggleGroupItem>
              <ToggleGroupItem value="100000">100,000</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex items-center gap-sm">
            <Button
              variant="outline"
              density="compact"
              onClick={() => virtualListRef.current?.scrollToIndex(0, { smooth: true })}
            >
              Top (0)
            </Button>
            <Button
              variant="outline"
              density="compact"
              onClick={() =>
                virtualListRef.current?.scrollToIndex(Math.floor(itemCount / 2), {
                  smooth: true,
                })
              }
            >
              Middle ({Math.floor(itemCount / 2).toLocaleString()})
            </Button>
            <Button
              variant="outline"
              density="compact"
              onClick={() =>
                virtualListRef.current?.scrollToIndex(itemCount - 1, {
                  smooth: true,
                })
              }
            >
              End ({(itemCount - 1).toLocaleString()})
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center gap-sm">
            <Badge variant="soft" color="success">
              {fps ?? "—"} FPS live
            </Badge>
            <Badge variant="outline">{renderedRows.toLocaleString()} DOM rows</Badge>
            <Badge variant="outline">{itemCount.toLocaleString()} records</Badge>
            <Text as="span" variant="muted">
              Only the viewport plus overscan is mounted. FPS follows your display refresh (60/120
              Hz); GPU transforms and <code>content-visibility</code> keep scrolling composited.
            </Text>
          </CardContent>
        </Card>

        <VirtualList
          ref={virtualListRef}
          data={logsData}
          itemHeight={44}
          overscan={5}
          className="h-125"
        >
          {(log) => (
            <div className="shin-docs-log-row flex items-center gap-lg px-lg h-11">
              <span className="shin-docs-log-muted w-14 shrink-0">#{log.id}</span>
              <span className="shin-docs-log-muted w-40 shrink-0">{log.timestamp}</span>
              <span className="flex items-center gap-2xs w-16 shrink-0">
                <StatusIndicator
                  aria-hidden="true"
                  size="sm"
                  color={
                    log.level === "ERROR" ? "danger" : log.level === "WARN" ? "warning" : "success"
                  }
                  className="shrink-0"
                />
                <strong>[{log.level}]</strong>
              </span>
              <span className="flex-1 truncate">{log.message}</span>
              <span className="shin-docs-log-muted shrink-0">{log.latency}ms</span>
            </div>
          )}
        </VirtualList>
      </TabsContent>

      <TabsContent value="table">
        <Text variant="muted">
          5,000-row virtualized table with row sparklines, multi-column sorting (Shift+Click),
          instant search, and drag-to-resize columns.
        </Text>

        <DataTable
          data={transactionsData}
          columns={TABLE_COLUMNS}
          enableSorting
          enableFiltering
          enableColumnResizing
          selectionMode="multiple"
          virtualized
          virtualRowHeight={48}
          virtualHeight={480}
          filterPlaceholder="Filter transactions or customers..."
        />
      </TabsContent>

      <TabsContent value="charts" className="grid grid-cols-1 md:grid-cols-2 gap-xl">
        {/* Card 1: Area Spline Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Area Spline Chart</CardTitle>
            <CardDescription>Fritsch-Carlson Cubic Spline + Gradient Fill</CardDescription>
          </CardHeader>
          <CardContent>
            <AreaChart data={SPLINE_POINTS} width={340} height={180} />
          </CardContent>
        </Card>

        {/* Card 2: Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Bar Chart</CardTitle>
            <CardDescription>Hover tracking crosshair &amp; CSS variable theming</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={MONTHLY_DATA} width={340} height={180} />
          </CardContent>
        </Card>

        {/* Card 3: Donut Progress & Segments */}
        <Card>
          <CardHeader>
            <CardTitle>Donut Progress Chart</CardTitle>
            <CardDescription>SVG stroke-dasharray + KPI center display</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <DonutChart
              segments={[
                {
                  label: "Frontend",
                  value: 45,
                  color: "var(--shin-primary)",
                },
                {
                  label: "Backend",
                  value: 30,
                  color: "var(--shin-chart-6)",
                },
                {
                  label: "Database",
                  value: 25,
                  color: "var(--shin-success)",
                },
              ]}
              size={180}
              strokeWidth={16}
              centerContent={
                <div className="text-center">
                  <Heading level={4} size="h3">
                    87%
                  </Heading>
                  <Text variant="caption">Target Q4</Text>
                </div>
              }
            />
          </CardContent>
        </Card>

        {/* Card 4: Sparklines Showcase */}
        <Card>
          <CardHeader>
            <CardTitle>Micro Sparklines</CardTitle>
            <CardDescription>
              Zero-dependency inline sparklines for table cells &amp; metric cards
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-sm">
            <Card
              variant="elevated"
              density="ultra"
              className="flex-row items-center justify-between"
            >
              <CardHeader>
                <CardTitle>Server Metrics</CardTitle>
                <CardDescription>74.2%</CardDescription>
              </CardHeader>
              <CardContent className="flex-initial">
                <Sparkline data={[20, 35, 40, 30, 60, 55, 74]} height={32} color="warning" />
              </CardContent>
            </Card>
            <Card
              variant="elevated"
              density="ultra"
              className="flex-row items-center justify-between"
            >
              <CardHeader>
                <CardTitle>Network Throughput</CardTitle>
                <CardDescription>1.8 GB/s</CardDescription>
              </CardHeader>
              <CardContent className="flex-initial">
                <Sparkline data={[10, 25, 45, 60, 80, 75, 95]} height={32} color="danger" />
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
