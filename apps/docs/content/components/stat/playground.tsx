"use client";

import { Sparkline } from "@punctul/core/sparkline";
import { Stat } from "@punctul/core/stat";
import type { ShinColorProp } from "@punctul/tokens";
import { definePlayground } from "@/components/playground/define-playground";

interface StatPlaygroundProps {
  density: "compact" | "default" | "ultra";
  color: string;
  trendColor: string;
  label: string;
  value: string;
  unit: string;
  trend: "up" | "down" | "neutral";
  trendValue: string;
  helpText: string;
  showSparkline: boolean;
  customTrendIcon: boolean;
}

export const Playground = definePlayground<StatPlaygroundProps>({
  component: "Stat",
  controls: {
    density: {
      options: ["compact", "default", "ultra"],
      default: "default",
    },
    color: {
      kind: "color",
      default: "default",
      options: ["default", "primary", "accent", "success", "danger"],
      description: "Stat root accent color token",
    },
    trendColor: {
      kind: "color",
      default: "default",
      options: ["default", "success", "danger", "warning", "accent"],
    },
    label: {
      default: "Total Revenue (MRR)",
    },
    value: {
      default: "128,450",
    },
    unit: {
      default: "USD",
    },
    trend: {
      options: ["up", "down", "neutral"],
      default: "up",
    },
    trendValue: {
      default: "+22.4%",
    },
    helpText: {
      default: "+$18,200 vs previous month",
    },
    showSparkline: {
      default: true,
    },
    customTrendIcon: {
      demo: true,
      default: false,
      description: "Replace the default trend arrow with a custom icon",
    },
  },
  snippet: (values) => {
    const trendColorAttr =
      values.trendColor && values.trendColor !== "default" ? ` color="${values.trendColor}"` : "";
    const trendGlyph = values.trend === "up" ? "↗" : values.trend === "down" ? "↘" : "→";
    const customIconAttr = values.customTrendIcon
      ? `\n      icon={<span aria-hidden="true">${trendGlyph}</span>}`
      : "";
    return `<Stat density="${values.density}"${values.color !== "default" ? ` color="${values.color}"` : ""}>\n  <Stat.Label>${values.label}</Stat.Label>\n  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>\n    <Stat.Value unit="${values.unit}">${values.value}</Stat.Value>\n    <Stat.Trend trend="${values.trend}" value="${values.trendValue}"${trendColorAttr}${customIconAttr} />\n  </div>\n  <Stat.HelpText>${values.helpText}</Stat.HelpText>${
      values.showSparkline
        ? '\n  <Stat.Chart>\n    <Sparkline data={[10, 15, 22, 28, 38, 52]} height={36} color="primary" />\n  </Stat.Chart>'
        : ""
    }\n</Stat>`;
  },
  render: (values) => {
    const trendGlyph = values.trend === "up" ? "↗" : values.trend === "down" ? "↘" : "→";
    return (
      <Stat
        density={values.density}
        color={values.color === "default" ? undefined : (values.color as ShinColorProp)}
      >
        <Stat.Label>{values.label}</Stat.Label>
        <div className="flex justify-between items-baseline">
          <Stat.Value {...(values.unit.length > 0 ? { unit: values.unit } : {})}>
            {values.value}
          </Stat.Value>
          <Stat.Trend
            trend={values.trend}
            value={values.trendValue}
            color={
              values.trendColor === "default" ? undefined : (values.trendColor as ShinColorProp)
            }
            {...(values.customTrendIcon
              ? { icon: <span aria-hidden="true">{trendGlyph}</span> }
              : {})}
          />
        </div>
        {values.helpText.length > 0 && <Stat.HelpText>{values.helpText}</Stat.HelpText>}
        {values.showSparkline && (
          <Stat.Chart>
            <Sparkline data={[10, 15, 12, 22, 28, 24, 38, 45, 52]} height={36} color="primary" />
          </Stat.Chart>
        )}
      </Stat>
    );
  },
});
