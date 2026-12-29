"use client";

import {
  type ElementBounds,
  useIsomorphicLayoutEffect,
  useMeasure,
} from "@punctul/primitives/performance";
import { clamp } from "@punctul/shared/math";
import { cn } from "@punctul/shared/style";
import { getColorProps } from "@punctul/tokens";
import { useCallback, useRef, useState } from "react";
import type { ChartTooltipData } from "../types";

export interface ChartTooltipProps {
  data: ChartTooltipData | null;
}

interface TooltipLayout {
  stage: HTMLElement;
  svg: SVGSVGElement;
  stageRect: ElementBounds;
  ctm: DOMMatrix | null;
  viewWidth: number;
  viewHeight: number;
  key: string;
}

function readLayout(
  stage: HTMLElement,
  svg: SVGSVGElement,
  stageRect: ElementBounds,
  key: string,
): TooltipLayout {
  const viewBox = svg.viewBox?.baseVal;
  const viewWidth = viewBox?.width && viewBox.width > 0 ? viewBox.width : stageRect.width;
  const viewHeight = viewBox?.height && viewBox.height > 0 ? viewBox.height : stageRect.height;

  let ctm: DOMMatrix | null = null;
  try {
    const getScreenCTM = (svg as { getScreenCTM?: () => DOMMatrix | null }).getScreenCTM;
    ctm = typeof getScreenCTM === "function" ? getScreenCTM.call(svg) : null;
  } catch {
    ctm = null;
  }

  return {
    stage,
    svg,
    stageRect,
    ctm,
    viewWidth,
    viewHeight,
    key,
  };
}

const TOOLTIP_PADDING = 8;
const TOOLTIP_GAP = 12;

function projectPoint(
  layout: TooltipLayout,
  x: number,
  y: number,
  size: { width: number; height: number },
): { x: number; y: number } {
  let rawX: number;
  let rawY: number;

  if (layout.ctm && typeof DOMPoint !== "undefined") {
    const point = new DOMPoint(x, y).matrixTransform(layout.ctm);
    rawX = point.x - layout.stageRect.left;
    rawY = point.y - layout.stageRect.top;
  } else {
    // Fallback: uniform viewBox scaling with centered letterboxing.
    const scale = Math.min(
      layout.viewWidth > 0 ? layout.stageRect.width / layout.viewWidth : 1,
      layout.viewHeight > 0 ? layout.stageRect.height / layout.viewHeight : 1,
    );
    rawX = (layout.stageRect.width - layout.viewWidth * scale) / 2 + x * scale;
    rawY = (layout.stageRect.height - layout.viewHeight * scale) / 2 + y * scale;
  }

  // The tooltip is centred horizontally and sits above the point (CSS
  // translate(-50%, -100%)). Clamp it inside the stage and flip below the
  // point when there is no room above, instead of letting it overflow.
  const halfWidth = size.width > 0 ? size.width / 2 : 0;
  const minX = halfWidth + TOOLTIP_PADDING;
  const maxX = layout.stageRect.width - halfWidth - TOOLTIP_PADDING;
  const clampedX = minX > maxX ? layout.stageRect.width / 2 : clamp(rawX, minX, maxX);

  let bottom = rawY - TOOLTIP_GAP;
  if (size.height > 0 && bottom - size.height < TOOLTIP_PADDING) {
    bottom = rawY + TOOLTIP_GAP + size.height;
  }
  if (size.height > 0) {
    bottom = Math.min(bottom, layout.stageRect.height - TOOLTIP_PADDING);
    bottom = Math.max(bottom, size.height + TOOLTIP_PADDING);
  }

  return { x: clampedX, y: bottom };
}

/**
 * ShinUI ChartTooltip.
 * The interaction engine reports coordinates in viewBox units, but the tooltip
 * lives in the CSS-pixel stage. We project viewBox → stage pixels through the
 * SVG's screen CTM so the tooltip stays pinned to its data point even when the
 * SVG is responsively scaled or letterboxed.
 *
 * The stage geometry is measured once per resize, not once per hover index:
 * pointer moves only re-project through the cached matrix, so no layout read
 * happens inside the hover path.
 */
