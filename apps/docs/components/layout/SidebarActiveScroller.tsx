"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Scrolls the active sidebar link into view on mount and client navigation so
 * deep URLs (e.g. `/docs/components/virtual-list`) keep the active item visible.
 */
export function SidebarActiveScroller() {
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    void pathname;
    const container = markerRef.current?.closest("aside, dialog");
    const active = container?.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView?.({ block: "nearest" });
  }, [pathname]);

  return <span ref={markerRef} aria-hidden="true" className="hidden" />;
}
