"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { type CSSProperties, useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { ScrollProgressProps } from "./types";

const subscribeNoop = () => () => {};
const getNativeScrollTimelineSupported = () =>
  typeof CSS !== "undefined" &&
  typeof CSS.supports === "function" &&
  CSS.supports("animation-timeline", "scroll()");
const getNativeServerSnapshot = () => true;

/**
 * ShinUI ScrollProgress.
 * Reading-progress bar that writes `scaleX` and ARIA attributes directly to
 * the DOM node inside rAF — zero React re-renders while scrolling — or runs
 * off the main thread via `animation-timeline: scroll(root block)` when
 * `mode="css"` is supported. Keeps one stable root `<div>` across hydration.
 */
export function ScrollProgress({
  className,
  height = 2,
  targetRef,
  position = "fixed",
  label = "Reading progress",
  color,
  mode,
  style,
  ref,
  ...props
}: ScrollProgressProps) {
  const nativeSupported = useSyncExternalStore(
    subscribeNoop,
    getNativeScrollTimelineSupported,
    getNativeServerSnapshot,
  );
  const useNativeCss = mode === "css" && !targetRef && nativeSupported;

  const barRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRefs<HTMLDivElement>(ref, barRef);
  const frameRef = useRef<number | null>(null);

  const syncProgress = useCallback(() => {
    const bar = barRef.current;
    if (!bar || typeof window === "undefined") return;

    const target = targetRef?.current;
    const scrollY = target ? target.scrollTop : window.scrollY;
    const maxScroll = target
      ? target.scrollHeight - target.clientHeight
      : document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0;
    const percent = Math.round(ratio * 100);

    bar.style.transform = `scaleX(${ratio})`;
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-valuetext", `${percent}%`);
    if (ratio > 0) {
      bar.setAttribute("data-visible", "true");
    } else {
      bar.removeAttribute("data-visible");
    }
  }, [targetRef]);

  const scheduleSync = useCallback(() => {
    if (typeof window === "undefined" || frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      syncProgress();
    });
  }, [syncProgress]);

  useEffect(() => {
    if (useNativeCss) return;
    syncProgress();
    if (typeof window === "undefined") return;

    let cancelled = false;
    const target = targetRef?.current;
    const scrollHost: HTMLElement | Window = target ?? window;

    scrollHost.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            scheduleSync();
          });

    if (observer) {
      if (target) {
        observer.observe(target);
        const content = target.firstElementChild;
        if (content) observer.observe(content);
      } else if (typeof document !== "undefined") {
        observer.observe(document.documentElement);
        observer.observe(document.body);
      }
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) scheduleSync();
      });
    }

    return () => {
      cancelled = true;
      scrollHost.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      observer?.disconnect();
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [useNativeCss, scheduleSync, syncProgress, targetRef]);

  const colorProps = getColorProps(color, style);
  const resolvedStyle = useNativeCss
    ? ({ ...colorProps.style, height } as CSSProperties)
    : ({ ...colorProps.style, height, transform: "scaleX(0)" } as CSSProperties);

  const ariaProps = useNativeCss
    ? { "aria-hidden": "true" as const }
    : {
        role: "progressbar" as const,
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": 0,
        "aria-valuetext": "0%",
      };

  return (
    <div
      ref={mergedRef}
      {...ariaProps}
      data-native={useNativeCss ? "true" : undefined}
      data-position={position}
      className={cn("shin-scroll-progress", className)}
      {...colorProps}
      style={resolvedStyle}
      {...props}
    />
  );
}
