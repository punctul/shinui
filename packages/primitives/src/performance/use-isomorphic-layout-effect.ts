import { isBrowser } from "@punctul/shared/dom";
import { useEffect, useLayoutEffect } from "react";

/**
 * SSR-safe layout effect that switches between `useLayoutEffect` on the client
 * and `useEffect` during server rendering to avoid React hydration warnings.
 */
export const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;
