import { type RefCallback, useCallback, useEffect, useRef, useState } from "react";

export interface UseStickToBottomOptions {
  /** Distance in pixels from the bottom still treated as "at bottom" (default: 24). */
  threshold?: number;
  /** Disable auto-follow while still reporting `isAtBottom` (default: true). */
  enabled?: boolean;
}

export interface UseStickToBottomResult<T extends HTMLElement = HTMLDivElement> {
  /** Callback ref to attach to the scroll container. */
  ref: RefCallback<T>;
  /** Whether the container is currently within `threshold` of the bottom. */
  isAtBottom: boolean;
  /** Scroll to the bottom and resume auto-follow. */
  scrollToBottom: (behavior?: ScrollBehavior) => void;
}

/**
 * Keeps a scroll container pinned to the bottom as content is appended, until
 * the user scrolls up. Re-engages when the user returns to the bottom or calls
 * `scrollToBottom()`.
 */
export function useStickToBottom<T extends HTMLElement = HTMLDivElement>(
  options: UseStickToBottomOptions = {},
): UseStickToBottomResult<T> {
  const { threshold = 24, enabled = true } = options;
  const [node, setNode] = useState<T | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const isAtBottomRef = useRef(true);
  const stickRef = useRef(true);
  const programmaticScrollRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const nodeRef = useRef<T | null>(null);

  const ref = useCallback<RefCallback<T>>((next) => {
    nodeRef.current = next;
    setNode(next);
  }, []);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = "auto") => {
      const current = nodeRef.current;
      stickRef.current = true;
      isAtBottomRef.current = true;
      setIsAtBottom(true);
      if (!current) return;
      const distance = current.scrollHeight - current.scrollTop - current.clientHeight;
      programmaticScrollRef.current = behavior === "smooth" && distance > Math.max(0, threshold);
      lastScrollTopRef.current = current.scrollTop;
      if (typeof current.scrollTo === "function") {
        current.scrollTo({ top: current.scrollHeight, behavior });
      } else {
        current.scrollTop = current.scrollHeight;
      }
    },
    [threshold],
  );

  useEffect(() => {
    if (!node) return;
    const safeThreshold = Math.max(0, threshold);
    lastScrollTopRef.current = node.scrollTop;

    const isWithinThreshold = () =>
      node.scrollHeight - node.scrollTop - node.clientHeight <= safeThreshold;

    const measure = () => {
      const atBottom = isWithinThreshold();
      stickRef.current = atBottom;
      if (atBottom !== isAtBottomRef.current) {
        isAtBottomRef.current = atBottom;
        setIsAtBottom(atBottom);
      }
    };

    const handleScroll = () => {
      const currentTop = node.scrollTop;
      const scrolledUp = currentTop < lastScrollTopRef.current - 1;
      lastScrollTopRef.current = currentTop;

      if (programmaticScrollRef.current) {
        if (scrolledUp) {
          programmaticScrollRef.current = false;
          measure();
          return;
        }
        if (isWithinThreshold()) {
          programmaticScrollRef.current = false;
          measure();
        }
        return;
      }

      measure();
    };

    const handleScrollEnd = () => {
      programmaticScrollRef.current = false;
      measure();
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    node.addEventListener("scrollend", handleScrollEnd, { passive: true });

    const scrollIfStuck = () => {
      if (!enabled || !stickRef.current) return;
      programmaticScrollRef.current = false;
      node.scrollTop = node.scrollHeight;
      lastScrollTopRef.current = node.scrollTop;
    };

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (programmaticScrollRef.current && !enabled) return;
            scrollIfStuck();
            if (!programmaticScrollRef.current) measure();
          });

    const observedChildren = new Set<Element>();
    const observeChild = (child: Node) => {
      if (!resizeObserver || !(child instanceof Element) || observedChildren.has(child)) return;
      resizeObserver.observe(child);
      observedChildren.add(child);
    };
    const unobserveChild = (child: Node) => {
      if (!resizeObserver || !(child instanceof Element) || !observedChildren.has(child)) return;
      resizeObserver.unobserve(child);
      observedChildren.delete(child);
    };

    resizeObserver?.observe(node);
    for (const child of node.children) {
      observeChild(child);
    }

    // Streaming content mutates text nodes many times per frame. Coalesce all
    // mutation records into one rAF pass and update observed direct children
    // incrementally (O(delta) instead of rescanning all children on every frame).
    let mutationFrame: number | null = null;
    const flushMutations = () => {
      mutationFrame = null;
      if (programmaticScrollRef.current && !enabled) return;
      scrollIfStuck();
      if (!programmaticScrollRef.current) measure();
    };
    const handleMutations = (records: MutationRecord[]) => {
      for (const record of records) {
        if (record.type === "childList" && record.target === node) {
          for (const removed of record.removedNodes) unobserveChild(removed);
          for (const added of record.addedNodes) observeChild(added);
        }
      }
      if (mutationFrame !== null) return;
      if (typeof requestAnimationFrame === "function") {
        mutationFrame = requestAnimationFrame(flushMutations);
      } else {
        flushMutations();
      }
    };
    const mutationObserver =
      typeof MutationObserver === "undefined" ? null : new MutationObserver(handleMutations);
    mutationObserver?.observe(node, { childList: true, subtree: true, characterData: true });

    // Start pinned to the bottom on mount when enabled so existing content
    // opens on the latest message instead of scrollTop = 0.
    scrollIfStuck();
    measure();

    return () => {
      node.removeEventListener("scroll", handleScroll);
      node.removeEventListener("scrollend", handleScrollEnd);
      if (mutationFrame !== null) cancelAnimationFrame(mutationFrame);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [node, threshold, enabled]);

  return { ref, isAtBottom, scrollToBottom };
}
