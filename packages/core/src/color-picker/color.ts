import { clamp } from "@punctul/shared/math";

export interface RgbaColor {
  /** 0–255 */
  r: number;
  /** 0–255 */
  g: number;
  /** 0–255 */
  b: number;
  /** 0–255 (8-bit alpha for exact round-trips) */
  a: number;
}

const clampChannel = (value: number): number => clamp(Math.round(value), 0, 255);

const clampAlpha = (value: number): number => clamp(Math.round(value * 255), 0, 255);

function parseHex(value: string): RgbaColor | null {
  const match = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value.trim());
  const hex = match?.[1];
  if (!hex) return null;
  const expand = (part: string) => Number.parseInt(part, 16);
  if (hex.length === 3 || hex.length === 4) {
    const r = expand(`${hex[0]}${hex[0]}`);
    const g = expand(`${hex[1]}${hex[1]}`);
    const b = expand(`${hex[2]}${hex[2]}`);
    const a = hex.length === 4 ? expand(`${hex[3]}${hex[3]}`) : 255;
    return { r, g, b, a };
  }
  const r = expand(hex.slice(0, 2));
  const g = expand(hex.slice(2, 4));
  const b = expand(hex.slice(4, 6));
  const a = hex.length === 8 ? expand(hex.slice(6, 8)) : 255;
  return { r, g, b, a };
}

function parseRgb(value: string): RgbaColor | null {
  const match =
    /^rgba?\(\s*([0-9]+(?:\.[0-9]+)?)(?:\s*,\s*|\s+)([0-9]+(?:\.[0-9]+)?)(?:\s*,\s*|\s+)([0-9]+(?:\.[0-9]+)?)\s*(?:[,/]\s*([0-9]*\.?[0-9]+)(%)?)?\s*\)$/i.exec(
      value.trim(),
    );
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const r = clampChannel(Number(match[1]));
  const g = clampChannel(Number(match[2]));
  const b = clampChannel(Number(match[3]));
  const a =
    match[4] === undefined ? 255 : clampAlpha(Number(match[4]) / (match[5] === "%" ? 100 : 1));
  return { r, g, b, a };
}

/** Parses hex (#rgb/#rgba/#rrggbb/#rrggbbaa) and rgb()/rgba() colors. */
export function parseColor(value: string | undefined): RgbaColor | null {
  if (!value) return null;
  const trimmed = value.trim();
  return parseHex(trimmed) ?? parseRgb(trimmed);
}

function byteHex(value: number): string {
  return value.toString(16).padStart(2, "0");
}

/** Canonical lowercase hex; 8 digits when `includeAlpha` is true. */
export function formatHex(color: RgbaColor, includeAlpha: boolean): string {
  const rgb = `${byteHex(clampChannel(color.r))}${byteHex(clampChannel(color.g))}${byteHex(clampChannel(color.b))}`;
  return `#${rgb}${includeAlpha ? byteHex(clampChannel(color.a)) : ""}`;
}

/** Native `<input type="color">` only accepts #rrggbb. */
export function toNativeHex(color: RgbaColor): string {
  return formatHex(color, false);
}

export function colorsEqual(a: RgbaColor, b: RgbaColor): boolean {
  return a.r === b.r && a.g === b.g && a.b === b.b && a.a === b.a;
}
