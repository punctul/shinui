"use client";

import { useIntersectionObserver } from "@punctul/primitives/performance";
import { cn } from "@punctul/shared/style";
import {
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type VirtualItem,
  VirtualList,
  type VirtualListHandle,
  type VirtualListProps,
} from "./VirtualList";

export interface InfiniteListProps<T>
  extends Omit<VirtualListProps<T>, "children" | "itemHeight" | "ref" | "containerRef"> {
  /**
   * Height of item in virtualized mode (default: 50). In flow mode
   * (`virtualized={false}`) it is applied only when explicitly provided, as a
   * minimum row size; omit it to let rows size themselves.
   */
  itemHeight?: number | ((index: number, item: T) => number) | undefined;
  /** Render prop called for each item */
  children: (item: T, index: number, virtualItem?: VirtualItem) => ReactNode;
  /** Callback triggered when user scrolls near the end of list */
  onLoadMore: () => void | Promise<void>;
  /** Whether there is more data to fetch */
  hasMore: boolean;
  /** Current loading state */
  isLoading?: boolean | undefined;
  /** Custom loading indicator rendered while fetching more data */
  loadingIndicator?: ReactNode;
  /** Message displayed when reaching end of list (hasMore = false) */
  endMessage?: ReactNode;
  /** Root margin offset for intersection observer trigger (default: "200px") */
  rootMargin?: string | undefined;
  /** Toggle virtualization (default: true) */
  virtualized?: boolean | undefined;
  /** Optional external container ref for the virtualized scroller (used as the observer root) */
  containerRef?: RefObject<HTMLDivElement | null> | undefined;
  /** Imperative handle ref for virtualized list */
  ref?: Ref<VirtualListHandle> | undefined;
}

