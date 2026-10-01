import { useMediaQuery } from "./use-media-query";

/**
 * Reactive `prefers-reduced-motion` sensor.
 *
 * Use this in JavaScript-driven motion (numeric tweens, FLIP, scroll behavior)
 * so a preference change is observed live instead of being read once per call.
 * CSS-driven motion should keep using the duration tokens, which collapse in
 * `@media (prefers-reduced-motion: reduce)`.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
