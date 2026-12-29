"use client";

import { type ColumnDef, DataTable, useTableQuery } from "@punctul/core/table/data";
import type { TableQuery } from "@punctul/core/table/query";
import { usePathname, useRouter } from "next/navigation";
import { ORDER_QUERY_OPTIONS, type Order } from "./orders";

const COLUMNS: ColumnDef<Order>[] = [
  { id: "id", header: "Order", accessorKey: "id", numeric: true, align: "end" },
  { id: "customer", header: "Customer", accessorKey: "customer" },
  { id: "status", header: "Status", accessorKey: "status" },
  { id: "amount", header: "Amount", accessorKey: "amount", numeric: true, align: "end" },
];

export function OrdersGrid({
  rows,
  total,
  query,
}: {
  rows: readonly Order[];
  total: number;
  query: TableQuery;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { tableProps } = useTableQuery({
    query,
    options: ORDER_QUERY_OPTIONS,
    onNavigate: (search, { replace }) => {
      // `search` holds only the table keys: keep the rest of the URL.
      const params = new URLSearchParams(window.location.search);
      for (const key of ["page", "size", "sort", "q"]) params.delete(key);
      for (const [key, value] of new URLSearchParams(search)) params.set(key, value);
      const href = params.size > 0 ? `${pathname}?${params}` : pathname;
      router[replace ? "replace" : "push"](href, { scroll: false });
    },
  });

  return (
    <DataTable<Order>
      data={rows}
      rowCount={total}
      columns={COLUMNS}
      enableFiltering
      filterPlaceholder="Search customer or status..."
      filterLabel="Search orders"
      {...tableProps}
    />
  );
}
