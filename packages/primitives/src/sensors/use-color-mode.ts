import { useMemo } from "react";
import { useLocalStorage } from "./use-local-storage";
import { useMediaQuery } from "./use-media-query";

/** User-selectable color mode. `"system"` follows `prefers-color-scheme`. */
export type ColorMode = "light" | "dark" | "system";

/** Concrete mode after resolving `"system"` against the OS preference. */
export type ResolvedColorMode = "light" | "dark";

export interface UseColorModeOptions {
  /** Storage key for the persisted choice (default: `"shinui-color-mode"`). */
  storageKey?: string;
  /** Choice assumed when nothing is stored (default: `"system"`). */
  defaultMode?: ColorMode;
}

/** Stable serializer: the stored value is the plain mode string, never JSON. */
const serializeMode = (value: ColorMode): string => value;

/** Unknown stored values fall back instead of being trusted. */
const createDeserializer =
  (fallback: ColorMode) =>
  (raw: string): ColorMode =>
    raw === "light" || raw === "dark" || raw === "system" ? raw : fallback;

/**
 * Headless color-mode state: persists the user choice, follows the OS
 * preference while unstored/`"system"`, and resolves to a concrete
 * `"light" | "dark"` for rendering.
 *
 * Built on `useLocalStorage` (cross-tab sync, SSR-safe) and `useMediaQuery`
 * (reactive OS changes) — no DOM access, no hydration mismatch. Values are
 * stored as plain strings (not JSON) so a blocking pre-hydration script can
 * read them with `localStorage.getItem` alone, and unknown stored values fall
 * back to the default mode. Applying the resolved mode to the DOM stays the
 * consumer's job.
 */
export function useColorMode(options: UseColorModeOptions = {}): {
  mode: ColorMode;
  resolvedMode: ResolvedColorMode;
  setMode: (mode: ColorMode | ((prev: ColorMode) => ColorMode)) => void;
} {
  const { storageKey = "shinui-color-mode", defaultMode = "system" } = options;
  const deserializer = useMemo(() => createDeserializer(defaultMode), [defaultMode]);

  const [mode, setMode] = useLocalStorage<ColorMode>(storageKey, defaultMode, {
    serializer: serializeMode,
    deserializer,
  });

  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const resolvedMode: ResolvedColorMode =
    mode === "system" ? (prefersDark ? "dark" : "light") : mode;

  return { mode, resolvedMode, setMode };
}
