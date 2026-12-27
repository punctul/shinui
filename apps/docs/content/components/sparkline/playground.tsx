"use client";

import { Card, CardContent } from "@punctul/core/card";
import { Sparkline } from "@punctul/core/sparkline";
import { Heading, Text } from "@punctul/core/typography";
import { definePlayground } from "@/components/playground/define-playground";

interface SparklinePlaygroundProps {
  fullWidth: boolean;
  animate: boolean;
  showArea: boolean;
  showPoints: boolean;
  curve: "monotone" | "linear";
  color: "primary" | "success" | "accent" | "danger";
  strokeWidth: number;
  width: number;
  height: number;
}

const seriesA = [12, 18, 14, 25, 32, 28, 45, 52, 68];
const seriesB = [55, 48, 52, 42, 38, 30, 24, 20, 16];

export const Playground = definePlayground<SparklinePlaygroundProps>({
  component: "Sparkline",
  controls: {
    fullWidth: {
      default: false,
      description: "Fill the container width; the chart height follows its design ratio",
    },
    animate: {
      default: true,
      description: "Draw the chart in on mount (auto-disabled under prefers-reduced-motion)",
    },
    showArea: {
      default: true,
      description: "Gradient area fill under curve",
    },
    showPoints: {
      default: false,
      description: "Data vertex circles along the line",
    },
    curve: {
      options: ["monotone", "linear"],
      default: "monotone",
      description: "Curve interpolation algorithm",
    },
    color: {
      options: ["primary", "success", "accent", "danger"],
      default: "primary",
      description: "Accent color palette",
    },
    strokeWidth: {
      min: 1,
      max: 4,
      step: 0.5,
      default: 2,
      description: "SVG line thickness in px",
    },
    width: {
      min: 120,
      max: 240,
      step: 10,
      default: 190,
      description: "Viewport width in pixels",
    },
    height: {
      min: 24,
      max: 64,
      step: 4,
      default: 40,
      description: "Viewport height in pixels",
    },
  },
  snippet: (values) => `<Sparkline${values.fullWidth ? "\n  fullWidth" : ""}
  data={[12, 18, 14, 25, 32, 28, 45, 52, 68]}
  width={${values.width}}
  height={${values.height}}
  color="${values.color}"
  strokeWidth={${values.strokeWidth}}
  curve="${values.curve}"${values.showArea ? "\n  showArea" : ""}${values.showPoints ? "\n  showPoints" : ""}
/>`,
  render: (values) => {
    return (
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-md">
        <Card density="compact">
          <CardContent>
            <Text variant="caption" className="mb-2xs">
              Monthly Revenue
            </Text>
            <Heading level={4} size="h4" className="mb-sm">
              $142,500
            </Heading>
            <Sparkline
              fullWidth={values.fullWidth}
              animate={values.animate}
              data={seriesA}
              width={values.width}
              height={values.height}
              color={values.color}
              strokeWidth={values.strokeWidth}
              curve={values.curve}
              showArea={values.showArea}
              showPoints={values.showPoints}
            />
          </CardContent>
        </Card>

        <Card density="compact">
          <CardContent>
            <Text variant="caption" className="mb-2xs">
              Error Rate (5xx)
            </Text>
            <Heading level={4} size="h4" className="mb-sm">
              0.04%
            </Heading>
            <Sparkline
              fullWidth={values.fullWidth}
              animate={values.animate}
              data={seriesB}
              width={values.width}
              height={values.height}
              color={values.color === "primary" ? "success" : values.color}
              strokeWidth={values.strokeWidth}
              curve={values.curve}
              showArea={values.showArea}
              showPoints={values.showPoints}
            />
          </CardContent>
        </Card>
      </div>
    );
  },
});
