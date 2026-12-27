"use client";

import { Badge } from "@punctul/core/badge";
import { Sparkline } from "@punctul/core/sparkline";
import { type ColumnDef, DataTable } from "@punctul/core/table/data";
import { Text } from "@punctul/core/typography";
import { useMemo } from "react";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

interface TransactionRecord extends Record<string, unknown> {
  id: string;
  user: string;
  amount: number;
  status: "Completed" | "Pending" | "Failed";
  sparkline: number[];
  date: string;
}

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
    cell: ({ value }) => <strong>${NUMBER_FORMAT.format(Number(value))}</strong>,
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

export function TableBenchmarkPanel() {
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
    <>
      <Text variant="muted">
        5,000-row virtualized table with row sparklines, multi-column sorting (Shift+Click), instant
        search, and drag-to-resize columns.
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
    </>
  );
}
