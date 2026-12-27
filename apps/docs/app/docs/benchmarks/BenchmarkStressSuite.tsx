"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent } from "@punctul/core/card";
import { StatusIndicator } from "@punctul/core/status-indicator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Text } from "@punctul/core/typography";
import { VirtualList, type VirtualListHandle } from "@punctul/core/virtual-list";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";

const TableBenchmarkPanel = dynamic(
  () => import("./TableBenchmarkPanel").then((module) => module.TableBenchmarkPanel),
  { ssr: false },
);

const ChartsBenchmarkPanel = dynamic(
  () => import("./ChartsBenchmarkPanel").then((module) => module.ChartsBenchmarkPanel),
  { ssr: false },
);

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

/**
 * Interactive stress-suite island for the Benchmarks page: a 100k-item
 * VirtualList, a 5k-row virtualized DataTable, and SVG micro-charts behind one Tabs
 * switcher. The surrounding page stays a Server Component.
 */
export function BenchmarkStressSuite() {
  const [activeTab, setActiveTab] = useState<"list" | "table" | "charts">("list");
  const [hasVisitedTable, setHasVisitedTable] = useState(false);
  const [hasVisitedCharts, setHasVisitedCharts] = useState(false);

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

  // Sample the browser's frame rate while the virtual list is visible and the
  // tab is in the foreground. The number follows the display refresh rate.
  useEffect(() => {
    if (activeTab !== "list") {
      setFps(null);
      return;
    }
    let frame = 0;
    let frames = 0;
    let last = performance.now();
    const sample = (now: number) => {
      if (document.visibilityState === "hidden") {
        frame = 0;
        return;
      }
      frames += 1;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      frame = requestAnimationFrame(sample);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        if (frame !== 0) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      } else if (frame === 0) {
        frames = 0;
        last = performance.now();
        frame = requestAnimationFrame(sample);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    if (document.visibilityState !== "hidden") {
      frame = requestAnimationFrame(sample);
    }
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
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

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => {
        const next = val as "list" | "table" | "charts";
        setActiveTab(next);
        if (next === "table") setHasVisitedTable(true);
        if (next === "charts") setHasVisitedCharts(true);
      }}
      variant="line"
    >
      <TabsList>
        <TabsTrigger value="list">100k VirtualList</TabsTrigger>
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
              Middle ({NUMBER_FORMAT.format(Math.floor(itemCount / 2))})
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
              End ({NUMBER_FORMAT.format(itemCount - 1)})
            </Button>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center gap-sm">
            <Badge variant="soft" color="success">
              {fps ?? "—"} FPS live
            </Badge>
            <Badge variant="outline">{NUMBER_FORMAT.format(renderedRows)} DOM rows</Badge>
            <Badge variant="outline">{NUMBER_FORMAT.format(itemCount)} records</Badge>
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
              <span className="shin-docs-log-muted hidden sm:inline w-40 shrink-0">
                {log.timestamp}
              </span>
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

      <TabsContent value="table">{hasVisitedTable && <TableBenchmarkPanel />}</TabsContent>

      <TabsContent value="charts" className="grid grid-cols-1 md:grid-cols-2 gap-xl">
        {hasVisitedCharts && <ChartsBenchmarkPanel />}
      </TabsContent>
    </Tabs>
  );
}
