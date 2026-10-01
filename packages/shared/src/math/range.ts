/**
 * Clamps a number within the inclusive lower and upper bounds.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
