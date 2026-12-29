"use client";

import { Button } from "@punctul/core/button";
import { type ColumnDef, DataTable, type TableRange } from "@punctul/core/table/data";
import { useEffect, useRef, useState } from "react";

const TOTAL = 250_000;
// Requests are aligned to blocks, so small scrolls reuse the one in flight.
const BLOCK = 100;

type EventRow = { id: number; service: string; latency: number };

const SERVICES = ["api", "auth", "billing", "search", "worker"];

const COLUMNS: ColumnDef<EventRow>[] = [
  { id: "id", header: "Event", accessorKey: "id", numeric: true, align: "end" },
  { id: "service", header: "Service", accessorKey: "service" },
  { id: "latency", header: "Latency (ms)", accessorKey: "latency", numeric: true, align: "end" },
];

/** Stands in for an API call. Rows are derived from their position, so nothing is stored. */
function fetchEvents(
  from: number,
  to: number,
  signal: AbortSignal,
  fail: boolean,
): Promise<EventRow[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (fail) {
        reject(new Error("The events service did not respond."));
        return;
      }
      resolve(
        Array.from({ length: to - from }, (_, offset) => {
          const id = from + offset + 1;
          return { id, service: SERVICES[id % SERVICES.length]!, latency: 8 + ((id * 97) % 900) };
        }),
      );
    }, 150);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export function EventsGrid() {
  const [range, setRange] = useState<TableRange>({ start: 0, end: 30 });
  const [loaded, setLoaded] = useState<{ offset: number; rows: EventRow[] }>({
    offset: 0,
    rows: [],
  });
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const failNextRef = useRef(false);
  const retry = () => setAttempt((value) => value + 1);
  const from = Math.floor(range.start / BLOCK) * BLOCK;
  const to = Math.min(TOTAL, Math.ceil(range.end / BLOCK) * BLOCK);

  useEffect(() => {
    void attempt;
    const controller = new AbortController();
    const fail = failNextRef.current;
    failNextRef.current = false;
    setError(undefined);
    fetchEvents(from, to, controller.signal, fail).then(
      (rows) => setLoaded({ offset: from, rows }),
      (reason: unknown) => {
        if (!controller.signal.aborted)
          setError(reason instanceof Error ? reason.message : String(reason));
      },
    );
    return () => controller.abort();
  }, [from, to, attempt]);

  return (
    <DataTable<EventRow>
      data={loaded.rows}
      dataOffset={loaded.offset}
      rowCount={TOTAL}
      columns={COLUMNS}
      enableSorting={false}
      virtualized
      virtualHeight={360}
      onVisibleRangeChange={setRange}
      labels={{ scrollableTable: "250,000 events" }}
      error={error}
      onRetry={retry}
      toolbarActions={
        <Button
          variant="outline"
          density="compact"
          onClick={() => {
            failNextRef.current = true;
            retry();
          }}
        >
          Simulate a failure
        </Button>
      }
    />
  );
}
