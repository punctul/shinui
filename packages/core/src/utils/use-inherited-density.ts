"use client";

import { useIsomorphicLayoutEffect } from "@punctul/primitives/performance";
import type { ShinDensity } from "@punctul/tokens";
import { type RefObject, useState } from "react";

function parseDensity(value: string | null | undefined): ShinDensity | undefined {
  return value === "compact" || value === "default" || value === "ultra" ? value : undefined;
}

/**
 * Resolves the density for portalled overlay content. Explicit `density` always
 * wins; otherwise reads the nearest `[data-density]` ancestor of `anchorRef`
 * (an element inside the consumer's DOM tree) when the overlay is active.
 * Returns undefined without a trigger anchor or ancestor density scope.
 */
export function useInheritedDensity(
  explicit: ShinDensity | undefined,
  anchorRef: RefObject<HTMLElement | null>,
  active = true,
): ShinDensity | undefined {
  const [inherited, setInherited] = useState<ShinDensity | undefined>(undefined);

  useIsomorphicLayoutEffect(() => {
    if (explicit !== undefined || !active) return;
    const ancestor = anchorRef.current?.closest("[data-density]");
    const next = parseDensity(ancestor?.getAttribute("data-density"));
    setInherited((prev) => (prev === next ? prev : next));
  }, [explicit, anchorRef, active]);

  return explicit ?? inherited;
}
