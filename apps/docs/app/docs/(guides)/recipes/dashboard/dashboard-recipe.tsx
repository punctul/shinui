"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Sparkline } from "@punctul/core/sparkline";
import { Stat } from "@punctul/core/stat";
import { type ColumnDef, DataTable } from "@punctul/core/table/data";
import { Text } from "@punctul/core/typography";
import { useState } from "react";

type ServiceStatus = "Healthy" | "Degraded" | "Down";

interface ServiceRow extends Record<string, unknown> {
  id: string;
  service: string;
  region: string;
  status: ServiceStatus;
  requestsPerMin: number;
  latencyMs: number;
  errorRate: number;
  cpuPercent: number;
}

const SERVICE_NAMES = [
  "API Gateway",
  "Auth Service",
  "Billing Worker",
  "Cache Layer",
  "Event Bus",
  "Search Node",
  "Media Pipeline",
  "Notification Hub",
] as const;

const REGIONS = ["us-east-1", "us-west-2", "eu-west-1", "ap-southeast-1"] as const;

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildServiceRows(count: number): ServiceRow[] {
  const random = createRandom(20261001);
  return Array.from({ length: count }, (_, index) => {
    const base = SERVICE_NAMES[index % SERVICE_NAMES.length]!;
    const generation = Math.floor(index / SERVICE_NAMES.length);
    const roll = random();
    const status: ServiceStatus = roll < 0.82 ? "Healthy" : roll < 0.94 ? "Degraded" : "Down";
    const errorRate =
      status === "Healthy"
        ? random() * 0.6
        : status === "Degraded"
          ? 1.5 + random() * 4.5
          : 12 + random() * 28;

    return {
      id: `svc-${index + 1}`,
      service: generation === 0 ? base : `${base} #${generation + 1}`,
      region: REGIONS[Math.floor(random() * REGIONS.length)]!,
      status,
      requestsPerMin: Math.round(200 + random() * 4000),
      latencyMs: Math.round(20 + random() * (status === "Healthy" ? 180 : 760)),
      errorRate: Number(errorRate.toFixed(2)),
      cpuPercent: Math.round(8 + random() * 88),
    };
  });
}

const SERVICE_ROWS = buildServiceRows(120);

const TOTAL_REQUESTS = SERVICE_ROWS.reduce((sum, row) => sum + row.requestsPerMin, 0);
const HEALTHY_SERVICES = SERVICE_ROWS.filter((row) => row.status === "Healthy").length;
const AVERAGE_ERROR_RATE =
  SERVICE_ROWS.reduce((sum, row) => sum + row.errorRate, 0) / SERVICE_ROWS.length;
const AT_RISK_SERVICES = SERVICE_ROWS.length - HEALTHY_SERVICES;

const STATUS_COLOR = {
  Healthy: "success",
  Degraded: "warning",
  Down: "danger",
} as const satisfies Record<ServiceStatus, string>;

const SERVICE_COLUMNS: ColumnDef<ServiceRow>[] = [
  {
    id: "service",
    header: "Service",
    accessorKey: "service",
    enableSorting: true,
    enableResizing: true,
    width: 190,
  },
  { id: "region", header: "Region", accessorKey: "region", width: 140 },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    width: 120,
    cell: ({ value }) => {
      const status = String(value) as ServiceStatus;
      const color = STATUS_COLOR[status] ?? "neutral";
      return (
        <Badge variant="soft" density="compact" color={color}>
          {status}
        </Badge>
      );
    },
  },
  {
    id: "requestsPerMin",
    header: "Req / min",
    accessorKey: "requestsPerMin",
    numeric: true,
    align: "end",
    width: 120,
    cell: ({ value }) => Number(value).toLocaleString("en-US"),
  },
  {
    id: "latencyMs",
    header: "Latency",
    accessorKey: "latencyMs",
    numeric: true,
    align: "end",
    width: 110,
    cell: ({ value }) => `${String(value)} ms`,
  },
  {
    id: "errorRate",
    header: "Error rate",
    accessorKey: "errorRate",
    numeric: true,
    align: "end",
    width: 110,
    cell: ({ value }) => `${Number(value).toFixed(2)}%`,
  },
  {
    id: "cpuPercent",
    header: "CPU",
    accessorKey: "cpuPercent",
    numeric: true,
    align: "end",
    width: 90,
    cell: ({ value }) => `${String(value)}%`,
  },
];