export function InfiniteList<T>({
  data,
  itemHeight: itemHeightProp,
  children,
  onLoadMore,
  hasMore,
  isLoading = false,
  loadingIndicator,
  endMessage,
  rootMargin = "200px",
  virtualized = true,
  className,
  style,
  overscan,
  horizontal,
  density = "compact",
  initialScrollOffset,
  emptyContent,
  label = "Scrollable list",
  containerRef: externalContainerRef,
  ref,
  ...restProps
}: InfiniteListProps<T>) {
  const itemHeight = itemHeightProp ?? 50;
  const localContainerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = externalContainerRef ?? localContainerRef;
  const [containerElement, setContainerElement] = useState<HTMLDivElement | null>(null);
  // Keep the callback identity out of effect deps: inline `onLoadMore`
  // functions otherwise tear down and re-add the scroll listener every render.
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  // Track the scroller element so the observer can use it as its root
  // (a viewport root would clip the prefetch margin against the scroll box).
  useEffect(() => {
    if (containerRef.current !== containerElement) {
      setContainerElement(containerRef.current);
    }
  });

  const [sentinelRef, entry] = useIntersectionObserver<HTMLDivElement>({
    root: virtualized ? containerElement : null,
    rootMargin,
    enabled: hasMore && !isLoading,
  });

  // Latch so a new `onLoadMore` identity cannot re-fire while the sentinel stays
  // intersecting. Re-arms when the sentinel leaves the viewport, the dataset
  // grows, or the user scrolls again after a failed request.
  const lastRequestRef = useRef<string | null>(null);
  // A failed request must not auto-loop through the observer when `isLoading`
  // flips back; a deliberate scroll retries it.
  const failedRequestRef = useRef(false);

  const requestMore = useCallback(
    (source: "observer" | "scroll") => {
      if (!hasMore || isLoading) return;

      const token = String(data.length);
      if (lastRequestRef.current === token) {
        if (!failedRequestRef.current || source !== "scroll") return;
      }
      failedRequestRef.current = false;
      lastRequestRef.current = token;

      const markFailed = () => {
        failedRequestRef.current = true;
      };

      try {
        const result = onLoadMoreRef.current();
        if (result) void result.catch(markFailed);
      } catch {
        markFailed();
      }
    },
    [data.length, hasMore, isLoading],
  );

  useEffect(() => {
    if (!entry?.isIntersecting) {
      lastRequestRef.current = null;
      failedRequestRef.current = false;
      return;
    }
    requestMore("observer");
  }, [entry, requestMore]);

  // The sentinel can be missed at the 1px edge, and a failed request needs a
  // deliberate retry, so both modes also check the scroll distance. The check is
  // distance-based, not event-based, so it is cheap on every scroll.
  useEffect(() => {
    if (!containerElement) return;

    const parsedThreshold = Number.parseFloat(rootMargin);
    const threshold = Number.isFinite(parsedThreshold) ? parsedThreshold : 200;
    const handleScroll = () => {
      const remaining = horizontal
        ? containerElement.scrollWidth - containerElement.scrollLeft - containerElement.clientWidth
        : containerElement.scrollHeight -
          containerElement.scrollTop -
          containerElement.clientHeight;
      if (remaining > threshold) return;
      requestMore("scroll");
    };

    containerElement.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    return () => {
      containerElement.removeEventListener("scroll", handleScroll);
    };
  }, [horizontal, containerElement, rootMargin, requestMore]);

  // With an empty dataset the virtualizer renders no rows, so no sentinel can
  // ever intersect — load the first page directly instead.
  const emptyRequestedRef = useRef(false);
  useEffect(() => {
    if (!virtualized) return;
    if (data.length !== 0) {
      emptyRequestedRef.current = false;
      return;
    }
    if (!hasMore || isLoading || emptyRequestedRef.current) return;
    emptyRequestedRef.current = true;
    try {
      const result = onLoadMoreRef.current();
      // Swallow the rejection: the latch stays set so flipping `isLoading` back
      // cannot hammer a failing endpoint. The app can remount to retry an empty list.
      if (result) void result.catch(() => {});
    } catch {
      // Same: keep the latch.
    }
  }, [virtualized, data.length, hasMore, isLoading]);

  const defaultLoader = (
    <div className="shin-infinite-loading" role="status">
      <span>Loading more...</span>
    </div>
  );

  if (virtualized) {
    return (
      <div className={cn("shin-infinite-list-container", className)}>
        <VirtualList
          ref={ref}
          data={data}
          itemHeight={itemHeight}
          overscan={overscan}
          horizontal={horizontal}
          density={density}
          initialScrollOffset={initialScrollOffset}
          emptyContent={emptyContent}
          label={label}
          containerRef={containerRef}
          style={style}
          {...restProps}
        >
          {(item, index, virtualItem) => (
            <>
              {children(item, index, virtualItem)}
              {/* Attach sentinel to the last item rendered */}
              {index === data.length - 1 && (
                <div ref={sentinelRef} className="shin-infinite-sentinel" />
              )}
            </>
          )}
        </VirtualList>

        {isLoading && (loadingIndicator ?? defaultLoader)}
        {!hasMore && data.length > 0 && endMessage && (
          <div className="shin-infinite-end">{endMessage}</div>
        )}
      </div>
    );
  }

  // Non-virtualized fallback mode
  return (
    // biome-ignore lint/a11y/useSemanticElements: shared scroll container wrapper keeps list semantics consistent with virtualized mode
    <div
      ref={containerRef}
      data-orientation={horizontal ? "horizontal" : "vertical"}
      data-density={density}
      role="list"
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-accessible (WCAG 2.1.1)
      tabIndex={0}
      className={cn("shin-virtual-list shin-infinite-list-container", className)}
      style={style}
      {...restProps}
    >
      {data.length === 0 && emptyContent ? (
        <div className="shin-virtual-empty">{emptyContent}</div>
      ) : (
        data.map((item, index) => {
          const explicitItemSize =
            itemHeightProp === undefined
              ? undefined
              : typeof itemHeightProp === "number"
                ? itemHeightProp
                : itemHeightProp(index, item);

          return (
            // biome-ignore lint/a11y/useSemanticElements: flow item matches virtualized article wrapper
            <div
              key={
                item && typeof item === "object" && "id" in item
                  ? String((item as { id: unknown }).id)
                  : `flow-item-${index}`
              }
              role="listitem"
              aria-posinset={index + 1}
              aria-setsize={data.length}
              data-last={index === data.length - 1 ? "true" : undefined}
              className="shin-infinite-flow-item"
              style={
                explicitItemSize === undefined
                  ? undefined
                  : horizontal
                    ? { minWidth: explicitItemSize }
                    : { minHeight: explicitItemSize }
              }
            >
              {children(item, index)}
            </div>
          );
        })
      )}

      {hasMore && <div ref={sentinelRef} className="shin-infinite-sentinel" />}
      {isLoading && (loadingIndicator ?? defaultLoader)}
      {!hasMore && data.length > 0 && endMessage && (
        <div className="shin-infinite-end">{endMessage}</div>
      )}
    </div>
  );
}
