"use client";

import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { EmptyState } from "@punctul/core/empty-state";
import { Input } from "@punctul/core/input";
import { Sparkline } from "@punctul/core/sparkline";
import { Stat } from "@punctul/core/stat";
import { ToggleGroup, ToggleGroupItem } from "@punctul/core/toggle-group";
import { Text } from "@punctul/core/typography";
import { VirtualList } from "@punctul/core/virtual-list";
import { useDeferredValue, useMemo, useState } from "react";

type LogLevel = "debug" | "info" | "warn" | "error";
type LevelFilter = "all" | LogLevel;

interface LogEntry extends Record<string, unknown> {
  id: number;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

const LOG_COUNT = 5000;
const BASE_TIME = Date.UTC(2026, 9, 1, 12, 0, 0);
const EVENT_INTERVAL_MS = 173;

const SERVICES = [
  "api-gateway",
  "auth-service",
  "billing-worker",
  "cache-layer",
  "event-bus",
  "search-node",
] as const;

const LEVELS: readonly LogLevel[] = ["debug", "info", "warn", "error"];

const LEVEL_COLOR = {
  debug: "neutral",
  info: "info",
  warn: "warning",
  error: "danger",
} as const satisfies Record<LogLevel, string>;

const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE"] as const;
const HTTP_PATHS = [
  "/v1/projects",
  "/v1/sessions",
  "/v1/events",
  "/v1/billing",
  "/healthz",
] as const;
const TABLES = ["projects", "sessions", "events", "invoices"] as const;
const UPSTREAMS = ["payments-api", "mailer", "object-store", "identity"] as const;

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

function formatTimestamp(ms: number): string {
  const date = new Date(ms);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  const seconds = String(date.getUTCSeconds()).padStart(2, "0");
  const millis = String(date.getUTCMilliseconds()).padStart(3, "0");
  return `${hours}:${minutes}:${seconds}.${millis}`;
}

function pick<T>(random: () => number, values: readonly T[]): T {
  return values[Math.floor(random() * values.length)]!;
}

function buildLogs(count: number): LogEntry[] {
  const random = createRandom(20261002);

  return Array.from({ length: count }, (_, index) => {
    const roll = random();
    const level: LogLevel =
      roll < 0.14 ? "debug" : roll < 0.74 ? "info" : roll < 0.91 ? "warn" : "error";
    const service = pick(random, SERVICES);
    const latency = Math.round(4 + random() * 380);
    let message: string;

    if (level === "debug") {
      message = `Cache ${random() < 0.5 ? "hit" : "miss"} for key session:${100000 + Math.floor(random() * 900000)} on shard ${1 + Math.floor(random() * 12)}`;
    } else if (level === "info") {
      const method = pick(random, HTTP_METHODS);
      const path = pick(random, HTTP_PATHS);
      const status = random() < 0.92 ? 200 : 201;
      message = `Handled ${method} ${path} in ${latency}ms (${status})`;
    } else if (level === "warn") {
      const table = pick(random, TABLES);
      message = `Slow query on ${table} took ${latency + 240}ms (limit 250ms)`;
    } else {
      const upstream = pick(random, UPSTREAMS);
      message = `Upstream ${upstream} responded 503 after ${latency + 500}ms; retry scheduled`;
    }

    return {
      id: index + 1,
      timestamp: formatTimestamp(BASE_TIME + index * EVENT_INTERVAL_MS),
      level,
      service,
      message,
    };
  });
}

const LOGS = buildLogs(LOG_COUNT);

const LEVEL_TOTALS: Record<LogLevel, number> = {
  debug: 0,
  info: 0,
  warn: 0,
  error: 0,
};
for (const log of LOGS) {
  LEVEL_TOTALS[log.level] += 1;
}

function bucketCounts(level: LogLevel | "all", buckets = 12): number[] {
  const counts = Array.from({ length: buckets }, () => 0);
  const size = Math.ceil(LOGS.length / buckets);
  for (let index = 0; index < LOGS.length; index += 1) {
    const log = LOGS[index]!;
    if (level === "all" || log.level === level) {
      counts[Math.floor(index / size)] = (counts[Math.floor(index / size)] ?? 0) + 1;
    }
  }
  return counts;
}

const THROUGHPUT_TREND = bucketCounts("all");
const ERROR_TREND = bucketCounts("error");
const WARN_TREND = bucketCounts("warn");
const ERROR_RATE = (LEVEL_TOTALS.error / LOG_COUNT) * 100;

const TOTAL_LABEL = LOG_COUNT.toLocaleString("en-US");

/**
 * Client island for the observability console recipe: a deterministic 5,000
 * event log rendered through VirtualList with level and text filters.
 */
export function LogConsoleRecipe() {
  const [level, setLevel] = useState<LevelFilter>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const needle = deferredQuery.trim().toLowerCase();

  const filteredLogs = useMemo(() => {
    if (level === "all" && needle.length === 0) return LOGS;
    return LOGS.filter((log) => {
      if (level !== "all" && log.level !== level) return false;
      if (needle.length === 0) return true;
      return log.message.toLowerCase().includes(needle) || log.service.includes(needle);
    });
  }, [level, needle]);

  const filteredCount = filteredLogs.length;
  const hasActiveFilter = level !== "all" || deferredQuery.trim().length > 0;

  return (
    <div className="space-y-lg">
      <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
        <Stat density="compact">
          <Stat.Label>Events ingested</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value>{TOTAL_LABEL}</Stat.Value>
            <Stat.Trend trend="up" value="+12.4%" />
          </div>
          <Stat.HelpText>Rolling sample window · 6 services</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={THROUGHPUT_TREND}
              width={140}
              height={36}
              color="primary"
              ariaLabel="Events per time bucket across the sample window"
            />
          </Stat.Chart>
        </Stat>

        <Stat density="compact">
          <Stat.Label>Error rate</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value unit="%">{ERROR_RATE.toFixed(1)}</Stat.Value>
            <Stat.Trend trend="up" value="+0.4%" color="danger" />
          </div>
          <Stat.HelpText>{LEVEL_TOTALS.error.toLocaleString("en-US")} error events</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={ERROR_TREND}
              width={140}
              height={36}
              color="danger"
              ariaLabel="Error events per time bucket"
            />
          </Stat.Chart>
        </Stat>

        <Stat density="compact">
          <Stat.Label>Warnings</Stat.Label>
          <div className="flex items-baseline justify-between gap-sm">
            <Stat.Value>{LEVEL_TOTALS.warn.toLocaleString("en-US")}</Stat.Value>
            <Stat.Trend trend="neutral" value="Review" />
          </div>
          <Stat.HelpText>Slow queries over the 250ms budget</Stat.HelpText>
          <Stat.Chart>
            <Sparkline
              data={WARN_TREND}
              width={140}
              height={36}
              color="warning"
              ariaLabel="Warning events per time bucket"
            />
          </Stat.Chart>
        </Stat>
      </div>

      <div className="space-y-sm">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <ToggleGroup
            type="single"
            variant="soft"
            density="compact"
            aria-label="Filter by level"
            value={level}
            onValueChange={(next) => {
              if (next) setLevel(next as LevelFilter);
            }}
          >
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            {LEVELS.map((entry) => (
              <ToggleGroupItem key={entry} value={entry}>
                {entry.charAt(0).toUpperCase() + entry.slice(1)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <div className="flex flex-wrap items-center gap-xs">
            {LEVELS.map((entry) => (
              <Badge key={entry} variant="soft" density="compact" color={LEVEL_COLOR[entry]} dot>
                {entry} {LEVEL_TOTALS[entry].toLocaleString("en-US")}
              </Badge>
            ))}
          </div>
        </div>

        <Input
          aria-label="Search log messages"
          placeholder="Search messages or services..."
          density="compact"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <div className="flex flex-wrap items-center justify-between gap-sm">
          <Text as="span" role="status" aria-live="polite" variant="muted">
            {`Showing ${filteredCount.toLocaleString("en-US")} of ${TOTAL_LABEL} events`}
          </Text>
          {hasActiveFilter ? (
            <Button
              variant="ghost"
              density="compact"
              onClick={() => {
                setLevel("all");
                setQuery("");
              }}
            >
              Reset filters
            </Button>
          ) : null}
        </div>
      </div>

      <VirtualList<LogEntry>
        key={`${level}:${deferredQuery}`}
        data={filteredLogs}
        itemHeight={44}
        overscan={6}
        density="compact"
        label="Log events"
        className="h-125"
        emptyContent={
          <EmptyState variant="ghost">
            <EmptyState.Title as="h3">No matching events</EmptyState.Title>
            <EmptyState.Description>
              Try a different level filter or clear the search query.
            </EmptyState.Description>
          </EmptyState>
        }
      >
        {(log) => (
          <div
            className="shin-docs-log-row flex h-11 items-center gap-md px-md"
            data-level={log.level}
          >
            <span className="shin-docs-log-muted hidden w-24 shrink-0 sm:inline">
              {log.timestamp}
            </span>
            <Badge
              variant="soft"
              density="ultra"
              color={LEVEL_COLOR[log.level]}
              className="w-14 shrink-0 justify-center"
            >
              {log.level.toUpperCase()}
            </Badge>
            <span className="shin-docs-log-muted hidden w-32 shrink-0 truncate md:inline">
              {log.service}
            </span>
            <span className="min-w-0 flex-1 truncate">{log.message}</span>
          </div>
        )}
      </VirtualList>
    </div>
  );
}
