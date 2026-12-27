"use client";

import { prefersReducedMotion } from "@punctul/primitives/motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

interface SidebarActiveScrollerProps {
  /** Pass drawer open state so scrolling runs after native `<dialog>.showModal()`. */
  open?: boolean;
}

/**
 * Scrolls the nearest sidebar scroll container so the active link is centered
 * without inadvertently scrolling the outer window viewport.
 */
export function SidebarActiveScroller({ open = true }: SidebarActiveScrollerProps) {
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    void pathname;
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const root = markerRef.current?.closest("aside, dialog");
      const active = root?.querySelector<HTMLElement>('[aria-current="page"]');
      const scrollArea =
        active?.closest<HTMLElement>(".shin-scroll-area") ??
        root?.querySelector<HTMLElement>(".shin-scroll-area");
      if (!active || !scrollArea) return;

      const areaRect = scrollArea.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      if (areaRect.height === 0) return;

      const offsetInside = activeRect.top - areaRect.top + scrollArea.scrollTop;
      const targetTop = Math.max(0, offsetInside - areaRect.height / 2 + activeRect.height / 2);
      scrollArea.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, open]);

  return <span ref={markerRef} aria-hidden="true" className="hidden" />;
}
