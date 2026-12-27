import { clamp } from "@punctul/shared/math";
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

export interface VirtualItem {
  /** Index in original data array */
  index: number;
  /** Absolute start position in pixels relative to list container */
  start: number;
  /** Height (or width in horizontal mode) of this item in pixels */
  size: number;
  /** Absolute end position in pixels (start + size) */
  end: number;
  /** Unique key for React list rendering */
  key: number;
}

export type ScrollAlignment = "start" | "center" | "end" | "auto";

export interface ScrollToIndexOptions {
  /** Alignment inside viewport (default: "auto") */
  align?: ScrollAlignment;
  /** Smooth scrolling behavior (default: false) */
  smooth?: boolean;
}

export interface UseVirtualListOptions {
  /** Total number of items in list */
  itemCount: number;
  /** Height (or width) of each item, or function calculating estimated size per index */
  itemHeight: number | ((index: number) => number);
  /** Reference to the scrollable container element */
  containerRef: RefObject<HTMLElement | null>;
  /** Number of items to render outside viewport boundaries (default: 3) */
  overscan?: number;
  /** Enable horizontal virtualization instead of vertical (default: false) */
  horizontal?: boolean;
  /** Initial scroll offset in pixels (default: 0) */
  initialScrollOffset?: number;
  /** Initial or fallback viewport size before layout measurement (default: 400) */
  defaultViewportSize?: number;
  /**
   * Clears cached dynamic measurements when this value changes. Bump it when
   * the size formula or item-to-row mapping changes (e.g. after sort/filter,
   * or when switching the `itemHeight` function).
   */
  resetKey?: unknown;
}

export interface UseVirtualListReturn {
  /** Array of items currently rendered in DOM */
  virtualItems: VirtualItem[];
  /** Total size in pixels of the full list for spacer container */
  totalSize: number;
  /** Current scroll offset in pixels */
  scrollOffset: number;
  /** Viewport dimension in pixels */
  viewportSize: number;
  /** Scroll container to a specific item index */
  scrollToIndex: (index: number, options?: ScrollToIndexOptions) => void;
  /**
   * Measure callback to attach to item DOM nodes for dynamic height support.
   * Returns a React 19 ref cleanup that disconnects the observer on unmount.
   */
  measureElement: (node: HTMLElement | null) => (() => void) | undefined;
}

/**
 * High-performance list virtualization hook.
 * Capable of maintaining 60/120 FPS over 100,000+ items with O(1) fixed-height
 * math, O(log N) binary search, and dynamic item size auto-measurement.
 */
