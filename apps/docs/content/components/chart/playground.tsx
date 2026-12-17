"use client";

import {
  ChartGrid,
  ChartLegend,
  type ChartLegendItem,
  ChartReferenceAreas,
  ChartReferenceLines,
  getSampledIndices,
} from "@punctul/core/chart";
import {
  ChartTooltip,
  useChartBrush,
  useChartInteraction,
  useChartLayout,
} from "@punctul/core/chart/interactive";
import { InlineCode } from "@punctul/core/typography";
import { getColorProps } from "@punctul/tokens";
import { useId, useState } from "react";
import { definePlayground } from "@/components/playground/define-playground";

const WIDTH = 560;
const HEIGHT = 240;

const DATA = [
  { time: "00:00", p50: 42, p99: 96 },
  { time: "03:00", p50: 36, p99: 88 },
  { time: "06:00", p50: 28, p99: 71 },
  { time: "09:00", p50: 54, p99: 128 },
  { time: "12:00", p50: 61, p99: 152 },
  { time: "15:00", p50: 58, p99: 141 },
  { time: "18:00", p50: 47, p99: 112 },
  { time: "21:00", p50: 39, p99: 94 },
  { time: "24:00", p50: 33, p99: 82 },
];

const SERIES = [
  { key: "p50", label: "p50 latency", color: "chart-1" },
  { key: "p99", label: "p99 latency", color: "chart-2" },
];

interface ChartPlaygroundProps {
  brushEnabled: boolean;
  showReferenceLine: boolean;
  showReferenceBand: boolean;
  curve: "monotone" | "linear";
}

function EngineChartPreview({
  brushEnabled,
  showReferenceLine,
  showReferenceBand,
  curve,
}: ChartPlaygroundProps) {
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [domain, setDomain] = useState<[number, number] | null>(null);
  const brushHelpId = useId();

  const visibleData = domain ? DATA.slice(domain[0], domain[1] + 1) : DATA;
  const series = SERIES.map((s) => ({ ...s, active: !hidden.has(s.key) }));

  const { normalized, pad, scaleX, scaleY, seriesPaths, gridTicks, minVal, maxVal } =
    useChartLayout(visibleData, WIDTH, HEIGHT, undefined, 500, curve, series, undefined, "time");

  const { tooltip, handleMouseEnter, handleMouseMove, handleMouseLeave } = useChartInteraction({
    normalized,
    scaleX,
    scaleY,
    color: "primary",
    interactive: true,
    series,
    tooltipLabel: "ms",
    pointLabelPrefix: "Sample",
  });

  const brush = useChartBrush({
    enabled: brushEnabled,
    count: normalized.length,
    scaleX,
    pad,
    width: WIDTH,
    height: HEIGHT,
    indexOffset: domain?.[0] ?? 0,
    onBrushChange: setDomain,
  });

  const sampledIndices = getSampledIndices(normalized.length, 6);
  const labelsX = sampledIndices.map((i) => ({
    x: scaleX(i),
    text: normalized[i]?.label ?? i,
  }));

  const legendItems: ChartLegendItem[] = series.map((s) => ({
    key: s.key,
    label: s.label,
    color: s.color,
    active: s.active,
  }));

  const handleToggle = (key: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="w-full" style={{ maxWidth: WIDTH }}>
      <div className="shin-chart-container">
        <ChartLegend
          items={legendItems}
          indicator="line"
          position="top"
          align="end"
          ariaLabel="Latency series legend"
          toggleLabel={(label) => `Toggle ${label} series`}
          onToggle={handleToggle}
        />

        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          width="100%"
          height={HEIGHT}
          className="shin-chart-svg"
          role="img"
          aria-label="Latency chart preview"
          data-brush={brushEnabled ? "true" : undefined}
          tabIndex={brushEnabled ? 0 : undefined}
          aria-describedby={brushEnabled ? brushHelpId : undefined}
          aria-keyshortcuts={
            brushEnabled ? "ArrowLeft ArrowRight Home End Enter Space Escape" : undefined
          }
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onDoubleClick={brushEnabled ? brush.handleDoubleClick : undefined}
          onPointerDown={brush.handlePointerDown}
          onPointerMove={brush.handlePointerMove}
          onPointerUp={brush.handlePointerUp}
          onPointerCancel={brush.handlePointerCancel}
          onKeyDown={brushEnabled ? brush.handleKeyDown : undefined}
        >
          {brushEnabled && (
            <desc id={brushHelpId}>
              Drag to select an index range and zoom the chart. Keyboard: Left and Right Arrow keys
              move the cursor, Shift plus Arrow keys extend the selection, Home and End jump to the
              edges, Enter or Space applies the selection, and Escape clears it.
            </desc>
          )}

          {showReferenceBand && (
            <ChartReferenceAreas
              areas={[{ axis: "y", from: 110, to: 140, label: "Target zone" }]}
              scaleX={scaleX}
              scaleY={scaleY}
              pad={pad}
              width={WIDTH}
              height={HEIGHT}
              indexCount={normalized.length}
              minValue={minVal}
              maxValue={maxVal}
            />
          )}

          <ChartGrid
            width={WIDTH}
            height={HEIGHT}
            pad={pad}
            scaleY={scaleY}
            scaleX={scaleX}
            ticksY={gridTicks}
            linesX={sampledIndices.map((i) => scaleX(i))}
            labelsX={labelsX}
            horizontal
            showLabelsX
            formatTickY={(val) => `${Math.round(val)}`}
          />

          {showReferenceLine && (
            <ChartReferenceLines
              lines={[{ value: 100, label: "SLA 100ms" }]}
              scaleY={scaleY}
              pad={pad}
              width={WIDTH}
              minValue={minVal}
              maxValue={maxVal}
            />
          )}

          {seriesPaths.map((sPath) =>
            sPath.active ? (
              <g
                key={`line-${sPath.key}`}
                {...getColorProps(sPath.color)}
                className="shin-chart-series"
              >
                <path d={sPath.linePath} strokeWidth={2} className="shin-chart-line" />
              </g>
            ) : null,
          )}

          {brush.rect && <rect {...brush.rect} className="shin-chart-brush" />}

          {brush.cursor !== null && (
            <line
              x1={scaleX(brush.cursor)}
              y1={pad.top}
              x2={scaleX(brush.cursor)}
              y2={HEIGHT - pad.bottom}
              className="shin-chart-keyboard-cursor"
            />
          )}
        </svg>

        <ChartTooltip data={tooltip} />
      </div>

      <div className="text-shin-sm text-foreground-muted mt-sm">
        Brush domain: <InlineCode>{domain ? `[${domain[0]}, ${domain[1]}]` : "null"}</InlineCode>
      </div>
    </div>
  );
}

