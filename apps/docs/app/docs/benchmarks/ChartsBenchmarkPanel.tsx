"use client";

import { AreaChart } from "@punctul/core/area-chart";
import { BarChart } from "@punctul/core/bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@punctul/core/card";
import { DonutChart } from "@punctul/core/donut-chart";
import { Sparkline } from "@punctul/core/sparkline";
import { Heading, Text } from "@punctul/core/typography";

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

export function ChartsBenchmarkPanel() {
  return (
    <>
      {/* Card 1: Area Spline Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Area Spline Chart</CardTitle>
          <CardDescription>Fritsch-Carlson Cubic Spline + Gradient Fill</CardDescription>
        </CardHeader>
        <CardContent>
          <AreaChart data={SPLINE_POINTS} fullWidth height={180} />
        </CardContent>
      </Card>

      {/* Card 2: Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Bar Chart</CardTitle>
          <CardDescription>Hover tracking crosshair &amp; CSS variable theming</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChart data={MONTHLY_DATA} fullWidth height={180} />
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
            In-house inline sparklines for table cells &amp; metric cards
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
    </>
  );
}
