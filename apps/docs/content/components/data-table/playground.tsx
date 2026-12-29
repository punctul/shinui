"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import type { ColumnDef, TableDensity } from "@punctul/core/table/data";
import { DataTable } from "@punctul/core/table/data";
import { Text } from "@punctul/core/typography";
import { type ComponentProps, useMemo, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

type ServiceRow = Record<string, unknown> & {
  id: number;
  name: string;
  cpu: string;
  memory: string;
  status: string;
  region: string;
};

const serviceColumns: ColumnDef<ServiceRow>[] = [
  { id: "name", header: "Service", accessorKey: "name", enableSorting: true },
  { id: "cpu", header: "CPU", accessorKey: "cpu", align: "end", numeric: true },
  { id: "memory", header: "Memory", accessorKey: "memory", align: "end", numeric: true },
  { id: "region", header: "Region", accessorKey: "region" },
  { id: "status", header: "Status", accessorKey: "status" },
];

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

const serviceSeed: ServiceRow[] = [
  {
    id: 1,
    name: "API Gateway",
    cpu: "12%",
    memory: "1.2 GB",
    status: "Healthy",
    region: "us-east-1",
  },
  {
    id: 2,
    name: "Auth Service",
    cpu: "84%",
    memory: "3.4 GB",
    status: "Warning",
    region: "us-west-2",
  },
  {
    id: 3,
    name: "Gamma Worker",
    cpu: "35%",
    memory: "2.1 GB",
    status: "Healthy",
    region: "eu-west-1",
  },
  {
    id: 4,
    name: "Cache Layer",
    cpu: "6%",
    memory: "0.8 GB",
    status: "Healthy",
    region: "ap-east-1",
  },
  {
    id: 5,
    name: "Event Bus",
    cpu: "52%",
    memory: "1.9 GB",
    status: "Degraded",
    region: "us-east-1",
  },
  {
    id: 6,
    name: "Search Node",
    cpu: "28%",
    memory: "4.2 GB",
    status: "Healthy",
    region: "us-east-1",
  },
];

function buildServiceRows(count: number): ServiceRow[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = serviceSeed[index % serviceSeed.length]!;
    const generation = Math.floor(index / serviceSeed.length);

    return {
      ...seed,
      id: index + 1,
      name: generation === 0 ? seed.name : `${seed.name} #${generation + 1}`,
    };
  });
}

// Stands in for a database: the table only ever receives one page of it.
const SERVER_ROWS = buildServiceRows(1000);
const SERVER_PAGE_SIZE = 5;

function ServerModeDemo() {
  const [page, setPage] = useState(1);
  const start = (page - 1) * SERVER_PAGE_SIZE;

  return (
    <DataTable<ServiceRow>
      data={SERVER_ROWS.slice(start, start + SERVER_PAGE_SIZE)}
      rowCount={SERVER_ROWS.length}
      pageSize={SERVER_PAGE_SIZE}
      page={page}
      onPageChange={setPage}
      columns={serviceColumns.slice(0, 3)}
      enableSorting={false}
    />
  );
}

type SpendRow = { id: number; team: string; project: string; cost: number };

const spendRows: SpendRow[] = [
  { id: 1, team: "Platform", project: "Edge cache", cost: 1240 },
  { id: 2, team: "Growth", project: "Onboarding", cost: 380 },
  { id: 3, team: "Platform", project: "Build farm", cost: 2210 },
  { id: 4, team: "Growth", project: "Referrals", cost: 540 },
];

const spendColumns: ColumnDef<SpendRow>[] = [
  { id: "team", header: "Team", accessorKey: "team" },
  { id: "project", header: "Project", accessorKey: "project", aggregate: "count" },
  {
    id: "cost",
    header: "Cost ($)",
    accessorKey: "cost",
    align: "end",
    numeric: true,
    aggregate: "sum",
  },
];

interface DataTablePlaygroundProps {
  density: TableDensity;
  rowCount: number;
  enableSorting: boolean;
  enableFiltering: boolean;
  enableColumnResizing: boolean;
  enableColumnVisibility: boolean;
  stickyHeader: boolean;
  pageSize: "0" | "10" | "25" | "50" | "100";
  selectionMode: "none" | "single" | "multiple";
  virtualized: boolean;
  virtualHeight: number;
  filterPlaceholder: string;
  animateSort: boolean;
  loading: boolean;
}

// Memoized so toggling an unrelated control does not rebuild the dataset.
function ServiceTable({
  rowCount,
  loading,
  ...props
}: { rowCount: number; loading: boolean } & Omit<
  ComponentProps<typeof DataTable<ServiceRow>>,
  "data" | "loading" | "rowCount"
>) {
  const data = useMemo(() => (loading ? [] : buildServiceRows(rowCount)), [rowCount, loading]);
  return <DataTable<ServiceRow> {...props} data={data} loading={loading} />;
}