export const Playground = definePlayground<ChartPlaygroundProps>({
  component: "Chart",
  controls: {
    brushEnabled: {
      default: true,
      description: "Enable drag-to-zoom absolute source-index range",
    },
    showReferenceLine: {
      default: true,
      description: "Display SLA threshold target",
    },
    showReferenceBand: {
      default: false,
      description: "Display a shaded target band",
    },
    curve: {
      options: ["monotone", "linear"],
      default: "monotone",
      description: "Spline interpolation curve",
    },
  },
  snippet: (values) => `// Composed from micro-primitives in @punctul/core/chart:
const [domain, setDomain] = useState<[number, number] | null>(null);
const visibleData = domain ? DATA.slice(domain[0], domain[1] + 1) : DATA;
const { normalized, pad, scaleX, scaleY, seriesPaths } = useChartLayout(visibleData, 560, 240, undefined, 500, "${values.curve}", series);
const { tooltip, ...interaction } = useChartInteraction({ normalized, scaleX, scaleY });
const brush = useChartBrush({
  enabled: ${values.brushEnabled},
  count: normalized.length,
  scaleX,
  pad,
  width: 560,
  height: 240,
  indexOffset: domain?.[0] ?? 0,
  onBrushChange: setDomain,
});

return (
  <svg viewBox="0 0 560 240" {...interaction}>
    <ChartGrid scaleY={scaleY} scaleX={scaleX} />${values.showReferenceLine ? '\n    <ChartReferenceLines lines={[{ value: 100, label: "SLA 100ms" }]} />' : ""}${values.showReferenceBand ? '\n    <ChartReferenceAreas areas={[{ axis: "y", from: 110, to: 140, label: "Target zone" }]} />' : ""}
    {seriesPaths.map(p => <path key={p.key} d={p.linePath} stroke={resolveColor(p.color)} />)}
    {brush.rect && <rect {...brush.rect} className="shin-chart-brush" />}
  </svg>
);`,
  render: (values) => (
    <EngineChartPreview
      brushEnabled={values.brushEnabled}
      showReferenceLine={values.showReferenceLine}
      showReferenceBand={values.showReferenceBand}
      curve={values.curve}
    />
  ),
});
