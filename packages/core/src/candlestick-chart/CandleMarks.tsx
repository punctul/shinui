import { getColorProps, type ShinColorProp } from "@punctul/tokens";
import { memo } from "react";
import { toFiniteNumber } from "../chart/chart-utils";

interface CandleMarkPoint {
  label: string | number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface CandleMarksProps {
  data: readonly CandleMarkPoint[];
  getCenterX: (index: number) => number;
  candleWidth: number;
  scaleY: (value: number) => number;
  bullishColor: ShinColorProp;
  bearishColor: ShinColorProp;
}

/**
 * Static candle geometry. Hover dimming is CSS-only (`:has(... :hover)`), so a
 * pointer over a long OHLC series does not re-render every wick/body pair.
 */
export const CandleMarks = memo(function CandleMarks({
  data,
  getCenterX,
  candleWidth,
  scaleY,
  bullishColor,
  bearishColor,
}: CandleMarksProps) {
  return (
    <>
      {data.map((d, i) => {
        const cx = getCenterX(i);
        const x = cx - candleWidth / 2;
        const open = toFiniteNumber(d.open);
        const close = toFiniteNumber(d.close);
        const high = toFiniteNumber(d.high);
        const low = toFiniteNumber(d.low);
        const isBull = close >= open;
        const candleColor = isBull ? bullishColor : bearishColor;

        const wickTop = scaleY(high);
        const wickBottom = scaleY(low);

        const bodyTop = scaleY(Math.max(open, close));
        const bodyBottom = scaleY(Math.min(open, close));
        const bodyHeight = Math.max(2, bodyBottom - bodyTop);

        return (
          <g
            key={`candle-${d.label}-${i}`}
            className="shin-candlestick-chart-candle"
            data-direction={isBull ? "bull" : "bear"}
            style={{
              ["--shin-stagger" as string]: String(Math.min(i, 24)),
            }}
          >
            <line
              x1={cx}
              y1={wickTop}
              x2={cx}
              y2={wickBottom}
              className="shin-candlestick-chart-wick"
              {...getColorProps(candleColor)}
            />

            <rect
              x={x}
              y={bodyTop}
              width={candleWidth}
              height={bodyHeight}
              rx={1}
              className="shin-candlestick-chart-body"
              {...getColorProps(candleColor)}
            />
          </g>
        );
      })}
    </>
  );
});
