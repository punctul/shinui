import { TIMING } from "@punctul/shared/constants";
import { attachListenerWhenReady } from "@punctul/shared/dom";
import { type RefObject, useEffect, useRef, useState } from "react";

export type ScrollDirection = "up" | "down" | "left" | "right" | "idle";

export interface ScrollPosition {
  x: number;
  y: number;
  direction: ScrollDirection;
  isScrolling: boolean;
}

/**
 * Tracks scroll coordinates (x, y), scroll direction, and scrolling status
 * with hardware-accelerated requestAnimationFrame throttling for butter-smooth 60/120 FPS.
 *
 * When a `targetRef` is provided the listener binds to that element — and waits
 * for it to mount — instead of silently falling back to `window`.
 */
export function useScroll(targetRef?: RefObject<HTMLElement | null>): ScrollPosition {
  const [position, setPosition] = useState<ScrollPosition>({
    x: 0,
    y: 0,
    direction: "idle",
    isScrolling: false,
  });

  const lastPosRef = useRef({ x: 0, y: 0 });
  const rafIdRef = useRef<number | null>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const readCoords = (): { x: number; y: number } => {
      const element = targetRef?.current;
      if (element) {
        return { x: element.scrollLeft, y: element.scrollTop };
      }
      if (targetRef) {
        // Ref provided but not mounted yet: no meaningful coordinates.
        return { x: 0, y: 0 };
      }
      return {
        x: window.scrollX ?? window.pageXOffset ?? 0,
        y: window.scrollY ?? window.pageYOffset ?? 0,
      };
    };

    const initialCoords = readCoords();
    lastPosRef.current = initialCoords;
    setPosition({
      x: initialCoords.x,
      y: initialCoords.y,
      direction: "idle",
      isScrolling: false,
    });

    const handleScroll = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }

      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const { x: newX, y: newY } = readCoords();
        const prev = lastPosRef.current;

        let direction: ScrollDirection = "idle";
        const diffX = newX - prev.x;
        const diffY = newY - prev.y;

        if (Math.abs(diffY) >= Math.abs(diffX)) {
          if (diffY > 0) direction = "down";
          else if (diffY < 0) direction = "up";
        } else {
          if (diffX > 0) direction = "right";
          else if (diffX < 0) direction = "left";
        }

        lastPosRef.current = { x: newX, y: newY };

        setPosition({
          x: newX,
          y: newY,
          direction,
          isScrolling: true,
        });

        if (scrollTimeoutRef.current !== null) {
          clearTimeout(scrollTimeoutRef.current);
        }

        scrollTimeoutRef.current = setTimeout(() => {
          scrollTimeoutRef.current = null;
          setPosition((current) => ({
            ...current,
            isScrolling: false,
            direction: "idle",
          }));
        }, TIMING.TransitionDefault);
      });
    };

    // Binds to the element once it mounts (or `window` when no target is given).
    const detach = attachListenerWhenReady(targetRef ?? window, "scroll", handleScroll, {
      passive: true,
    });

    return () => {
      detach();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (scrollTimeoutRef.current !== null) {
        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = null;
      }
    };
  }, [targetRef]);

  return position;
}
