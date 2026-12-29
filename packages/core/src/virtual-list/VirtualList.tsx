"use client";

import {
  type ScrollToIndexOptions,
  useVirtualList,
  type VirtualItem,
} from "@punctul/primitives/performance";
import { cn } from "@punctul/shared/style";
import type { ShinDensity } from "@punctul/tokens";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

export type { ScrollToIndexOptions, VirtualItem };

export interface VirtualListHandle {
  /** Scroll container to a specific item index */
  scrollToIndex: (index: number, options?: ScrollToIndexOptions) => void;
  /** Current scroll offset in pixels */
  getScrollOffset: () => number;
  /** Total calculated size in pixels */
  getTotalSize: () => number;
  /** Current viewport dimension in pixels */
  getViewportSize: () => number;
  /** Number of rows currently mounted, including overscan (not the dataset size). */
  getRenderedCount: () => number;
  /** Native scrollable container element */
  getContainer: () => HTMLDivElement | null;
}

export interface VirtualListProps<T> extends Omit<ComponentProps<"div">, "children" | "ref"> {
  /** Data array to be virtualized */
  data: readonly T[];
  /** Fixed item size or dynamic calculation function per item */
  itemHeight: number | ((index: number, item: T) => number);
  /** Buffer items rendered beyond visible viewport (default: 3) */
  overscan?: number | undefined;
  /** Switch to horizontal virtualization (default: false) */
  horizontal?: boolean | undefined;
  /** Density scale for `VirtualListItem` rows (default: "compact") */
  density?: ShinDensity | undefined;
  /** Initial scroll offset in pixels (default: 0) */
  initialScrollOffset?: number | undefined;
  /** Initial or fallback viewport size before layout measurement (default: 400) */
  defaultViewportSize?: number | undefined;
  /**
   * Clears cached dynamic item measurements when this value changes. Bump it
   * when the size formula or item-to-row mapping changes (e.g. after sorting,
   * filtering, or switching to a new `itemHeight` function).
   */
  resetKey?: unknown;
  /**
   * Stable id of an item (default: its index). Pass it when items are sorted, filtered or
   * inserted, so row state and measured heights stay with their item.
   */
  getKey?: ((item: T, index: number) => string | number) | undefined;
  /** Render prop called for each visible virtual item */
  children: (item: T, index: number, virtualItem: VirtualItem) => ReactNode;
  /** Optional fallback content when data array is empty */
  emptyContent?: ReactNode;
  /** Accessible name for the scroll region (default: "Scrollable list") */
  label?: string;
  /** Optional external container ref */
  containerRef?: RefObject<HTMLDivElement | null> | undefined;
  /** Imperative handle ref for programmatic scrolling and sizing */
  ref?: Ref<VirtualListHandle> | undefined;
}

export function VirtualList<T>({
  data,
  itemHeight,
  overscan = 3,
  horizontal = false,
  density = "compact",
  initialScrollOffset = 0,
  defaultViewportSize = 400,
  resetKey,
  getKey,
  children,
  emptyContent,
  label = "Scrollable list",
  containerRef: externalContainerRef,
  className,
  style,
  ref,
  ...restProps
}: VirtualListProps<T>) {
  const localContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = externalContainerRef ?? localContainerRef;

  // Memoized size adapter: keeps `itemHeight` referentially stable across
  // renders so every item's ref callback is not re-run on each render.
  const resolvedItemHeight = useMemo(
    () =>
      typeof itemHeight === "function"
        ? (index: number) => itemHeight(index, data[index]!)
        : itemHeight,
    [itemHeight, data],
  );

  // New identity only when the data changes, even if `getKey` is written inline.
  const getKeyRef = useRef(getKey);
  getKeyRef.current = getKey;
  const hasKey = getKey !== undefined;
  const getItemKey = useMemo(
    () => (hasKey ? (index: number) => getKeyRef.current!(data[index]!, index) : undefined),
    [hasKey, data],
  );

  const { virtualItems, totalSize, scrollOffset, viewportSize, scrollToIndex, measureElement } =
    useVirtualList({
      itemCount: data.length,
      itemHeight: resolvedItemHeight,
      containerRef,
      overscan,
      horizontal,
      initialScrollOffset,
      defaultViewportSize,
      resetKey,
      getItemKey,
    });

  useImperativeHandle(
    ref,
    () => ({
      scrollToIndex,
      getScrollOffset: () => scrollOffset,
      getTotalSize: () => totalSize,
      getViewportSize: () => viewportSize,
      getRenderedCount: () => virtualItems.length,
      getContainer: () => containerRef.current,
    }),
    [scrollToIndex, scrollOffset, totalSize, viewportSize, virtualItems.length, containerRef],
  );

  const trackStyle: CSSProperties = horizontal
    ? { width: `${totalSize}px`, height: "100%" }
    : { height: `${totalSize}px`, width: "100%" };

  return (
    // biome-ignore lint/a11y/useSemanticElements: virtualization requires div wrappers; list semantics are restored explicitly
    <div
      ref={containerRef}
      data-orientation={horizontal ? "horizontal" : "vertical"}
      data-density={density}
      role="list"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-accessible (WCAG 2.1.1)
      tabIndex={0}
      className={cn("shin-virtual-list", className)}
      style={style}
      {...restProps}
    >
      {data.length === 0 && emptyContent ? (
        <div className="shin-virtual-empty">{emptyContent}</div>
      ) : (
        <div className="shin-virtual-track" role="presentation" style={trackStyle}>
          {virtualItems.map((virtualItem) => {
            const item = data[virtualItem.index];
            if (item === undefined) return null;

            const fixedSize = typeof itemHeight === "number";
            const itemStyle: CSSProperties = {
              position: "absolute",
              top: 0,
              left: 0,
              transform: horizontal
                ? `translate3d(${virtualItem.start}px, 0, 0)`
                : `translate3d(0, ${virtualItem.start}px, 0)`,
              width: horizontal ? (fixedSize ? `${virtualItem.size}px` : undefined) : "100%",
              height: horizontal ? "100%" : fixedSize ? `${virtualItem.size}px` : undefined,
              contentVisibility: "auto",
              containIntrinsicSize: horizontal
                ? `${virtualItem.size}px auto`
                : `auto ${virtualItem.size}px`,
            };

            return (
              // biome-ignore lint/a11y/useSemanticElements: virtual rows are absolutely positioned article wrappers
              <article
                key={virtualItem.key}
                role="listitem"
                data-index={virtualItem.index}
                data-last={virtualItem.index === data.length - 1 ? "true" : undefined}
                ref={typeof itemHeight === "function" ? measureElement : undefined}
                aria-posinset={virtualItem.index + 1}
                aria-setsize={data.length}
                className="shin-virtual-item"
                style={itemStyle}
              >
                {children(item, virtualItem.index, virtualItem)}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
