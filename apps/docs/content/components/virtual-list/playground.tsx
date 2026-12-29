"use client";

import { Badge } from "@punctul/core/badge";
import { InfiniteList, VirtualList, VirtualListItem } from "@punctul/core/virtual-list";
import { useEffect, useMemo, useRef, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

interface VirtualListPlaygroundProps {
  itemCount: number;
  itemHeight: number;
  overscan: number;
  horizontal: boolean;
  density: "compact" | "default" | "ultra";
  separator: boolean;
  initialScrollOffset: number;
  defaultViewportSize: number;
}

const STATUS_COLOR = {
  Active: "success",
  Pending: "warning",
  Idle: "neutral",
} as const;

type Status = keyof typeof STATUS_COLOR;

function InfiniteListDemo() {
  const [count, setCount] = useState(30);
  const [loading, setLoading] = useState(false);
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `Infinite Record #${i + 1}` })),
    [count],
  );
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const loadMore = () => {
    if (loading) return;
    setLoading(true);
    timer.current = setTimeout(() => {
      setCount((current) => Math.min(120, current + 30));
      setLoading(false);
    }, 80);
  };

  return (
    <div className="w-full">
      <div className="mb-sm text-shin-sm font-semibold uppercase tracking-shin-wider text-foreground-muted">
        InfiniteList — {count} / 120 loaded
      </div>
      <InfiniteList
        data={items}
        itemHeight={40}
        density="compact"
        hasMore={count < 120}
        isLoading={loading}
        onLoadMore={loadMore}
        className="h-60 mt-xl"
      >
        {(item) => <VirtualListItem>{item.name}</VirtualListItem>}
      </InfiniteList>
    </div>
  );
}

function VirtualListDemo(values: VirtualListPlaygroundProps) {
  const items = useMemo(
    () =>
      Array.from({ length: values.itemCount }, (_, i) => {
        const status: Status = i % 3 === 0 ? "Active" : i % 3 === 1 ? "Pending" : "Idle";
        return { id: i + 1, name: `Virtual Record #${i + 1}`, status };
      }),
    [values.itemCount],
  );

  return (
    <VirtualList
      data={items}
      itemHeight={values.horizontal ? values.itemHeight * 4 : values.itemHeight}
      overscan={values.overscan}
      horizontal={values.horizontal}
      density={values.density}
      initialScrollOffset={values.initialScrollOffset}
      defaultViewportSize={values.defaultViewportSize}
      className={values.horizontal ? "w-full h-30" : "w-full h-60"}
    >
      {(item) => (
        <VirtualListItem
          separator={values.separator}
          endSlot={
            <Badge variant="soft" density="ultra" color={STATUS_COLOR[item.status]}>
              {item.status}
            </Badge>
          }
        >
          <span className="truncate">{item.name}</span>
        </VirtualListItem>
      )}
    </VirtualList>
  );
}

const VirtualListPlayground = definePlayground<VirtualListPlaygroundProps>({
  component: "VirtualList",
  imports: [
    'import { Badge } from "@punctul/core/badge";',
    'import { VirtualList, VirtualListItem } from "@punctul/core/virtual-list";',
  ],
  controls: {
    itemCount: {
      min: 100,
      max: 10000,
      step: 500,
      default: 1000,
      description: "Total number of virtual data records",
    },
    itemHeight: {
      min: 32,
      max: 64,
      step: 4,
      default: 40,
      description: "Fixed row height (horizontal mode uses 4× as item width)",
    },
    overscan: {
      min: 1,
      max: 10,
      step: 1,
      default: 3,
      description: "Number of offscreen buffer items rendered",
    },
    horizontal: {
      default: false,
      description: "Virtualize along the horizontal axis",
    },
    density: {
      options: ["compact", "default", "ultra"],
      default: "compact",
      description: "Density scale inherited by VirtualListItem rows",
    },
    separator: {
      default: true,
      description: "Draw a separator below each row",
    },
    initialScrollOffset: {
      min: 0,
      max: 2000,
      step: 100,
      default: 0,
      description: "Initial scroll offset in pixels",
    },
    defaultViewportSize: {
      min: 120,
      max: 600,
      step: 20,
      default: 400,
      description: "Fallback viewport size before layout measurement",
    },
  },
  snippet: (values) => `<VirtualList
  data={data}
  itemHeight={${values.horizontal ? values.itemHeight * 4 : values.itemHeight}}
  overscan={${values.overscan}}${values.horizontal ? "\n  horizontal" : ""}${
    values.density !== "default" ? `\n  density="${values.density}"` : ""
  }${values.initialScrollOffset > 0 ? `\n  initialScrollOffset={${values.initialScrollOffset}}` : ""}${
    values.defaultViewportSize !== 400
      ? `\n  defaultViewportSize={${values.defaultViewportSize}}`
      : ""
  }
  style={{ ${values.horizontal ? "width: 320, height: 120" : "height: 260"} }}
>
  {(item) => (
    <VirtualListItem${values.separator ? "" : " separator={false}"} endSlot={<Badge variant="soft">{item.status}</Badge>}>
      {item.name}
    </VirtualListItem>
  )}
</VirtualList>`,
  render: (values) => <VirtualListDemo {...values} />,
});

export function Playground() {
  return (
    <>
      <VirtualListPlayground />
      <InfiniteListDemo />
    </>
  );
}

// The registry validator reads controls off the exported component.
Playground.controls = VirtualListPlayground.controls;