export const Playground = definePlayground<DataTablePlaygroundProps>({
  component: "DataTable",
  controls: {
    density: {
      options: ["default", "compact", "ultra"],
      default: "compact",
      demo: true,
      description: "Row height and padding scale",
    },
    rowCount: {
      min: 20,
      max: 1000,
      step: 20,
      default: 120,
      description: "Number of generated service rows",
    },
    enableSorting: {
      default: true,
      description: "Click column headers to sort asc/desc",
    },
    enableFiltering: {
      demo: true,
      default: true,
      description: "Global text search bar above table",
    },
    enableColumnResizing: {
      demo: true,
      default: true,
      description:
        "Draggable column edges (keyboard: Arrow keys, Shift for 64px, Home/End; double-click auto-fits to content)",
    },
    enableColumnVisibility: {
      demo: true,
      default: true,
      description: "Built-in Columns popover for hiding and restoring columns",
    },
    stickyHeader: {
      default: false,
      description: "Pin table header during vertical scroll",
    },
    pageSize: {
      options: ["0", "10", "25", "50", "100"],
      default: "25",
      demo: true,
      description:
        "Initial rows per page via defaultPageSize with a rows-per-page selector (0 disables pagination; hidden while virtualized)",
    },
    selectionMode: {
      options: ["none", "single", "multiple"],
      default: "none",
      description: "Row selection behavior",
    },
    virtualized: {
      demo: true,
      default: true,
      description:
        "Window rows with DOM recycling for large datasets (turn off to preview numbered pagination and the rows-per-page selector)",
    },
    virtualHeight: {
      min: 220,
      max: 480,
      step: 20,
      default: 320,
      description: "Scroll viewport height when virtualization is enabled",
    },
    filterPlaceholder: {
      demo: true,
      default: "Filter services...",
      description: "Placeholder text for the global filter input",
    },
    animateSort: {
      default: false,
      description: "Animate row reordering after sorting or filtering",
    },
    loading: {
      default: false,
      description: "Show skeleton rows while the first page loads",
    },
  },
  snippet: (values) => `<DataTable<ServiceRow>
  data={data}
  columns={columns}
  density="${values.density}"${values.enableSorting ? "\n  enableSorting" : ""}${values.enableFiltering ? "\n  enableFiltering" : ""}${values.enableColumnResizing ? "\n  enableColumnResizing" : ""}${values.enableColumnVisibility ? "\n  enableColumnVisibility" : ""}${values.stickyHeader ? "\n  stickyHeader" : ""}${values.pageSize !== "0" ? `\n  defaultPageSize={${values.pageSize}}\n  pageSizeOptions={[10, 25, 50, 100]}` : ""}${values.selectionMode !== "none" ? `\n  selectionMode="${values.selectionMode}"` : ""}${values.virtualized ? `\n  virtualized\n  virtualHeight={${values.virtualHeight}}` : ""}
  filterPlaceholder="${values.filterPlaceholder}"${values.animateSort ? "\n  animateSort" : ""}${values.loading ? "\n  loading" : ""}
/>`,
  render: (values) => {
    return (
      <>
        <ServiceTable
          key={values.pageSize}
          rowCount={values.rowCount}
          loading={values.loading}
          columns={serviceColumns}
          density={values.density}
          enableSorting={values.enableSorting}
          enableFiltering={values.enableFiltering}
          enableColumnResizing={values.enableColumnResizing}
          enableColumnVisibility={values.enableColumnVisibility}
          stickyHeader={values.stickyHeader}
          filterPlaceholder={values.filterPlaceholder}
          {...(values.pageSize !== "0"
            ? { defaultPageSize: Number(values.pageSize), pageSizeOptions: PAGE_SIZE_OPTIONS }
            : {})}
          selectionMode={values.selectionMode}
          {...(values.selectionMode !== "none" ? { defaultSelectedKeys: new Set([1, 2]) } : {})}
          {...(values.virtualized
            ? { virtualized: true, virtualHeight: values.virtualHeight }
            : {})}
          animateSort={values.animateSort}
        />
        <div className="mt-lg space-y-sm">
          <Text as="p" variant="caption">
            Grouping — groupBy with a count and a sum per team
          </Text>
          <DataTable<SpendRow> data={spendRows} columns={spendColumns} groupBy={["team"]} />
        </div>
        <div className="mt-lg space-y-sm">
          <Text as="p" variant="caption">
            Server mode — rowCount with one page of data at a time
          </Text>
          <ServerModeDemo />
        </div>
        <div className="mt-lg space-y-sm">
          <Text as="p" variant="caption">
            Static table primitives — TableCell tone variants
          </Text>
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Default</TableHead>
                <TableHead scope="col">Muted</TableHead>
                <TableHead scope="col">Subtle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Primary value</TableCell>
                <TableCell tone="muted">Secondary column</TableCell>
                <TableCell tone="subtle">2026-10-31</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </>
    );
  },
});
