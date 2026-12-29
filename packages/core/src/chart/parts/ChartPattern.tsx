import { resolveColor, type ShinColorProp } from "@punctul/tokens";
import type { ReactNode } from "react";
import type { ChartPattern } from "../types";

/** Dash arrays used when a line series relies on `pattern` instead of `dash`. */
const PATTERN_DASH: Record<ChartPattern, string> = {
  1: "8 4",
  2: "2 5",
  3: "8 4 2 4",
  4: "1 5",
};

/**
 * Shared CVD pattern geometry. SVG tiles, polygon overlays, CSS legend
 * gradients, and token fallbacks all mirror these values (parity test).
 * `spacing` is the perpendicular distance between parallel hatch lines;
 * `step` is the intercept step (y ± x = c) for diagonal overlays.
 */
export const CHART_PATTERN_GEOMETRY = {
  1: { tile: 7, stroke: 2, spacing: 7, step: 7 * Math.SQRT2, dotRadius: 0 },
  2: { tile: 7, stroke: 2, spacing: 7, step: 7 * Math.SQRT2, dotRadius: 0 },
  3: { tile: 8, stroke: 1.5, spacing: 8, step: 8 * Math.SQRT2, dotRadius: 0 },
  4: { tile: 8, stroke: 0, spacing: 8, step: 8, dotRadius: 1.25 },
} as const satisfies Record<
  ChartPattern,
  { tile: number; stroke: number; spacing: number; step: number; dotRadius: number }
>;

/** Arc dash arrays for ring/radial segments that rely on `pattern`. */
export const CHART_PATTERN_ARC_DASH: Record<ChartPattern, string> = {
  1: "2 4",
  2: "5 3",
  3: "7 3 1.5 3",
  4: "1 3",
};

const PATTERN_TRANSFORM: Partial<Record<ChartPattern, string>> = {
  1: "rotate(45)",
  2: "rotate(-45)",
  3: "rotate(45)",
};

const FALLBACK_INK = "var(--shin-chart-pattern-ink)";

/**
 * Adaptive texture ink: white on dark fills, black on light fills (same 0.58
 * lightness pivot as the chart auto-fg contract), at 45% alpha.
 */
export function chartPatternInk(color: string): string {
  return `oklch(from ${color} clamp(0, (0.58 - l) * 1000, 1) 0 0 / 0.45)`;
}

/** Resolves explicit `dash`, falling back to a pattern-derived dash for stroke marks. */
export function resolveSeriesDash(
  dash: string | undefined,
  pattern: ChartPattern | undefined,
): string | undefined {
  const trimmed = dash?.trim();
  if (trimmed) return trimmed;
  return pattern === undefined ? undefined : PATTERN_DASH[pattern];
}

/** URL reference to the transparent ink pattern rendered by `ChartPatternDefs`. */
export function chartHatchUrl(idPrefix: string, pattern: ChartPattern): string {
  return `url(#${idPrefix}-p${pattern})`;
}

/** URL reference to a per-series tinted pattern rendered by `ChartSeriesPatternDefs`. */
export function chartSeriesHatchUrl(
  idPrefix: string,
  seriesIndex: number,
  pattern: ChartPattern,
): string {
  return `url(#${idPrefix}-s${seriesIndex}-p${pattern})`;
}

