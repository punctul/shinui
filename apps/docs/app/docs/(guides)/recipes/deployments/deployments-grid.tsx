"use client";

import { Badge } from "@punctul/core/badge";
import { DiffViewer } from "@punctul/core/diff-viewer";
import { LogViewer } from "@punctul/core/log-viewer";
import { type ColumnDef, DataTable, useTableQuery } from "@punctul/core/table/data";
import type { TableQuery } from "@punctul/core/table/query";
import { usePathname, useRouter } from "next/navigation";
import { DEPLOYMENT_QUERY_OPTIONS, type Deployment, deploymentDetails } from "./data";

const COLORS = { Live: "success", Failed: "danger", "Rolled back": "warning" } as const;

const COLUMNS: ColumnDef<Deployment>[] = [
  { id: "id", header: "Deploy", accessorKey: "id", numeric: true, align: "end" },
  { id: "service", header: "Service", accessorKey: "service" },
  { id: "version", header: "Version", accessorKey: "version" },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    cell: ({ row }) => (
      <Badge variant="soft" density="compact" color={COLORS[row.status]}>
        {row.status}
      </Badge>
    ),
  },
  { id: "seconds", header: "Seconds", accessorKey: "seconds", numeric: true, align: "end" },
];

function Details({ item }: { item: Deployment }) {
  const { log, before, after } = deploymentDetails(item);
  return (
    <div className="flex flex-col gap-md">
      <LogViewer lines={log} height={160} followTail={false} />
      <DiffViewer title="deploy.yaml" before={before} after={after} context={1} />
    </div>
  );
}

export function DeploymentsGrid({
  rows,
  total,
  query,
}: {
  rows: readonly Deployment[];
  total: number;
  query: TableQuery;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { tableProps } = useTableQuery({
    query,
    options: DEPLOYMENT_QUERY_OPTIONS,
    onNavigate: (search, { replace }) => {
      const href = search ? `${pathname}?${search}` : pathname;
      router[replace ? "replace" : "push"](href, { scroll: false });
    },
  });

  return (
    <DataTable<Deployment>
      data={rows}
      rowCount={total}
      columns={COLUMNS}
      enableFiltering
      filterPlaceholder="Search service, version, or status..."
      filterLabel="Search deployments"
      renderExpandedRow={(item) => <Details item={item} />}
      {...tableProps}
    />
  );
}
