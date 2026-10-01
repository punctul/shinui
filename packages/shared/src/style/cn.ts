import { type ClassValue, clsx } from "clsx";

/**
 * Joins conditional class names into a single string.
 *
 * This is a thin `clsx` wrapper and intentionally does not resolve conflicting
 * Tailwind utilities. ShinUI components style themselves through `shin-*`
 * classes and treat `className` as layout-only, so conflict resolution belongs
 * in the consumer app (where it can opt into `tailwind-merge` if needed).
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export type { ClassValue };
