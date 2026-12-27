import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../sensors/use-reduced-motion";

// Mirrors --shin-duration-slow (300ms) in tokens.css.
const DEFAULT_DURATION_MS = 300;

export interface UseAnimatedNumberOptions {
  /** Interpolation duration in milliseconds (default: 300 = --shin-duration-slow). */
  durationMs?: number | undefined;
}

/**
 * Animates a numeric value toward its next target with an ease-out tween.
 *
 * Opt-in JS motion (the one place ShinUI interpolates numerically — text
 * counters cannot be animated with CSS). Honors `prefers-reduced-motion` by
 * snapping instantly, renders the target immediately on mount and on the
 * server, and cancels in-flight frames when the target changes again.
 */
export function useAnimatedNumber(value: number, options: UseAnimatedNumberOptions = {}): number {
  const { durationMs = DEFAULT_DURATION_MS } = options;
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const from = displayRef.current;
    const to = value;
    if (from === to) return;

    if (reducedMotion || durationMs <= 0 || !Number.isFinite(from) || !Number.isFinite(to)) {
      displayRef.current = to;
      setDisplay(to);
      return;
    }

    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / durationMs));
      const eased = 1 - (1 - t) ** 3;
      const next = from + (to - from) * eased;
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        frameRef.current = null;
        displayRef.current = to;
        setDisplay(to);
      }
    };
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [value, durationMs, reducedMotion]);

  return display;
}