const KPI_SPARKLINES = {
  requests: [182, 196, 188, 214, 228, 221, 246, 252, 241, 263, 278, 286],
  latency: [226, 214, 219, 205, 198, 192, 187, 194, 181, 178, 184, 176],
  errors: [0.21, 0.24, 0.19, 0.28, 0.31, 0.26, 0.34, 0.3, 0.38, 0.36, 0.41, 0.39],
} as const;

/**
 * Client island for the data dashboard recipe: KPI stats over a selectable,
 * filterable, virtualized service DataTable with controlled selection state.
 */
export function DashboardRecipe() {
  const [selectedKeys, setSelectedKeys] = useState<Set<string | number>>(() => new Set());
  const selectedCount = selectedKeys.size;

  return (
    <div className="space-y-lg">
      <div className="grid grid-cols-1 gap-md sm:grid-cols-2 xl:grid-cols-4">
        <Stat density="compact">
          <Stat.Label>Requests / min</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value>{TOTAL_REQUESTS.toLocaleString("en-US")}</Stat.Value>
            <Stat.Trend trend="up" value="+8.4%" />
          </div>
          <Stat.HelpText>Across all {SERVICE_ROWS.length} services</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={KPI_SPARKLINES.requests}
              width={140}
              height={36}
              color="primary"
              ariaLabel="Requests per minute over the last 12 samples"
            />
          </Stat.Chart>
        </Stat>

        <Stat density="compact">
          <Stat.Label>p95 latency</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value unit="ms">184</Stat.Value>
            <Stat.Trend trend="down" value="-6.2%" color="success" />
          </div>
          <Stat.HelpText>Rolling 5-minute percentile</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={KPI_SPARKLINES.latency}
              width={140}
              height={36}
              color="success"
              ariaLabel="p95 latency over the last 12 samples"
            />
          </Stat.Chart>
        </Stat>

        <Stat density="compact">
          <Stat.Label>Error rate</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value unit="%">{AVERAGE_ERROR_RATE.toFixed(2)}</Stat.Value>
            <Stat.Trend trend="up" value="+0.08%" color="danger" />
          </div>
          <Stat.HelpText>Average across service instances</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={KPI_SPARKLINES.errors}
              width={140}
              height={36}
              color="danger"
              ariaLabel="Error rate over the last 12 samples"
            />
          </Stat.Chart>
        </Stat>

        <Stat density="compact">
          <Stat.Label>Healthy services</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value unit={`of ${SERVICE_ROWS.length}`}>{HEALTHY_SERVICES}</Stat.Value>
            <Stat.Trend trend="neutral" value={`${AT_RISK_SERVICES} at risk`} />
          </div>
          <Stat.HelpText>Latest health check sweep</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={[96, 98, 97, 99, 101, 100, 102, 101, 103, 102, 104, HEALTHY_SERVICES]}
              width={140}
              height={36}
              color="warning"
              ariaLabel="Healthy service count over the last 12 sweeps"
            />
          </Stat.Chart>
        </Stat>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-sm">
        <Text as="span" role="status" aria-live="polite" variant="muted">
          {selectedCount === 0
            ? "No services selected"
            : `${selectedCount} of ${SERVICE_ROWS.length} services selected`}
        </Text>
        <Button
          variant="outline"
          density="compact"
          disabled={selectedCount === 0}
          onClick={() => setSelectedKeys(new Set())}
        >
          Clear selection
        </Button>
      </div>

      <DataTable<ServiceRow>
        data={SERVICE_ROWS}
        columns={SERVICE_COLUMNS}
        density="compact"
        caption="Service health, traffic, and latency"
        enableSorting
        enableFiltering
        filterLabel="Filter services"
        filterPlaceholder="Filter services by name, region, or status..."
        enableColumnResizing
        enableColumnVisibility
        selectionMode="multiple"
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        virtualized
        virtualHeight={380}
        labels={{
          scrollableTable: "Service health table",
          selectAll: "Select all services",
          selectRow: (rowId) => `Select service ${String(rowId)}`,
        }}
      />
    </div>
  );
}
