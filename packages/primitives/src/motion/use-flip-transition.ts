import { useCallback, useEffect, useRef } from "react";
import { useReducedMotion } from "../sensors/use-reduced-motion";

export interface FlipTransitionItem {
  element: HTMLElement;
  /** Previous offset in px. */
  from: number;
  /** Current offset in px. */
  to: number;
}

/**
 * Plays a one-shot FLIP-lite translate: each element jumps back to its previous
 * offset (transition disabled), the inversion is flushed to the style system,
 * then the transition is restored on the next animation frame so CSS glides it
 * to the live layout position. Cards that did not move are skipped. Read all
 * offsets before calling this — interleaving layout reads with style writes
 * would force a synchronous reflow per item.
 *
 * The flush between the inversion and the release is not optional: CSS
 * transitions interpolate from the previous style recalc ("before-change
 * style"). Without it the release compares `none` with `none` and the elements
 * snap into place without animating.
 */
export function useFlipTransition(): (items: readonly FlipTransitionItem[]) => void {
  const reducedMotion = useReducedMotion();
  const framesRef = useRef(new Map<HTMLElement, number>());

  useEffect(() => {
    const frames = framesRef.current;
    return () => {
      for (const frame of frames.values()) cancelAnimationFrame(frame);
      frames.clear();
    };
  }, []);

  return useCallback(
    (items: readonly FlipTransitionItem[]) => {
      if (reducedMotion) return;
      const moved = items.filter((item) => item.from !== item.to);
      if (moved.length === 0) return;

      for (const { element, from, to } of moved) {
        // A second reorder in the same frame must supersede the first pass's
        // release, otherwise that stale frame clears the fresh inversion and the
        // newest reorder snaps instead of gliding.
        const pending = framesRef.current.get(element);
        if (pending !== undefined) {
          cancelAnimationFrame(pending);
          framesRef.current.delete(element);
        }
        element.style.transition = "none";
        element.style.transform = `translateY(${from - to}px)`;
      }

      // One forced recalc commits the inverted state; reading offsetHeight of the
      // first element is enough to flush the whole style/layout pass.
      void moved[0]?.element.offsetHeight;

      for (const { element } of moved) {
        const frame = requestAnimationFrame(() => {
          framesRef.current.delete(element);
          element.style.transition = "";
          element.style.transform = "";
        });
        framesRef.current.set(element, frame);
      }
    },
    [reducedMotion],
  );
}
