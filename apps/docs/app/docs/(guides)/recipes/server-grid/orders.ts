// The "server" half of the recipe: table options and the query a database would run.
import type { TableQuery, TableQueryOptions } from "@punctul/core/table/query";
import { normalizeSearchText } from "@punctul/shared/text";

export type Order = {
  id: number;
  customer: string;
  status: "Paid" | "Pending" | "Refunded";
  amount: number;
};

export const ORDER_QUERY_OPTIONS: TableQueryOptions = {
  sortableColumns: ["id", "customer", "status", "amount"],
  pageSizeOptions: [10, 25, 50],
};

const CUSTOMERS = ["Acme", "Bình Minh", "Cyber Corp", "Đà Nẵng Foods", "Hyperion", "Quantum Labs"];
const STATUSES = ["Paid", "Pending", "Refunded"] as const;

const ORDERS: readonly Order[] = Array.from({ length: 1000 }, (_, index) => ({
  id: index + 1,
  customer: CUSTOMERS[(index * 7) % CUSTOMERS.length]!,
  status: STATUSES[(index * 5) % STATUSES.length]!,
  amount: 40 + ((index * 137) % 1960),
}));

export function queryOrders(query: TableQuery) {
  const needle = normalizeSearchText(query.filter).trim();
  const matches = needle
    ? ORDERS.filter((order) =>
        normalizeSearchText(`${order.customer} ${order.status}`).includes(needle),
      )
    : ORDERS;
  const sorted = matches.toSorted((a, b) => {
    for (const { columnId, direction } of query.sort) {
      const key = columnId as keyof Order;
      const left = a[key];
      const right = b[key];
      const order =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right));
      if (order !== 0) return direction === "asc" ? order : -order;
    }
    return 0;
  });
  // Clamp here: only the server knows how many pages the filter leaves.
  const page = Math.min(query.page, Math.max(1, Math.ceil(sorted.length / query.pageSize)));
  const start = (page - 1) * query.pageSize;
  return { rows: sorted.slice(start, start + query.pageSize), total: sorted.length, page };
}
