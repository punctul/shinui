import type { LogLine } from "@punctul/core/log-viewer";
import type { TableQuery, TableQueryOptions } from "@punctul/core/table/query";
import { normalizeSearchText } from "@punctul/shared/text";

export type Deployment = {
  id: number;
  service: string;
  version: string;
  status: "Live" | "Failed" | "Rolled back";
  seconds: number;
};

export const DEPLOYMENT_QUERY_OPTIONS: TableQueryOptions = {
  sortableColumns: ["id", "service", "status", "seconds"],
  pageSizeOptions: [10, 25],
  defaultSort: [{ columnId: "id", direction: "desc" }],
};

const SERVICES = ["api", "auth", "billing", "search", "worker"];
const STATUSES = ["Live", "Live", "Live", "Failed", "Rolled back"] as const;

const DEPLOYMENTS: readonly Deployment[] = Array.from({ length: 120 }, (_, index) => ({
  id: index + 1,
  service: SERVICES[(index * 3) % SERVICES.length]!,
  version: `1.${Math.floor(index / 10)}.${index % 10}`,
  status: STATUSES[(index * 7) % STATUSES.length]!,
  seconds: 40 + ((index * 53) % 260),
}));

export function queryDeployments(query: TableQuery) {
  const needle = normalizeSearchText(query.filter).trim();
  const matches = needle
    ? DEPLOYMENTS.filter((item) =>
        normalizeSearchText(`${item.service} ${item.version} ${item.status}`).includes(needle),
      )
    : DEPLOYMENTS;
  const sorted = matches.toSorted((a, b) => {
    for (const { columnId, direction } of query.sort) {
      const key = columnId as keyof Deployment;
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
  const page = Math.min(query.page, Math.max(1, Math.ceil(sorted.length / query.pageSize)));
  const start = (page - 1) * query.pageSize;
  return { rows: sorted.slice(start, start + query.pageSize), total: sorted.length, page };
}

/** Derived from the deployment, so only the opened row builds its log and config. */
export function deploymentDetails(item: Deployment) {
  const failed = item.status !== "Live";
  const steps = [
    "pull image",
    "run migrations",
    "start replicas",
    "wait for health checks",
    "shift traffic",
  ];
  const log: LogLine[] = steps.map((step, index) => ({
    id: index,
    time: `+${index * 8}s`,
    level: failed && index === 3 ? "error" : "info",
    message:
      failed && index === 3
        ? `${step}: \u001b[31mfailed\u001b[0m after 3 attempts`
        : `${step}: \u001b[32mok\u001b[0m`,
  }));
  const config = [
    `service: ${item.service}`,
    `image: ${item.service}:${item.version}`,
    "replicas: 2",
    "env:",
    "  LOG_LEVEL: info",
    "  TIMEOUT_MS: 3000",
  ].join("\n");
  return {
    log: failed ? log.slice(0, 4) : log,
    before: config,
    after: config
      .replace("replicas: 2", "replicas: 4")
      .replace("TIMEOUT_MS: 3000", "TIMEOUT_MS: 5000"),
  };
}
