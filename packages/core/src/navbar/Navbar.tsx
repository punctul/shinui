"use client";

import { useMergedRefs } from "@punctul/primitives/performance";
import { useScroll } from "@punctul/primitives/sensors";
import { cn } from "@punctul/shared/style";
import { type FocusEvent, useCallback, useEffect, useRef, useState } from "react";
import { NavbarInner } from "./NavbarInner";
import type { NavbarProps } from "./types";

/** Scroll distance after which the bar gains its elevated/scrolled state. */
const SCROLLED_THRESHOLD = 8;

/**
 * Bridges the shared `useScroll` sensor into booleans without re-rendering
 * the navbar on every frame: `useScroll` publishes a new position per rAF
 * tick, so the subscription lives in this null-rendering component and only
 * the (bailing-out) state updates reach the bar.
 *
 * Direction `"idle"` is deliberately ignored: when scrolling stops the bar
 * must stay hidden instead of snapping back into view. Only a genuine upward
 * scroll reveals it.
 */
function ScrollStateBridge({
  threshold,
  hideOnScroll,
  onHiddenChange,
  onScrolledChange,
}: {
  threshold: number;
  hideOnScroll: boolean;
  onHiddenChange: (hidden: boolean) => void;
  onScrolledChange: (scrolled: boolean) => void;
}) {
  const { y, direction } = useScroll();

  useEffect(() => {
    onScrolledChange(y > SCROLLED_THRESHOLD);

    if (!hideOnScroll) {
      onHiddenChange(false);
      return;
    }

    if (direction === "down") {
      onHiddenChange(y > threshold);
    } else if (direction === "up") {
      onHiddenChange(false);
    }
  }, [direction, y, threshold, hideOnScroll, onHiddenChange, onScrolledChange]);

  return null;
}

/**
 * ShinUI Navbar.
 * Sticky top bar with a token-styled surface (height, border, blur) and
 * scroll-hide behaviour built on `useScroll` (rAF throttled, zero manual
 * listeners). Compose the brand, links, and actions inside `NavbarInner`.
 */
export function Navbar({
  variant = "solid",
  hideOnScroll = true,
  hideThreshold = 120,
  className,
  children,
  ref,
  onFocusCapture,
  ...props
}: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const mergedRef = useMergedRefs<HTMLElement>(ref, headerRef);

  // Turning scroll-hide off must reveal a bar that was already hidden.
  useEffect(() => {
    if (!hideOnScroll) setHidden(false);
  }, [hideOnScroll]);

  const handleHiddenChange = useCallback((next: boolean) => {
    // Never hide the bar out from under a focused control. `inert` below also
    // removes a hidden bar from the tab order, but this guard covers the moment
    // the state flips while focus is already inside.
    if (
      next &&
      typeof document !== "undefined" &&
      headerRef.current?.contains(document.activeElement)
    ) {
      return;
    }
    setHidden(next);
  }, []);

  const handleFocusCapture = useCallback(
    (event: FocusEvent<HTMLElement>) => {
      onFocusCapture?.(event);
      setHidden(false);
    },
    [onFocusCapture],
  );

  const needsScrollTracking = hideOnScroll || variant !== "ghost";

  return (
    <>
      {needsScrollTracking && (
        <ScrollStateBridge
          threshold={hideThreshold}
          hideOnScroll={hideOnScroll}
          onHiddenChange={handleHiddenChange}
          onScrolledChange={setScrolled}
        />
      )}
      <header
        ref={mergedRef}
        data-hidden={hidden ? "true" : undefined}
        data-scrolled={scrolled ? "true" : undefined}
        data-variant={variant}
        inert={hidden || undefined}
        className={cn("shin-navbar", className)}
        onFocusCapture={handleFocusCapture}
        {...props}
      >
        {children}
      </header>
    </>
  );
}

export { NavbarInner };
