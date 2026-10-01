"use client";

import { useMounted } from "@punctul/primitives/sensors";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePortalTarget } from "./portal-context";

export interface PortalProps {
  children: ReactNode;
  /** Mount target; overrides the ambient `PortalTargetContext`. Defaults to `document.body`. */
  container?: HTMLElement | null | undefined;
  /** Render inline instead of portalling (e.g. for tests or custom layouts). */
  disabled?: boolean | undefined;
}

/**
 * Renders floating overlay content into a portal target so it escapes ancestor
 * `overflow: hidden` / `transform` / stacking contexts, and so overlays opened
 * inside a native `<dialog>` stay within its top layer.
 *
 * `useMounted` returns `false` on the server so the first client render
 * (hydration) matches the server HTML; React then flips it to `true` after
 * hydration. Overlays mounted after hydration (the common case, since closed
 * overlays render `null`) portal immediately with no remount.
 */
export function Portal({ children, container, disabled = false }: PortalProps) {
  const contextTarget = usePortalTarget();
  const mounted = useMounted();

  if (disabled || !mounted) {
    return <>{children}</>;
  }

  const target = container ?? contextTarget ?? document.body;
  return createPortal(children, target);
}
