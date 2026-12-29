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
  key: string | number;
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
  /**
   * Identifies the item at `index` (default: the index). Measurements and row keys follow it
   * when items move. Pass a new function identity when the items change.
   */
  getItemKey?: ((index: number) => string | number) | undefined;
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
 * math, O(log N) Fenwick tree prefix sums & binary lifting for dynamic sizes,
 * and ResizeObserver auto-measurement.
 */
function bitAdd(bit: Float64Array, index: number, delta: number): void {
  for (let k = index + 1; k < bit.length; k += k & -k) {
    bit[k] = (bit[k] ?? 0) + delta;
  }
}

function bitPrefixSum(bit: Float64Array, count: number): number {
  let sum = 0;
  for (let k = Math.min(count, bit.length - 1); k > 0; k -= k & -k) {
    sum += bit[k] ?? 0;
  }
  return sum;
}

export function useVirtualList({
  itemCount,
  itemHeight,
  containerRef,
  overscan = 3,
  horizontal = false,
  initialScrollOffset = 0,
  defaultViewportSize = 400,
  resetKey,
  getItemKey,
}: UseVirtualListOptions): UseVirtualListReturn {
  const safeItemCount = Number.isFinite(itemCount) ? Math.max(0, Math.floor(itemCount)) : 0;

  const [scrollOffset, setScrollOffset] = useState<number>(initialScrollOffset);
  const [viewportSize, setViewportSize] = useState<number>(defaultViewportSize);
  const [measurementVersion, setMeasurementVersion] = useState<number>(0);
  const [element, setElement] = useState<HTMLElement | null>(null);

  // Dynamic measurements cache: item key -> measured pixel size
  const measurementsRef = useRef<Map<string | number, number>>(new Map());
  const getItemKeyRef = useRef(getItemKey);
  getItemKeyRef.current = getItemKey;
  const prevGetItemKeyRef = useRef(getItemKey);
  const keyOf = useCallback((index: number) => getItemKeyRef.current?.(index) ?? index, []);
  const sizesRef = useRef<Float64Array | null>(null);
  const bitRef = useRef<Float64Array | null>(null);
  const treeTotalRef = useRef<number>(0);
  const treeDirtyRef = useRef<boolean>(true);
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
    treeDirtyRef.current = true;
  } else if (prevNumericItemHeightRef.current !== numericItemHeight) {
    treeDirtyRef.current = true;
  }
  prevNumericItemHeightRef.current = numericItemHeight;
  // Items may have moved, so every offset has to be summed again.
  if (prevGetItemKeyRef.current !== getItemKey) {
    prevGetItemKeyRef.current = getItemKey;
    treeDirtyRef.current = true;
  }

  // Keyed caches forget removed items once they outnumber the live ones.
  if (getItemKey && measurementsRef.current.size > safeItemCount * 2 + 100) {
    const live = new Set(Array.from({ length: safeItemCount }, (_, index) => getItemKey(index)));
    for (const key of measurementsRef.current.keys()) {
      if (!live.has(key)) measurementsRef.current.delete(key);
    }
  }

  if (safeItemCount !== prevItemCountRef.current) {
    if (
      safeItemCount < prevItemCountRef.current &&
      measurementsRef.current.size > 0 &&
      !getItemKey
    ) {
      for (const key of measurementsRef.current.keys()) {
        if ((key as number) >= safeItemCount) measurementsRef.current.delete(key);
      }
    }
    treeDirtyRef.current = true;
  }
  prevItemCountRef.current = safeItemCount;

  const updateMeasuredSize = useCallback((index: number, nextSize: number) => {
    const sizes = sizesRef.current;
    const bit = bitRef.current;
    if (!sizes || !bit || index < 0 || index >= sizes.length) {
      treeDirtyRef.current = true;
      return;
    }
    const previousSize = sizes[index] ?? 0;
    const delta = nextSize - previousSize;
    if (delta === 0) return;
    sizes[index] = nextSize;
    bitAdd(bit, index, delta);
    treeTotalRef.current += delta;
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

  // Bind the container node before paint so the viewport effect runs on mount
  // without a first-frame flash at defaultViewportSize, and re-runs if mounted late.
  useIsomorphicLayoutEffect(() => {
    if (containerRef.current !== element) {
      setElement(containerRef.current);
    }
  });

  // Helper to get estimated or measured size of item (reads itemHeightRef so
  // inline size callbacks do not invalidate prefix sums every scroll frame).
  const getItemSize = useCallback(
    (index: number): number => {
      const cached = measurementsRef.current.get(keyOf(index));
      if (cached !== undefined) return cached;
      const current = itemHeightRef.current;
      const raw = typeof current === "function" ? current(index) : current;
      return Number.isFinite(raw) && raw > 0 ? raw : 0;
    },
    [keyOf],
  );

  // O(1) fixed-height fast path avoids allocating an 800 KB Float64Array on 100k-row lists
  // unless dynamic item sizes or measured overrides are present.
  const fixedSize =
    typeof itemHeight === "number" &&
    Number.isFinite(itemHeight) &&
    itemHeight > 0 &&
    measurementsRef.current.size === 0
      ? itemHeight
      : null;

  const totalSize = useMemo(() => {
    void measurementVersion;
    void resetKey;
    void numericItemHeight;
    void getItemKey;
    if (fixedSize !== null) {
      sizesRef.current = null;
      bitRef.current = null;
      treeTotalRef.current = safeItemCount * fixedSize;
      treeDirtyRef.current = true;
      return treeTotalRef.current;
    }

    const needsBuild =
      treeDirtyRef.current ||
      !sizesRef.current ||
      !bitRef.current ||
      sizesRef.current.length !== safeItemCount;

    if (needsBuild) {
      const sizes = new Float64Array(safeItemCount);
      const bit = new Float64Array(safeItemCount + 1);
      let total = 0;
      for (let i = 0; i < safeItemCount; i++) {
        const size = getItemSize(i);
        sizes[i] = size;
        const k = i + 1;
        bit[k] = (bit[k] ?? 0) + size;
        const parent = k + (k & -k);
        if (parent <= safeItemCount) {
          bit[parent] = (bit[parent] ?? 0) + (bit[k] ?? 0);
        }
        total += size;
      }
      sizesRef.current = sizes;
      bitRef.current = bit;
      treeTotalRef.current = total;
      treeDirtyRef.current = false;
    }

    return treeTotalRef.current;
  }, [
    fixedSize,
    safeItemCount,
    getItemSize,
    measurementVersion,
    resetKey,
    numericItemHeight,
    getItemKey,
  ]);

  const getOffset = useCallback(
    (index: number): number => {
      if (index <= 0) return 0;
      if (fixedSize !== null) return index * fixedSize;
      const bit = bitRef.current;
      if (!bit) return 0;
      return bitPrefixSum(bit, index);
    },
    [fixedSize],
  );

  // Find start item index covering targetOffset (O(1) for fixed height, O(log N) binary lifting otherwise)
  const findStartIndex = useCallback(
    (targetOffset: number): number => {
      if (safeItemCount <= 1 || targetOffset <= 0) return 0;
      if (fixedSize !== null) {
        return clamp(Math.floor(targetOffset / fixedSize), 0, safeItemCount - 1);
      }
      const bit = bitRef.current;
      if (!bit) return 0;

      let idx = 0;
      let sum = 0;
      let step = 1;
      while (step <= safeItemCount) step <<= 1;
      for (step >>= 1; step > 0; step >>= 1) {
        const next = idx + step;
        if (next <= safeItemCount && sum + (bit[next] ?? 0) <= targetOffset) {
          sum += bit[next] ?? 0;
          idx = next;
        }
      }
      return clamp(idx, 0, safeItemCount - 1);
    },
    [safeItemCount, fixedSize],
  );

  // Measure container viewport on mount/resize and apply initialScrollOffset once.
  useIsomorphicLayoutEffect(() => {
    const axisChanged = prevHorizontalRef.current !== horizontal;
    const resetChanged = !Object.is(prevResetKeyRef.current, resetKey);
    if (axisChanged || resetChanged) {
      prevHorizontalRef.current = horizontal;
      prevResetKeyRef.current = resetKey;
      measurementsRef.current.clear();
      treeDirtyRef.current = true;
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
          measurementsRef.current.set(keyOf(index), measured);
        }
      }
      setMeasurementVersion((v) => v + 1);
    }

    if (!appliedInitialScrollRef.current && initialScrollOffset > 0 && safeItemCount > 0) {
      appliedInitialScrollRef.current = true;
      if (horizontal) {
        element.scrollLeft = initialScrollOffset;
        setScrollOffset(element.scrollLeft);
      } else {
        element.scrollTop = initialScrollOffset;
        setScrollOffset(element.scrollTop);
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
  }, [element, horizontal, initialScrollOffset, resetKey, keyOf, safeItemCount]);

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
          const previous = measurementsRef.current.get(keyOf(index));
          const currentItemHeight = itemHeightRef.current;
          const estimate =
            typeof currentItemHeight === "function" ? currentItemHeight(index) : currentItemHeight;
          if (previous === undefined && measuredSize === estimate) {
            // Matches the estimate: skip so fixed-height lists keep the fast path.
          } else if (previous !== measuredSize) {
            measurementsRef.current.set(keyOf(index), measuredSize);
            updateMeasuredSize(index, measuredSize);
            changed = true;
          }
        }
      }
      if (changed) {
        scheduleMeasurementCommit();
      }
    });
    return sharedObserverRef.current;
  }, [updateMeasuredSize, scheduleMeasurementCommit, keyOf]);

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
        const previous = measurementsRef.current.get(keyOf(index));
        // Skip sizes identical to the estimate: fixed-height lists then never
        // invalidate the prefix sums while scrolling.
        if (previous === undefined && initialSize === estimate) {
          // Matches the estimate; nothing to correct.
        } else if (previous !== initialSize) {
          measurementsRef.current.set(keyOf(index), initialSize);
          updateMeasuredSize(index, initialSize);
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
    [getSharedObserver, updateMeasuredSize, keyOf],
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
    void getItemKey;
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
        key: keyOf(i),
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
    keyOf,
    getItemKey,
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
        const currentScroll = horizontal ? target.scrollLeft : target.scrollTop;
        if (itemStart < currentScroll) {
          targetOffset = itemStart;
        } else if (itemStart + itemSize > currentScroll + viewportSize) {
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
    [element, containerRef, safeItemCount, getOffset, viewportSize, totalSize, horizontal],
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
