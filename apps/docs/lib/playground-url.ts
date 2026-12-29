import { PRESET_ICON_NAMES } from "../components/playground/preset-icons";
import type { PropControlConfig } from "../components/playground/types";

type PlaygroundSchema = Record<string, PropControlConfig>;

export const DEFAULT_PLAYGROUND_COLORS = [
  "default",
  "primary",
  "secondary",
  "accent",
  "info",
  "success",
  "warning",
  "danger",
] as const;

const DEFAULT_COLOR_OPTIONS = new Set<string>(DEFAULT_PLAYGROUND_COLORS);

const DEFAULT_SLOT_OPTIONS = new Set(["none", ...PRESET_ICON_NAMES]);

function isKnownOption(config: PropControlConfig, value: string): boolean {
  if (config.type === "select") return config.options.includes(value);
  if (config.type === "color") {
    return config.options === undefined
      ? DEFAULT_COLOR_OPTIONS.has(value)
      : config.options.includes(value);
  }
  if (config.type === "slot") {
    return config.options === undefined
      ? DEFAULT_SLOT_OPTIONS.has(value)
      : config.options.includes(value);
  }
  return true;
}

/**
 * Reads playground values from a query string, validating each value against
 * its control schema. Invalid or unknown entries fall back to the defaults so
 * a stale shared link can never render a broken playground.
 */
export function decodePlaygroundValues<T extends object>(
  schema: PlaygroundSchema,
  defaults: T,
  search: string,
): T {
  const params = new URLSearchParams(search);
  const values: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };

  for (const [key, config] of Object.entries(schema)) {
    if (!params.has(key)) continue;
    const raw = params.get(key);
    if (raw === null) continue;

    switch (config.type) {
      case "boolean":
        if (raw === "true" || raw === "1") values[key] = true;
        else if (raw === "false" || raw === "0") values[key] = false;
        break;
      case "number": {
        if (raw.trim() === "") break;
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) break;
        const min = config.min ?? Number.NEGATIVE_INFINITY;
        const max = config.max ?? Number.POSITIVE_INFINITY;
        const clamped = Math.min(Math.max(parsed, min), max);
        if (config.step !== undefined && config.step > 0) {
          const base = Number.isFinite(min) ? min : 0;
          const decimals = (String(config.step).split(".")[1] ?? "").length;
          const snapped = Number(
            (base + Math.round((clamped - base) / config.step) * config.step).toFixed(decimals),
          );
          values[key] = Math.min(Math.max(snapped, min), max);
        } else {
          values[key] = clamped;
        }
        break;
      }
      case "select":
      case "slot":
      case "color":
        if (isKnownOption(config, raw)) values[key] = raw;
        break;
      case "string":
        values[key] = raw;
        break;
    }
  }

  return values as T;
}

/**
 * Serializes non-default playground values into the current query string.
 * Unrelated params (campaign tags, future page filters) are preserved, and
 * schema keys that are back at their default are removed.
 */
export function encodePlaygroundSearch<T extends object>(
  schema: PlaygroundSchema,
  values: T,
  search: string,
): string {
  const params = new URLSearchParams(search);
  const record = values as Record<string, unknown>;

  for (const [key, config] of Object.entries(schema)) {
    const value = record[key];
    if (value === undefined) {
      params.delete(key);
      continue;
    }
    if (Object.is(value, config.defaultValue)) {
      params.delete(key);
      continue;
    }
    params.set(key, String(value));
  }

  const serialized = params.toString();
  return serialized.length > 0 ? `?${serialized}` : "";
}

/** True when the URL carries at least one key the playground understands. */
export function hasPlaygroundParams(schema: PlaygroundSchema, search: string): boolean {
  const params = new URLSearchParams(search);
  return Object.keys(schema).some((key) => params.has(key));
}

/** Builds a shareable href for the current playground values. */
export function buildPlaygroundUrl<T extends object>(
  schema: PlaygroundSchema,
  values: T,
  href: string,
): string {
  const url = new URL(href);
  url.search = encodePlaygroundSearch(schema, values, url.search);
  return url.toString();
}

/**
 * Keeps only same-origin paths and anchors from a URL-supplied href. Control characters are
 * rejected because browsers strip tabs/newlines before resolving (`/\t/evil.com`).
 */
export function sanitizePlaygroundHref(href: string): string | undefined {
  const trimmed = href.trim();
  if (!trimmed || trimmed.includes("\\")) return undefined;
  for (let i = 0; i < trimmed.length; i++) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return undefined;
  }
  if (trimmed.startsWith("#")) return trimmed;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return undefined;
  const base = "https://shinui.invalid";
  return new URL(trimmed, base).origin === base ? trimmed : undefined;
}
