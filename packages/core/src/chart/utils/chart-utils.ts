import type { ChartDataPoint, ChartPadding } from "../types";

export const DEFAULT_CHART_COLORS: readonly string[] = [
  "var(--shin-chart-1)",
  "var(--shin-chart-2)",
  "var(--shin-chart-3)",
  "var(--shin-chart-4)",
  "var(--shin-chart-5)",
  "var(--shin-chart-6)",
  "var(--shin-chart-7)",
  "var(--shin-chart-8)",
];

/**
 * Coerces a value to a finite number, falling back to `fallback` for
 * `NaN`/`Infinity`/non-numeric input. Chart geometry must never receive a
 * non-finite number: it propagates into SVG path `d` as `"NaN"` and makes the
 * browser drop the entire path.
 */
export function toFiniteNumber(value: unknown, fallback = 0): number {
  const num = typeof value === "number" ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Scales padding down proportionally when custom padding exceeds the SVG
 * viewport so `pad.left + pad.right < width` and `pad.top + pad.bottom < height`.
 */
export function clampChartPadding(
  pad: Required<ChartPadding>,
  width: number,
  height: number,
): Required<ChartPadding> {
  const horiz = pad.left + pad.right;
  const maxHoriz = Math.max(0, width - 2);
  const vert = pad.top + pad.bottom;
  const maxVert = Math.max(0, height - 2);
  const hScale = horiz > maxHoriz && horiz > 0 ? maxHoriz / horiz : 1;
  const vScale = vert > maxVert && vert > 0 ? maxVert / vert : 1;
  return {
    top: pad.top * vScale,
    right: pad.right * hScale,
    bottom: pad.bottom * vScale,
    left: pad.left * hScale,
  };
}

/**
 * Default chart value formatter: plain deterministic string with no locale
 * grouping, so server and client output match.
 */
export function defaultFormatValue(value: number): string {
  return String(value);
}

/**
 * Formats axis tick numbers with sensible precision: avoids rounding small
 * fractional domains (e.g. `[0, 1]`) down to repeated zeros while keeping
 * large/integer ticks clean.
 */
export function formatDefaultTick(val: number): string | number {
  if (!Number.isFinite(val) || Math.abs(val) < 1e-10) return 0;
  if (Math.abs(val) >= 100 || Number.isInteger(val)) return Math.round(val);
  // Below 1, fixed decimals erase small domains (0.001 → 0). Significant
  // digits keep the axis readable for probabilities, ratios, and percentages.
  if (Math.abs(val) < 1) return Number(val.toPrecision(2));
  return Number(val.toFixed(1));
}

/**
 * Approximate SVG label truncation for fixed-width cells. SVG has no automatic
 * ellipsis; this keeps marks inside their partition instead of bleeding over
 * neighbouring labels.
 */
export function truncateSvgLabel(text: string, maxWidth: number, charWidth = 6.5): string {
  const maxChars = Math.max(1, Math.floor(maxWidth / charWidth));
  return text.length > maxChars ? `${text.slice(0, Math.max(1, maxChars - 1))}…` : text;
}

/**
 * Normalizes input data into uniform ChartDataPoint array.
 * Supports numbers, single-series ChartDataPoint, and multi-series Record objects.
 * When xKey is specified, uses that field from records as the X-axis label.
 * Non-finite values are coerced to 0 so a single bad datum cannot blank the chart.
 */
export function normalizeData(
  data: readonly (number | ChartDataPoint | Record<string, unknown>)[],
  xKey?: string,
): ChartDataPoint[] {
  return data.map((item, index) => {
    if (typeof item === "number") {
      return { label: index + 1, value: toFiniteNumber(item) };
    }
    if (typeof item === "object" && item !== null) {
      const rec = item as Record<string, unknown>;
      const rawLabel = xKey
        ? rec[xKey]
        : (rec.label ?? rec.name ?? rec.date ?? rec.month ?? rec.x ?? index + 1);
      const label = String(rawLabel ?? index + 1);
      const value = toFiniteNumber(rec.value);
      return {
        ...rec,
        label,
        value,
      };
    }
    return { label: index + 1, value: 0 };
  });
}

/**
 * Returns evenly spaced indices from 0 to total - 1 for tick labels.
 * Always guarantees a valid index set; `maxTicks <= 1` yields only index 0.
 */
export function getSampledIndices(total: number, maxTicks = 6): number[] {
  if (total <= 0) return [];
  const ticks = Math.max(1, Math.floor(maxTicks) || 1);
  if (ticks === 1) return [0];
  if (total <= ticks) {
    return Array.from({ length: total }, (_, i) => i);
  }
  const step = (total - 1) / (ticks - 1);
  const indices = new Set<number>();
  for (let i = 0; i < ticks; i++) {
    indices.add(Math.round(i * step));
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export type SVGProjector = (clientX: number, clientY: number) => { x: number; y: number };

/**
 * Creates a client → viewBox coordinate projector for an SVG element. Uses the
 * screen CTM so coordinates stay correct when the SVG is responsively scaled or
 * letterboxed, with a rect/viewBox fallback for environments without CTM
 * support. Create once per interaction burst to keep pointer handlers free of
 * layout reads.
 */
export function createSVGProjector(svg: SVGSVGElement): SVGProjector {
  let inverse: DOMMatrix | null = null;
  try {
    const getScreenCTM = (svg as { getScreenCTM?: () => DOMMatrix | null }).getScreenCTM;
    const ctm = typeof getScreenCTM === "function" ? getScreenCTM.call(svg) : null;
    inverse = ctm ? ctm.inverse() : null;
  } catch {
    inverse = null;
  }

  const bounds = svg.getBoundingClientRect();
  const viewBox = (
    svg as unknown as {
      viewBox?: { baseVal?: { width?: number; height?: number } };
    }
  ).viewBox?.baseVal;
  const viewWidth = viewBox?.width && viewBox.width > 0 ? viewBox.width : bounds.width;
  const viewHeight = viewBox?.height && viewBox.height > 0 ? viewBox.height : bounds.height;
  const scaleX = bounds.width > 0 ? viewWidth / bounds.width : 1;
  const scaleY = bounds.height > 0 ? viewHeight / bounds.height : 1;

  return (clientX, clientY) => {
    if (inverse && typeof DOMPoint !== "undefined") {
      const point = new DOMPoint(clientX, clientY).matrixTransform(inverse);
      return { x: point.x, y: point.y };
    }
    return {
      x: (clientX - bounds.left) * scaleX,
      y: (clientY - bounds.top) * scaleY,
    };
  };
}

export interface ChartDataTableModel {
  columns: string[];
  rows: (string | number)[][];
  /** Number of source data points before accessible-row sampling. */
  totalRows: number;
}

/**
 * Builds the column/row model for the visually hidden accessible data table
 * from normalized points and resolved series. The first column is the category
 * axis; the remaining columns are one per series.
 *
 * Large datasets are sampled down to `maxRows` (first/last preserved) so the
 * hidden mirror never creates tens of thousands of DOM rows.
 */
export function buildChartDataTable(
  normalized: readonly ChartDataPoint[],
  series: readonly { key: string; label: string }[],
  categoryLabel: string,
  maxRows = 200,
  formatValue?: ((value: number) => string | number) | undefined,
): ChartDataTableModel {
  const columns = [categoryLabel, ...series.map((s) => s.label)];
  const totalRows = normalized.length;
  const limit = Math.max(2, Math.floor(maxRows));
  const indices =
    totalRows > limit ? getSampledIndices(totalRows, limit) : normalized.map((_, index) => index);

  const rows = indices.map((index) => {
    const point = normalized[index]!;
    return [
      point.label ?? index + 1,
      ...series.map((s) => {
        const value = toFiniteNumber(point[s.key]);
        return formatValue ? formatValue(value) : value;
      }),
    ];
  });

  return { columns, rows, totalRows };
}