/** SVG arc paths for an angular segment, starting at 12 o'clock. */
export function chartArcPaths(
  cx: number,
  cy: number,
  radius: number,
  startRatio: number,
  ratio: number,
): string[] {
  if (ratio <= 0) return [];
  const pointAt = (position: number): [number, number] => {
    const angle = (-90 + position * 360) * (Math.PI / 180);
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };
  const arc = (from: number, to: number): string => {
    const [x1, y1] = pointAt(from);
    const [x2, y2] = pointAt(to);
    const largeArc = to - from > 0.5 ? 1 : 0;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  if (ratio >= 0.9999) {
    return [arc(0, 0.5), arc(0.5, 1)];
  }
  return [arc(startRatio, startRatio + ratio)];
}

function PatternTile({
  pattern,
  background,
  ink,
  size,
}: {
  pattern: ChartPattern;
  background?: string | undefined;
  ink: string;
  size: number;
}) {
  const geometry = CHART_PATTERN_GEOMETRY[pattern];
  const bg = background ? <rect width={size} height={size} fill={background} /> : null;
  if (pattern === 1 || pattern === 2) {
    return (
      <>
        {bg}
        <rect x="0" y="0" width={geometry.stroke} height={size} fill={ink} />
      </>
    );
  }
  if (pattern === 3) {
    return (
      <>
        {bg}
        <rect x="0" y="0" width={size} height={geometry.stroke} fill={ink} />
        <rect x="0" y="0" width={geometry.stroke} height={size} fill={ink} />
      </>
    );
  }
  return (
    <>
      {bg}
      <circle cx={size / 2} cy={size / 2} r={geometry.dotRadius} fill={ink} />
    </>
  );
}

function patternElements(
  idPrefix: string,
  ink: string,
  background?: string | undefined,
): ReactNode {
  return ([1, 2, 3, 4] as const).map((pattern) => (
    <pattern
      key={pattern}
      id={`${idPrefix}-p${pattern}`}
      width={CHART_PATTERN_GEOMETRY[pattern].tile}
      height={CHART_PATTERN_GEOMETRY[pattern].tile}
      patternUnits="userSpaceOnUse"
      patternTransform={PATTERN_TRANSFORM[pattern]}
    >
      <PatternTile
        pattern={pattern}
        background={background}
        ink={ink}
        size={CHART_PATTERN_GEOMETRY[pattern].tile}
      />
    </pattern>
  ));
}

/**
 * Transparent ink patterns for overlaying hatch textures onto marks while the
 * mark keeps its own fill (gradients, strokes, currentColor). Pass `color` to
 * derive contrast-adaptive ink from the series color.
 */
export function ChartPatternDefs({
  idPrefix,
  color,
}: {
  idPrefix: string;
  color?: string | undefined;
}) {
  const ink = color ? chartPatternInk(color) : FALLBACK_INK;
  return <>{patternElements(idPrefix, ink)}</>;
}

interface PatternSeries {
  color: ShinColorProp;
  pattern?: ChartPattern | undefined;
}

/**
 * Tinted patterns that replace a mark's fill: base series color plus hatch ink.
 * Used where an overlay element would complicate hover/dim/animation hooks.
 */
export function ChartSeriesPatternDefs({
  idPrefix,
  series,
}: {
  idPrefix: string;
  series: readonly PatternSeries[];
}) {
  const patterned = series
    .map((entry, index) => ({ entry, index }))
    .filter(({ entry }) => entry.pattern !== undefined);
  if (patterned.length === 0) return null;
  return (
    <>
      {patterned.map(({ entry, index }) => {
        const pattern = entry.pattern as ChartPattern;
        const background = resolveColor(entry.color) ?? String(entry.color);
        return (
          <pattern
            key={`${entry.color}-${index}-${pattern}`}
            id={`${idPrefix}-s${index}-p${pattern}`}
            width={CHART_PATTERN_GEOMETRY[pattern].tile}
            height={CHART_PATTERN_GEOMETRY[pattern].tile}
            patternUnits="userSpaceOnUse"
            patternTransform={PATTERN_TRANSFORM[pattern]}
          >
            <PatternTile
              pattern={pattern}
              background={background}
              ink={chartPatternInk(background)}
              size={CHART_PATTERN_GEOMETRY[pattern].tile}
            />
          </pattern>
        );
      })}
    </>
  );
}

function fmt(value: number): string {
  return Number(value.toFixed(2)).toString();
}

function rectLines(
  x: number,
  y: number,
  width: number,
  height: number,
  slope: 1 | -1,
  step: number,
): string {
  let d = "";
  const start = Math.ceil((slope === 1 ? y - (x + width) : x + y) / step) * step;
  const end = slope === 1 ? y + height - x : x + width + y + height;
  for (let c = start; c <= end; c += step) {
    const x1 = slope === 1 ? Math.max(x, y - c) : Math.max(x, c - (y + height));
    const x2 = slope === 1 ? Math.min(x + width, y + height - c) : Math.min(x + width, c - y);
    if (x2 - x1 <= 0.5) continue;
    const y1 = slope === 1 ? x1 + c : c - x1;
    const y2 = slope === 1 ? x2 + c : c - x2;
    d += `M${fmt(x1)} ${fmt(y1)}L${fmt(x2)} ${fmt(y2)}`;
  }
  return d;
}

function dotSubpath(cx: number, cy: number, r: number): string {
  return `M${fmt(cx - r)} ${fmt(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

function rectDots(x: number, y: number, width: number, height: number): string {
  const { dotRadius, step } = CHART_PATTERN_GEOMETRY[4];
  const offset = step / 2;
  let d = "";
  for (let cx = x + offset; cx <= x + width - dotRadius; cx += step) {
    for (let cy = y + offset; cy <= y + height - dotRadius; cy += step) {
      d += dotSubpath(cx, cy, dotRadius);
    }
  }
  return d;
}

/**
 * Server-safe hatch overlay for axis-aligned rectangles (treemap cells).
 * Pure geometry avoids SVG pattern ids, which would need client `useId`.
 */
export function ChartRectPatternOverlay({
  x,
  y,
  width,
  height,
  pattern,
  opacity,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  pattern: ChartPattern;
  opacity?: number | undefined;
}) {
  if (width <= 2 || height <= 2) return null;
  let d = "";
  if (pattern === 1) d = rectLines(x, y, width, height, 1, CHART_PATTERN_GEOMETRY[1].step);
  else if (pattern === 2) d = rectLines(x, y, width, height, -1, CHART_PATTERN_GEOMETRY[2].step);
  else if (pattern === 3) {
    d =
      rectLines(x, y, width, height, 1, CHART_PATTERN_GEOMETRY[3].step) +
      rectLines(x, y, width, height, -1, CHART_PATTERN_GEOMETRY[3].step);
  } else {
    d = rectDots(x, y, width, height);
  }
  if (!d) return null;
  return (
    <path
      d={d}
      className="shin-chart-rect-hatch"
      data-pattern-kind={pattern === 4 ? "dots" : "lines"}
      data-pattern={pattern}
      opacity={opacity}
    />
  );
}

function polygonLines(
  points: readonly (readonly [number, number])[],
  slope: 1 | -1,
  step: number,
): string {
  const levels = points.map(([x, y]) => (slope === 1 ? y - x : y + x));
  let min = Infinity;
  let max = -Infinity;
  for (const level of levels) {
    if (level < min) min = level;
    if (level > max) max = level;
  }
  let d = "";
  const start = Math.ceil(min / step) * step;
  for (let c = start; c <= max; c += step) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const next = (i + 1) % points.length;
      const f1 = levels[i]!;
      const f2 = levels[next]!;
      if (f1 === f2) continue;
      const t = (c - f1) / (f2 - f1);
      // Half-open keeps vertices counted once so even-odd pairs stay valid.
      if (t > 0 && t <= 1) {
        const x1 = points[i]![0];
        const x2 = points[next]![0];
        xs.push(x1 + (x2 - x1) * t);
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const xa = xs[i]!;
      const xb = xs[i + 1]!;
      if (xb - xa <= 0.5) continue;
      const ya = slope === 1 ? xa + c : c - xa;
      const yb = slope === 1 ? xb + c : c - xb;
      d += `M${fmt(xa)} ${fmt(ya)}L${fmt(xb)} ${fmt(yb)}`;
    }
  }
  return d;
}

function pointInPolygon(
  x: number,
  y: number,
  points: readonly (readonly [number, number])[],
): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!;
    const [xj, yj] = points[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function polygonDots(points: readonly (readonly [number, number])[]): string {
  const { dotRadius, step } = CHART_PATTERN_GEOMETRY[4];
  const offset = step / 2;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  let d = "";
  for (let cx = Math.ceil((minX - offset) / step) * step + offset; cx <= maxX; cx += step) {
    for (let cy = Math.ceil((minY - offset) / step) * step + offset; cy <= maxY; cy += step) {
      if (pointInPolygon(cx, cy, points)) d += dotSubpath(cx, cy, dotRadius);
    }
  }
  return d;
}

/**
 * Server-safe hatch overlay clipped to a convex or simple polygon (radar
 * polygons, funnel trapezoids). Inherits adaptive ink from `[data-color]`.
 */
export function ChartPolygonPatternOverlay({
  points,
  pattern,
  className,
}: {
  points: readonly (readonly [number, number])[];
  pattern: ChartPattern;
  className?: string | undefined;
}) {
  if (points.length < 3) return null;
  let d = "";
  if (pattern === 1) d = polygonLines(points, 1, CHART_PATTERN_GEOMETRY[1].step);
  else if (pattern === 2) d = polygonLines(points, -1, CHART_PATTERN_GEOMETRY[2].step);
  else if (pattern === 3) {
    d =
      polygonLines(points, 1, CHART_PATTERN_GEOMETRY[3].step) +
      polygonLines(points, -1, CHART_PATTERN_GEOMETRY[3].step);
  } else {
    d = polygonDots(points);
  }
  if (!d) return null;
  return (
    <path
      d={d}
      className={className ? `shin-chart-polygon-hatch ${className}` : "shin-chart-polygon-hatch"}
      data-pattern-kind={pattern === 4 ? "dots" : "lines"}
      data-pattern={pattern}
    />
  );
}
