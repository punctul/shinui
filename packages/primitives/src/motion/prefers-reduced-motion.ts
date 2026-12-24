/**
 * Snapshot `prefers-reduced-motion` check for non-React code (canvas renderers,
 * rAF tweens, imperative gestures). Reads `matchMedia` fresh on every call so a
 * live preference change is observed; React code should keep using the
 * reactive `useReducedMotion()` hook instead.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