export function ChartTooltip({ data }: ChartTooltipProps) {
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const layoutRef = useRef<TooltipLayout | null>(null);
  const [measureTooltip, tooltipBounds] = useMeasure<HTMLDivElement>();
  const [measureStage, stageBounds] = useMeasure<HTMLElement>();
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const hasData = data !== null;

  const setTooltipRef = useCallback(
    (node: HTMLDivElement | null) => {
      tooltipRef.current = node;
      measureTooltip(node);
    },
    [measureTooltip],
  );

  // Bind the parent stage into the shared measurement primitive. The tooltip
  // node is measured through the ref callback; both observers are owned by
  // `useMeasure`, not by this component.
  useIsomorphicLayoutEffect(() => {
    const stage = tooltipRef.current?.parentElement ?? null;
    measureStage(stage);
  }, [hasData, measureStage]);

  useIsomorphicLayoutEffect(() => {
    if (!hasData) {
      layoutRef.current = null;
      return;
    }
    const invalidate = () => {
      layoutRef.current = null;
    };
    window.addEventListener("scroll", invalidate, { passive: true, capture: true });
    window.addEventListener("resize", invalidate);
    return () => {
      window.removeEventListener("scroll", invalidate, { capture: true });
      window.removeEventListener("resize", invalidate);
    };
  }, [hasData]);

  useIsomorphicLayoutEffect(() => {
    if (!data) {
      setPosition(null);
      return;
    }

    const stage = tooltipRef.current?.parentElement;
    const svg = stage?.querySelector("svg") ?? null;
    if (!stage || !svg) {
      setPosition({ x: data.x, y: data.y });
      return;
    }

    // Reuse cached layout until the stage geometry changes or scroll/resize
    // invalidates it so steady-state pointer sweeps never force a layout read.
    const stageKey = `${stageBounds.width}:${stageBounds.height}:${stageBounds.left}:${stageBounds.top}`;
    let layout = layoutRef.current;
    if (!layout || layout.stage !== stage || layout.svg !== svg || layout.key !== stageKey) {
      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width <= 0) {
        if (typeof ResizeObserver === "undefined") {
          setPosition({ x: data.x, y: data.y });
        } else {
          setPosition(null);
        }
        return;
      }
      layout = readLayout(stage, svg, stageRect, stageKey);
      layoutRef.current = layout;
    }
    setPosition(projectPoint(layout, data.x, data.y, tooltipBounds));
  }, [data, stageBounds, tooltipBounds]);

  const summary = data
    ? [data.title, ...data.items.map((item) => `${item.label}: ${item.value}`)]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <>
      {data && (
        <div
          ref={setTooltipRef}
          role="tooltip"
          className="shin-chart-tooltip"
          data-positioned={position ? "true" : "false"}
          style={{
            ["--shin-tooltip-x" as string]: `${position?.x ?? data.x}px`,
            ["--shin-tooltip-y" as string]: `${position?.y ?? data.y}px`,
          }}
        >
          {data.title && <div className="shin-chart-tooltip-title">{data.title}</div>}
          {data.items.map((item, index) => {
            const showSwatch =
              item.color !== undefined ||
              item.pattern !== undefined ||
              item.dash !== undefined ||
              item.shape !== undefined;
            return (
              <div key={`item-${index}`} className="shin-chart-tooltip-item">
                {showSwatch &&
                  (item.dash !== undefined ? (
                    <svg
                      className="shin-chart-tooltip-badge shin-chart-tooltip-badge-dash"
                      width="14"
                      height="4"
                      viewBox="0 0 14 4"
                      aria-hidden="true"
                      {...getColorProps(item.color)}
                    >
                      <line
                        x1="0"
                        y1="2"
                        x2="14"
                        y2="2"
                        stroke="var(--shin-c)"
                        strokeWidth="2.5"
                        strokeDasharray={item.dash}
                      />
                    </svg>
                  ) : (
                    <span
                      className={cn(
                        "shin-chart-tooltip-badge",
                        item.pattern !== undefined && "shin-chart-pattern",
                      )}
                      data-pattern={item.pattern}
                      data-shape={item.shape}
                      aria-hidden="true"
                      {...getColorProps(item.color)}
                    />
                  ))}
                <span>{item.label}:</span>
                <strong style={{ color: "var(--shin-fg)" }}>{item.value}</strong>
              </div>
            );
          })}
        </div>
      )}

      {/* Announce the hovered/keyboard-selected value to assistive technology. */}
      <div className="shin-sr-text" role="status" aria-live="polite">
        {summary}
      </div>
    </>
  );
}
