"use client";

import { useEffect } from "react";

/**
 * Marks the document as hydrated for E2E specs. Renders nothing and only sets
 * `data-hydrated` on `<html>` after React commits the hydrated tree.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
    return () => {
      delete document.documentElement.dataset.hydrated;
    };
  }, []);

  return null;
}
