"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * SSR-safe "has hydrated" flag. Returns `false` during server rendering and
 * during hydration, then `true` after React attaches to the client. Use it to
 * defer environment-dependent values (current date, browser locale) so the
 * initial client render matches the server HTML.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}
