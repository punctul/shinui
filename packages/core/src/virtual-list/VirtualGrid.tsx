"use client";

import {
  type ScrollToIndexOptions,
  useMeasure,
  useVirtualList,
} from "@punctul/primitives/performance";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";

export interface VirtualGridHandle {
  /** Scrolls the grid so the item at `index` is visible. */
  scrollToItem: (index: number, options?: ScrollToIndexOptions) => void;
  /** Native scrollable container element. */
  getContainer: () => HTMLDivElement | null;
}

export interface VirtualGridItemContext {
  row: number;
  column: number;
}

export interface VirtualGridProps<T> extends Omit<ComponentProps<"div">, "children" | "ref"> {
  /** Data array to be virtualized. */
  data: readonly T[];
  /** Fixed number of columns (overrides responsive calculation). */
  columns?: number | undefined;
  /** Minimum column width used for responsive column calculation (default: 220). */
  minItemWidth?: number | undefined;
  /** Hard cap on computed columns (default: 6). */
  maxColumns?: number | undefined;
  /** Height of a single grid row in pixels (default: 180). */
  rowHeight?: number | undefined;
  /** Gap between grid cells in pixels (default: 16). */
  gap?: number | undefined;
  /** Rows rendered beyond the visible viewport (default: 2). */
  overscan?: number | undefined;
  /** Render prop called for each visible grid cell. */
  children: (item: T, index: number, context: VirtualGridItemContext) => ReactNode;
  /** Optional fallback content when the data array is empty. */
  emptyContent?: ReactNode;
  /** Accessible name for the scroll region (default: "Scrollable grid") */
  label?: string;
  /** Imperative handle ref for programmatic scrolling. */
  ref?: Ref<VirtualGridHandle> | undefined;
}

/**
 * ShinUI VirtualGrid.
 * Responsive, row-virtualized grid for large datasets (galleries, card grids,
 * dashboards). Only the visible rows are rendered; columns adapt to the
 * measured container width unless `columns` is fixed.
 */
export function VirtualGrid<T>({
  data,
  columns: fixedColumns,
  minItemWidth = 220,
  maxColumns = 6,
  rowHeight = 180,
  gap = 16,
  overscan = 2,
  children,
  emptyContent,
  label = "Scrollable grid",
  className,
  style,
  ref,
  ...restProps
}: VirtualGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [measureElement, bounds] = useMeasure<HTMLDivElement>();

  const columns = useMemo(() => {
    if (fixedColumns !== undefined) return Math.max(1, fixedColumns);
    if (bounds.width <= 0) return 1;
    const computed = Math.floor((bounds.width + gap) / (minItemWidth + gap));
    return clamp(computed, 1, maxColumns);
  }, [fixedColumns, bounds.width, gap, minItemWidth, maxColumns]);

  const rowCount = Math.ceil(data.length / columns);

  // Stable size adapter (see VirtualList): prevents per-render prefix-sum
  // rebuilds and item ref churn in the virtualizer.
  const resolvedItemHeight = useMemo(
    () => (index: number) => (index === rowCount - 1 ? rowHeight : rowHeight + gap),
    [rowCount, rowHeight, gap],
  );

  const { virtualItems, totalSize, scrollToIndex } = useVirtualList({
    itemCount: rowCount,
    // The last row carries no trailing gap, so the track never has dead scroll space.
    itemHeight: resolvedItemHeight,
    containerRef,
    overscan,
  });

  useImperativeHandle(
    ref,
    () => ({
      scrollToItem: (index: number, options?: ScrollToIndexOptions) => {
        const row = Math.floor(index / columns);
        scrollToIndex(row, options);
      },
      getContainer: () => containerRef.current,
    }),
    [columns, scrollToIndex],
  );

  const setContainer = useCallback(
    (element: HTMLDivElement | null) => {
      containerRef.current = element;
      measureElement(element);
    },
    [measureElement],
  );

  return (
    // biome-ignore lint/a11y/useSemanticElements: virtualization requires div wrappers; list semantics are restored explicitly
    <div
      ref={setContainer}
      data-orientation="vertical"
      role="list"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-accessible (WCAG 2.1.1)
      tabIndex={0}
      className={cn("shin-virtual-grid", className)}
      style={style}
      {...restProps}
    >
      {data.length === 0 && emptyContent ? (
        <div className="shin-virtual-empty">{emptyContent}</div>
      ) : (
        <div className="shin-virtual-grid-track" role="presentation" style={{ height: totalSize }}>
          {virtualItems.map((virtualRow) => {
            const startIndex = virtualRow.index * columns;
            const rowItems = data.slice(startIndex, startIndex + columns);

            const rowStyle: CSSProperties = {
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: `${rowHeight}px`,
              transform: `translate3d(0, ${virtualRow.start}px, 0)`,
              display: "grid",
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: `${gap}px`,
            };

            return (
              <div
                key={virtualRow.key}
                className="shin-virtual-grid-row"
                role="presentation"
                style={rowStyle}
              >
                {rowItems.map((item, columnIndex) => {
                  const itemIndex = startIndex + columnIndex;
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: virtual grid items are positioned articles
                    <article
                      key={itemIndex}
                      role="listitem"
                      aria-posinset={itemIndex + 1}
                      aria-setsize={data.length}
                      className="shin-virtual-grid-item"
                    >
                      {children(item, itemIndex, {
                        row: virtualRow.index,
                        column: columnIndex,
                      })}
                    </article>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
