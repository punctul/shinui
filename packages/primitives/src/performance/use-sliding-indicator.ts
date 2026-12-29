import { observeWhenReady } from "@punctul/shared/dom";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

export interface SlidingIndicatorBox {
  /** Left offset relative to the container's content box, in px. */
  x: number;
  /** Top offset relative to the container's content box, in px. */
  y: number;
  width: number;
  height: number;
}

export interface UseSlidingIndicatorOptions<TContainer extends HTMLElement = HTMLElement> {
  /** Resolve the element the indicator should highlight (null hides it). */
  resolveTarget: (container: TContainer) => HTMLElement | null;
  /**
   * Map the target's bounding box to the indicator box. Defaults to the exact
   * target bounds (relative to the container's content box).
   */
  getIndicatorBox?: (
    target: HTMLElement,
    container: TContainer,
    targetBox: DOMRect,
  ) => SlidingIndicatorBox;
  /** When false the indicator is hidden and measurements are skipped. */
  enabled?: boolean;
  /**
   * Primitive key that re-runs the measurement when the active item changes
   * (e.g. `"${value}:${orientation}"`). Keep it serializable — it is compared
   * with `Object.is`.
   */
  updateKey?: string | number;
}

export interface UseSlidingIndicatorResult<TContainer extends HTMLElement = HTMLElement> {
  /** Attach to the measured container (merge with your forwarded ref). */
  containerRef: RefObject<TContainer | null>;
  /** Attach to the absolutely-positioned indicator element. */
  indicatorRef: RefObject<HTMLSpanElement | null>;
  /** Force a re-measure (e.g. after an imperative layout change). */
  measure: () => void;
}

function defaultBox(targetBox: DOMRect, container: HTMLElement): SlidingIndicatorBox {
  const containerBox = container.getBoundingClientRect();
  return {
    x: targetBox.left - containerBox.left - container.clientLeft + container.scrollLeft,
    y: targetBox.top - containerBox.top - container.clientTop + container.scrollTop,
    width: targetBox.width,
    height: targetBox.height,
  };
}

/**
 * Positions a single absolutely-positioned indicator over the active item of a
 * container (sliding tabs pill, segmented radio control). Measures on mount,
 * on container and active-target resize, on window resize, and whenever
 * `updateKey` changes; the first placement is applied without a transition so
 * it does not animate in from the top-left corner.
 */
export function useSlidingIndicator<TContainer extends HTMLElement = HTMLElement>(
  options: UseSlidingIndicatorOptions<TContainer>,
): UseSlidingIndicatorResult<TContainer> {
  const containerRef = useRef<TContainer | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const placedRef = useRef(false);
  const transitionFrameRef = useRef<number | null>(null);
  const [container, setContainer] = useState<TContainer | null>(null);

  // Keep the latest callbacks without re-creating `measure` (the resize and
  // ResizeObserver subscriptions stay stable across renders). Updated in a
  // layout effect — before the measuring effect below — so a render that
  // changes `updateKey` measures with that render's options, not the previous
  // render's.
  const optionsRef = useRef(options);
  useIsomorphicLayoutEffect(() => {
    optionsRef.current = options;
  });

  const measure = useCallback(() => {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    const { enabled = true, resolveTarget, getIndicatorBox } = optionsRef.current;
    if (!enabled) {
      container?.removeAttribute("data-indicator-ready");
      if (indicator) indicator.style.opacity = "0";
      placedRef.current = false;
      return;
    }
    if (!container || !indicator) return;

    const target = resolveTarget(container);
    if (!target) {
      indicator.style.opacity = "0";
      container.removeAttribute("data-indicator-ready");
      placedRef.current = false;
      return;
    }

    const targetBox = target.getBoundingClientRect();
    const box = getIndicatorBox
      ? getIndicatorBox(target, container, targetBox)
      : defaultBox(targetBox, container);

    if (!placedRef.current) {
      // First placement: jump into position, then re-enable the CSS transition.
      indicator.style.transition = "none";
    }
    indicator.style.opacity = "1";
    indicator.style.width = `${box.width}px`;
    indicator.style.height = `${box.height}px`;
    indicator.style.transform = `translate(${box.x}px, ${box.y}px)`;
    const hasSize = box.width > 0 || box.height > 0;
    if (hasSize) {
      container.setAttribute("data-indicator-ready", "true");
    } else {
      container.removeAttribute("data-indicator-ready");
    }

    if (!placedRef.current && hasSize) {
      placedRef.current = true;
      transitionFrameRef.current = requestAnimationFrame(() => {
        transitionFrameRef.current = null;
        if (indicatorRef.current) indicatorRef.current.style.transition = "";
      });
    }
  }, []);

  const { updateKey, enabled = true } = options;

  // Track the container node so the observer effect re-binds when it mounts
  // after the first render or is swapped for another node.
  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;
    setContainer((prev) => (prev === node ? prev : node));
  });

  useEffect(() => {
    if (!enabled || container) return undefined;
    return observeWhenReady<TContainer>(
      containerRef,
      (target) => target as TContainer,
      (target) => {
        if (!target.isConnected) return;
        setContainer((prev) => (prev === target ? prev : target));
      },
      () => {},
    );
  }, [container, enabled]);

  useIsomorphicLayoutEffect(() => {
    measure();
    if (!enabled || !container) return;
    window.addEventListener("resize", measure);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        measure();
      });
      observer.observe(container);
      // Also watch the active target so a label/content resize that does not
      // change the container box still repositions the indicator.
      const target = optionsRef.current.resolveTarget(container);
      if (target) observer.observe(target);
    }

    return () => {
      if (transitionFrameRef.current !== null) {
        cancelAnimationFrame(transitionFrameRef.current);
        transitionFrameRef.current = null;
        if (indicatorRef.current) indicatorRef.current.style.transition = "";
      }
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [measure, updateKey, enabled, container]);

  return { containerRef, indicatorRef, measure };
}
