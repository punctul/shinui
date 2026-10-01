/**
 * SSR-safe browser environment detection.
 */
export const isBrowser: boolean = typeof window !== "undefined" && typeof document !== "undefined";
