import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { IconTile } from "@punctul/core/icon-tile";
import { InlineCode, Text } from "@punctul/core/typography";
import { Gauge, Globe, Package, Server } from "lucide-react";
import type { ReactNode } from "react";
import { SITE_STATS } from "@/content/site-stats";

interface Pillar {
  title: string;
  eyebrow: string;
  description: ReactNode;
  proof: string;
  icon: ReactNode;
  className?: string;
}

const PILLARS: readonly Pillar[] = [
  {
    title: "Server by default",
    eyebrow: "RSC split",
    description: (
      <>
        Static components such as <InlineCode>Button</InlineCode>, <InlineCode>Card</InlineCode>,
        and <InlineCode>Accordion</InlineCode> render as Server Components. Interactivity lives in
        explicit client subpaths like <InlineCode>@punctul/core/button/interactive</InlineCode>.
      </>
    ),
    proof: "0 KB client JS when rendered on the server",
    icon: <Server size={18} />,
    className: "md:col-span-7",
  },
  {
    title: "Web Platform first",
    eyebrow: "No polyfill layer",
    description: (
      <>
        Native <InlineCode>&lt;dialog&gt;</InlineCode>,{" "}
        <InlineCode>&lt;details name&gt;</InlineCode>, and HTML5 constraints do the hard work. The
        only external positioning dependency is <InlineCode>@floating-ui/dom</InlineCode>.
      </>
    ),
    proof: "No Radix · No React Aria · No Zag.js",
    icon: <Globe size={18} />,
    className: "md:col-span-5",
  },
  {
    title: "Performance Data UI",
    eyebrow: "Built for dense screens",
    description: (
      <>
        VirtualList, VirtualGrid, DataTable, TreeView, and {SITE_STATS.chartFamilyCount} chart
        families ship in the library. Sorting, filtering, virtualization, and chart interaction are
        implemented in-house.
      </>
    ),
    proof: "100k+ rows · zero-dependency SVG/Canvas charts",
    icon: <Gauge size={18} />,
    className: "md:col-span-5",
  },
  {
    title: "Own the source",
    eyebrow: "Two distribution models",
    description: (
      <>
        Import granular package subpaths for upstream updates, or eject the source with the CLI.
        Both models consume the same tokens, styles, and component code.
      </>
    ),
    proof: "bun add · bunx shinui add",
    icon: <Package size={18} />,
    className: "md:col-span-7",
  },
];

export function PillarGrid() {
  return (
    <div className="grid grid-cols-1 gap-lg md:grid-cols-12">
      {PILLARS.map((pillar) => (
        <Card key={pillar.title} variant="elevated" density="compact" className={pillar.className}>
          <CardHeader>
            <div className="flex items-center justify-between gap-sm">
              <Badge variant="soft" density="compact">
                {pillar.eyebrow}
              </Badge>
              <IconTile color="primary" aria-hidden="true">
                {pillar.icon}
              </IconTile>
            </div>
            <CardTitle>{pillar.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-md">
            <Text variant="muted">{pillar.description}</Text>
            <Text as="p" variant="caption" color="neutral">
              <strong>{pillar.proof}</strong>
            </Text>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
