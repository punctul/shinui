import { clamp } from "@punctul/shared/math";
import { resolveColor, type ShinColorProp } from "@punctul/tokens";
import type { ChartPadding } from "../types";

export type ChartReferenceAreaAxis = "x" | "y";

/**
 * A shaded annotation band. `axis="y"` bands are horizontal value ranges;
 * `axis="x"` bands are vertical ranges over the source data index.
 */
export interface ChartReferenceArea {
  axis: ChartReferenceAreaAxis;
  /** Lower bound (value for axis="y", absolute source index for axis="x"). */
  from: number;
  /** Upper bound (value for axis="y", absolute source index for axis="x"). */
  to: number;
  /** Optional label rendered inside the band. */
  label?: string;
  /** Fill color token or CSS color (default: "primary"). */
  color?: ShinColorProp | undefined;
  /** Fill opacity, clamped to [0, 1] (default: 0.08). */
  opacity?: number | undefined;
  /** Optional border color token or CSS color. */
  stroke?: ShinColorProp | undefined;
  /** Optional border dash pattern. */
  strokeDasharray?: string | undefined;
}

export interface ChartReferenceAreasProps {
  areas: readonly ChartReferenceArea[];
  scaleX: (index: number) => number;
  scaleY: (value: number) => number;
  pad: Required<ChartPadding>;
  width: number;
  height: number;
  /**
   * Which visual axis carries the data index. Cartesian charts use "x";
   * horizontal bar charts use "y".
   */
  indexAxis?: ChartReferenceAreaAxis | undefined;
  /** Absolute source index of the first visible point (xDomain start). */
  indexOffset?: number | undefined;
  /** Number of visible data points. */
  indexCount: number;
  /** Category slot size for bar charts, so index bands cover the full slot. */
  indexBandSize?: number | undefined;
  minValue?: number | undefined;
  maxValue?: number | undefined;
  formatValue?: ((value: number) => string | number) | undefined;
}

/**
 * Reference/threshold bands for cartesian charts. Server-safe SVG primitive:
 * place it before ChartGrid so grid lines and series stay legible on top.
 */
export function ChartReferenceAreas({
  areas,
  scaleX,
  scaleY,
  pad,
  width,
  height,
  indexAxis = "x",
  indexOffset = 0,
  indexCount,
  indexBandSize = 0,
  minValue,
  maxValue,
  formatValue,
}: ChartReferenceAreasProps) {
  const plotX1 = pad.left;
  const plotX2 = width - pad.right;
  const plotY1 = pad.top;
  const plotY2 = height - pad.bottom;
  const plotWidth = Math.max(0, plotX2 - plotX1);
  const plotHeight = Math.max(0, plotY2 - plotY1);

  const visibleAreas = areas
    .map((area) => {
      if (!Number.isFinite(area.from) || !Number.isFinite(area.to)) return null;

      const from = Math.min(area.from, area.to);
      const to = Math.max(area.from, area.to);
      const isIndex = area.axis === indexAxis;

      if (isIndex) {
        if (indexCount <= 0) return null;
        const relFrom = from - indexOffset;
        const relTo = to - indexOffset;
        if (relTo < 0 || relFrom > indexCount - 1) return null;

        const clampedFrom = clamp(relFrom, 0, indexCount - 1);
        const clampedTo = clamp(relTo, 0, indexCount - 1);
        const c1 = indexAxis === "x" ? scaleX(clampedFrom) : scaleY(clampedFrom);
        const c2 = indexAxis === "x" ? scaleX(clampedTo) : scaleY(clampedTo);
        const low = Math.min(c1, c2) - indexBandSize / 2;
        const high = Math.max(c1, c2) + indexBandSize / 2;

        const rect =
          indexAxis === "x"
            ? { x: low, y: plotY1, width: high - low, height: plotHeight }
            : { x: plotX1, y: low, width: plotWidth, height: high - low };

        const fillOpacity =
          area.opacity === undefined || !Number.isFinite(area.opacity)
            ? 0.08
            : clamp(area.opacity, 0, 1);

        return {
          area,
          rect,
          fillOpacity,
          label: area.label ?? `${from}–${to}`,
        };
      }

      if (minValue !== undefined && maxValue !== undefined && (to < minValue || from > maxValue)) {
        return null;
      }

      const boundedFrom = minValue === undefined ? from : Math.max(minValue, from);
      const boundedTo = maxValue === undefined ? to : Math.min(maxValue, to);
      if (boundedFrom > boundedTo) return null;

      const p1 = area.axis === "x" ? scaleX(boundedFrom) : scaleY(boundedFrom);
      const p2 = area.axis === "x" ? scaleX(boundedTo) : scaleY(boundedTo);
      const low = Math.min(p1, p2);
      const high = Math.max(p1, p2);

      const rect =
        area.axis === "x"
          ? { x: low, y: plotY1, width: high - low, height: plotHeight }
          : { x: plotX1, y: low, width: plotWidth, height: high - low };

      const labelFrom = formatValue?.(boundedFrom) ?? boundedFrom;
      const labelTo = formatValue?.(boundedTo) ?? boundedTo;

      const fillOpacity =
        area.opacity === undefined || !Number.isFinite(area.opacity)
          ? 0.08
          : clamp(area.opacity, 0, 1);

      return {
        area,
        rect,
        fillOpacity,
        label: area.label ?? `${labelFrom}–${labelTo}`,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .filter(
      ({ rect }) =>
        Number.isFinite(rect.x) &&
        Number.isFinite(rect.y) &&
        Number.isFinite(rect.width) &&
        Number.isFinite(rect.height) &&
        rect.width > 0 &&
        rect.height > 0,
    );

  if (visibleAreas.length === 0) return null;

  return (
    <g className="shin-chart-reference-areas">
      {visibleAreas.map(({ area, rect, fillOpacity, label }, index) => (
        <g
          key={`${area.axis}-${area.from}-${area.to}-${index}`}
          className="shin-chart-reference-area"
          data-axis={area.axis}
        >
          <rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            fill={resolveColor(area.color ?? "primary")}
            fillOpacity={fillOpacity}
            stroke={area.stroke === undefined ? undefined : resolveColor(area.stroke)}
            strokeDasharray={area.strokeDasharray}
            pointerEvents="none"
          />
          <text x={rect.x + 4} y={rect.y + 12} className="shin-chart-reference-label">
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}