export function useVirtualList({
  itemCount,
  itemHeight,
  containerRef,
  overscan = 3,
  horizontal = false,
  initialScrollOffset = 0,
  defaultViewportSize = 400,
  resetKey,
}: UseVirtualListOptions): UseVirtualListReturn {
  const safeItemCount = Number.isFinite(itemCount) ? Math.max(0, Math.floor(itemCount)) : 0;

  const [scrollOffset, setScrollOffset] = useState<number>(initialScrollOffset);
  const [viewportSize, setViewportSize] = useState<number>(defaultViewportSize);
  const [measurementVersion, setMeasurementVersion] = useState<number>(0);
  const [element, setElement] = useState<HTMLElement | null>(null);

  // Dynamic measurements cache: index -> measured pixel size
  const measurementsRef = useRef<Map<number, number>>(new Map());
  const offsetsRef = useRef<Float64Array | null>(null);
  const dirtyFromRef = useRef<number>(0);
  const mountedNodesRef = useRef<Set<HTMLElement>>(new Set());
  const itemCountRef = useRef(safeItemCount);
  itemCountRef.current = safeItemCount;

  const horizontalRef = useRef(horizontal);
  horizontalRef.current = horizontal;
  const itemHeightRef = useRef(itemHeight);
  itemHeightRef.current = itemHeight;
  const appliedInitialScrollRef = useRef(false);
  const prevHorizontalRef = useRef(horizontal);
  const prevResetKeyRef = useRef(resetKey);
  const prevItemCountRef = useRef(safeItemCount);
  const numericItemHeight = typeof itemHeight === "number" ? itemHeight : null;
  const prevNumericItemHeightRef = useRef(numericItemHeight);

  if (prevHorizontalRef.current !== horizontal || !Object.is(prevResetKeyRef.current, resetKey)) {
    measurementsRef.current.clear();
    dirtyFromRef.current = 0;
  } else if (prevNumericItemHeightRef.current !== numericItemHeight) {
    dirtyFromRef.current = 0;
  }
  prevNumericItemHeightRef.current = numericItemHeight;

  if (safeItemCount < prevItemCountRef.current && measurementsRef.current.size > 0) {
    for (const key of measurementsRef.current.keys()) {
      if (key >= safeItemCount) measurementsRef.current.delete(key);
    }
    dirtyFromRef.current = Math.min(dirtyFromRef.current, safeItemCount);
  }
  prevItemCountRef.current = safeItemCount;

  const markDirtyFrom = useCallback((index: number) => {
    if (index < dirtyFromRef.current) dirtyFromRef.current = index;
  }, []);

  // A single shared ResizeObserver for every item (dispatch by `data-index`)
  // instead of one observer per mounted node.
  const sharedObserverRef = useRef<ResizeObserver | null>(null);
  const commitScheduledRef = useRef(false);
  const commitRafRef = useRef<number | null>(null);

  // Coalesce many per-item measurements within a frame into one prefix-sum
  // rebuild, so scrolling a dynamically-sized list is not O(n) per item.
  const scheduleMeasurementCommit = useCallback(() => {
    if (commitScheduledRef.current) return;
    commitScheduledRef.current = true;
    const flush = () => {
      commitScheduledRef.current = false;
      setMeasurementVersion((v) => v + 1);
    };
    if (typeof requestAnimationFrame === "function") {
      commitRafRef.current = requestAnimationFrame(() => {
        commitRafRef.current = null;
        flush();
      });
    } else {
      flush();
    }
  }, []);

  useEffect(() => {
    return () => {
      commitScheduledRef.current = false;
      if (commitRafRef.current !== null) {
        cancelAnimationFrame(commitRafRef.current);
        commitRafRef.current = null;
      }
    };
  }, []);

  // Bind the container node into state so the observer/scroll effects re-run
  // when the container mounts later (e.g. a `virtualized` toggle after first paint).
  useEffect(() => {
    if (containerRef.current !== element) {
      setElement(containerRef.current);
    }
  });

  // Helper to get estimated or measured size of item (reads itemHeightRef so
  // inline size callbacks do not invalidate prefix sums every scroll frame).
  const getItemSize = useCallback((index: number): number => {
    const cached = measurementsRef.current.get(index);
    if (cached !== undefined) return cached;
    const current = itemHeightRef.current;
    const raw = typeof current === "function" ? current(index) : current;
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  }, []);

  // O(1) fixed-height fast path avoids allocating an 800 KB Float64Array on 100k-row lists
  // unless dynamic item sizes or measured overrides are present.
  const fixedSize =
    typeof itemHeight === "number" &&
    Number.isFinite(itemHeight) &&
    itemHeight > 0 &&
    measurementsRef.current.size === 0
      ? itemHeight
      : null;

  const { offsets, totalSize } = useMemo(() => {
    void measurementVersion;
    void resetKey;
    void numericItemHeight;
    if (fixedSize !== null) {
      offsetsRef.current = null;
      dirtyFromRef.current = 0;
      return { offsets: null, totalSize: safeItemCount * fixedSize };
    }
    const requiredLength = safeItemCount + 1;
    let listOffsets = offsetsRef.current;
    let startIndex = dirtyFromRef.current;
    if (!listOffsets || listOffsets.length !== requiredLength) {
      listOffsets = new Float64Array(requiredLength);
      offsetsRef.current = listOffsets;
      startIndex = 0;
    } else if (startIndex < 0) {
      startIndex = 0;
    } else if (startIndex > safeItemCount) {
      startIndex = safeItemCount;
    }

    let currentOffset = startIndex === 0 ? 0 : (listOffsets[startIndex] ?? 0);
    for (let i = startIndex; i < safeItemCount; i++) {
      listOffsets[i] = currentOffset;
      currentOffset += getItemSize(i);
    }
    listOffsets[safeItemCount] = currentOffset;
    dirtyFromRef.current = safeItemCount;

    return { offsets: listOffsets, totalSize: currentOffset };
  }, [fixedSize, safeItemCount, getItemSize, measurementVersion, resetKey, numericItemHeight]);

  const getOffset = useCallback(
    (index: number): number => {
      if (fixedSize !== null) return index * fixedSize;
      return offsets?.[index] ?? 0;
    },
    [fixedSize, offsets],
  );

  // Find start item index covering targetOffset (O(1) for fixed height, O(log N) otherwise)
  const findStartIndex = useCallback(
    (targetOffset: number): number => {
      if (safeItemCount <= 1) return 0;
      if (fixedSize !== null) {
        return clamp(Math.floor(targetOffset / fixedSize), 0, safeItemCount - 1);
      }
      if (targetOffset <= 0) return 0;

      let low = 0;
      let high = safeItemCount - 1;

      while (low <= high) {
        const mid = (low + high) >> 1;
        const start = offsets?.[mid] ?? 0;
        const end = offsets?.[mid + 1] ?? 0;

        if (targetOffset >= start && targetOffset < end) {
          return mid;
        } else if (targetOffset < start) {
          high = mid - 1;
        } else {
          low = mid + 1;
        }
      }

      return clamp(low, 0, safeItemCount - 1);
    },
    [safeItemCount, fixedSize, offsets],
  );

  // Measure container viewport on mount/resize and apply initialScrollOffset once.
  useIsomorphicLayoutEffect(() => {
    const axisChanged = prevHorizontalRef.current !== horizontal;
    const resetChanged = !Object.is(prevResetKeyRef.current, resetKey);
    if (axisChanged || resetChanged) {
      prevHorizontalRef.current = horizontal;
      prevResetKeyRef.current = resetKey;
      measurementsRef.current.clear();
      dirtyFromRef.current = 0;
    }

    if (!element) return;

    if (axisChanged || resetChanged) {
      const isHoriz = horizontal;
      for (const node of mountedNodesRef.current) {
        const indexAttr = node.getAttribute("data-index");
        if (indexAttr === null) continue;
        const index = parseInt(indexAttr, 10);
        if (Number.isNaN(index) || index < 0 || index >= itemCountRef.current) continue;
        const rect = node.getBoundingClientRect();
        const measured = isHoriz ? rect.width : rect.height;
        const currentItemHeight = itemHeightRef.current;
        const estimate =
          typeof currentItemHeight === "function" ? currentItemHeight(index) : currentItemHeight;
        // Skip sizes equal to the estimate so a fixed-height list keeps its O(1)
        // fast path after a resetKey/axis change (matches measureElement).
        if (measured > 0 && measured !== estimate) {
          measurementsRef.current.set(index, measured);
        }
      }
      setMeasurementVersion((v) => v + 1);
    }

    if (!appliedInitialScrollRef.current && initialScrollOffset > 0) {
      appliedInitialScrollRef.current = true;
      if (horizontal) {
        element.scrollLeft = initialScrollOffset;
      } else {
        element.scrollTop = initialScrollOffset;
      }
    } else if (axisChanged) {
      setScrollOffset(horizontal ? element.scrollLeft : element.scrollTop);
    }

    const updateViewport = () => {
      const size = horizontal ? element.clientWidth : element.clientHeight;
      if (size > 0) {
        setViewportSize(size);
      }
    };

    updateViewport();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        updateViewport();
      });
      resizeObserver.observe(element);
    }

    return () => {
      resizeObserver?.disconnect();
    };
  }, [element, horizontal, initialScrollOffset, resetKey]);

  // Handle scroll events with requestAnimationFrame throttling
  useEffect(() => {
    if (!element) return;

    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        const current = horizontal ? element.scrollLeft : element.scrollTop;
        setScrollOffset(current);
      });
    };

    element.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      element.removeEventListener("scroll", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [element, horizontal]);

  // Lazily create the single shared ResizeObserver used by every item.
  const getSharedObserver = useCallback((): ResizeObserver | null => {
    if (typeof ResizeObserver === "undefined") return null;
    if (sharedObserverRef.current) return sharedObserverRef.current;

    sharedObserverRef.current = new ResizeObserver((entries) => {
      const isHoriz = horizontalRef.current;
      let changed = false;
      for (const entry of entries) {
        const node = entry.target as HTMLElement;
        const indexAttr = node.getAttribute("data-index");
        if (indexAttr === null) continue;
        const index = parseInt(indexAttr, 10);
        if (Number.isNaN(index) || index < 0 || index >= itemCountRef.current) continue;

        const boxSize = entry.borderBoxSize?.[0];
        const measuredSize = boxSize
          ? isHoriz
            ? boxSize.inlineSize
            : boxSize.blockSize
          : isHoriz
            ? node.offsetWidth
            : node.offsetHeight;

        if (measuredSize > 0) {
          const previous = measurementsRef.current.get(index);
          const currentItemHeight = itemHeightRef.current;
          const estimate =
            typeof currentItemHeight === "function" ? currentItemHeight(index) : currentItemHeight;
          if (previous === undefined && measuredSize === estimate) {
            // Matches the estimate: skip so fixed-height lists keep the fast path.
          } else if (previous !== measuredSize) {
            measurementsRef.current.set(index, measuredSize);
            markDirtyFrom(index);
            changed = true;
          }
        }
      }
      if (changed) {
        scheduleMeasurementCommit();
      }
    });
    return sharedObserverRef.current;
  }, [markDirtyFrom, scheduleMeasurementCommit]);

  // Dynamic element measurement callback with the shared ResizeObserver.
  const measureElement = useCallback(
    (node: HTMLElement | null): (() => void) | undefined => {
      if (!node) return undefined;
      const indexAttr = node.getAttribute("data-index");
      if (indexAttr === null) return undefined;

      const index = parseInt(indexAttr, 10);
      if (Number.isNaN(index) || index < 0 || index >= itemCountRef.current) return undefined;

      mountedNodesRef.current.add(node);

      const currentItemHeight = itemHeightRef.current;
      const isHoriz = horizontalRef.current;
      const estimate =
        typeof currentItemHeight === "function" ? currentItemHeight(index) : currentItemHeight;

      // 1. Initial measurement (immediate, keeps dynamic layouts jump-free).
      const rect = node.getBoundingClientRect();
      const initialSize = isHoriz ? rect.width : rect.height;
      if (initialSize > 0) {
        const previous = measurementsRef.current.get(index);
        // Skip sizes identical to the estimate: fixed-height lists then never
        // invalidate the prefix sums while scrolling.
        if (previous === undefined && initialSize === estimate) {
          // Matches the estimate; nothing to correct.
        } else if (previous !== initialSize) {
          measurementsRef.current.set(index, initialSize);
          markDirtyFrom(index);
          // Synchronous so a freshly measured item never causes a visible jump.
          setMeasurementVersion((v) => v + 1);
        }
      }

      // 2. Continuous observation for later size changes (including rows that
      // start at the estimate and later expand).
      const observer = getSharedObserver();
      if (!observer) {
        return () => {
          mountedNodesRef.current.delete(node);
        };
      }

      observer.observe(node, { box: "border-box" });

      // React 19 ref cleanup: unobserve when the item unmounts so scrolling a
      // 100k-row dataset cannot accumulate observations for detached nodes.
      return () => {
        mountedNodesRef.current.delete(node);
        observer.unobserve(node);
      };
    },
    [getSharedObserver, markDirtyFrom],
  );

  // Disconnect the shared observer on unmount.
  useEffect(() => {
    return () => {
      sharedObserverRef.current?.disconnect();
      sharedObserverRef.current = null;
    };
  }, []);

  // Compute visible items slice
  const virtualItems = useMemo(() => {
    void measurementVersion;
    void resetKey;
    if (safeItemCount === 0 || viewportSize === 0 || totalSize <= 0) return [];

    const rawStartIndex = findStartIndex(scrollOffset);
    const startIndex = Math.max(0, rawStartIndex - overscan);

    const endOffset = scrollOffset + viewportSize;
    let rawEndIndex = findStartIndex(endOffset);
    if (rawEndIndex < safeItemCount - 1) {
      rawEndIndex += 1;
    }
    const endIndex = Math.min(safeItemCount - 1, rawEndIndex + overscan);

    const items: VirtualItem[] = [];
    for (let i = startIndex; i <= endIndex; i++) {
      const start = getOffset(i);
      const size = getOffset(i + 1) - start;
      items.push({
        index: i,
        start,
        size,
        end: start + size,
        key: i,
      });
    }

    return items;
  }, [
    safeItemCount,
    viewportSize,
    scrollOffset,
    findStartIndex,
    overscan,
    getOffset,
    totalSize,
    measurementVersion,
    resetKey,
  ]);

  // Programmatic scrollToIndex
  const scrollToIndex = useCallback(
    (index: number, options: ScrollToIndexOptions = {}) => {
      const target = element ?? containerRef.current;
      if (!target || safeItemCount === 0 || !Number.isFinite(index)) return;

      const safeIndex = clamp(Math.floor(index), 0, safeItemCount - 1);
      const itemStart = getOffset(safeIndex);
      const itemSize = getOffset(safeIndex + 1) - itemStart;
      const { align = "auto", smooth = false } = options;

      let targetOffset = itemStart;

      if (align === "center") {
        targetOffset = itemStart - viewportSize / 2 + itemSize / 2;
      } else if (align === "end") {
        targetOffset = itemStart - viewportSize + itemSize;
      } else if (align === "auto") {
        if (itemStart < scrollOffset) {
          targetOffset = itemStart;
        } else if (itemStart + itemSize > scrollOffset + viewportSize) {
          targetOffset = itemStart - viewportSize + itemSize;
        } else {
          return; // Already in full view
        }
      }

      targetOffset = clamp(targetOffset, 0, Math.max(0, totalSize - viewportSize));

      const behavior = smooth ? "smooth" : "auto";
      if (horizontal) {
        target.scrollTo({ left: targetOffset, behavior });
      } else {
        target.scrollTo({ top: targetOffset, behavior });
      }
    },
    [
      element,
      containerRef,
      safeItemCount,
      getOffset,
      viewportSize,
      scrollOffset,
      totalSize,
      horizontal,
    ],
  );

  return {
    virtualItems,
    totalSize,
    scrollOffset,
    viewportSize,
    scrollToIndex,
    measureElement,
  };
}
