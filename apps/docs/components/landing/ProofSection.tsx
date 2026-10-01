import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { Stat } from "@punctul/core/stat";
import { Text } from "@punctul/core/typography";
import { ArrowRight, Gauge, Timer, Zap } from "lucide-react";
import { SITE_STATS } from "@/content/site-stats";

const METRICS = [
  {
    label: "VirtualList",
    value: "100K+",
    help: "rows virtualized in the stress suite",
    icon: <Zap size={14} />,
  },
  {
    label: "DataTable",
    value: "5K",
    help: "virtual rows with sorting and filtering",
    icon: <Gauge size={14} />,
  },
  {
    label: "Chart families",
    value: SITE_STATS.chartFamilyCount,
    help: "SVG and Canvas",
    icon: <Timer size={14} />,
  },
] as const;

export function ProofSection() {
  return (
    <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
      <Card className="h-full">
        <CardHeader>
          <Badge variant="soft" density="compact">
            Performance proof
          </Badge>
          <CardTitle>The data UI is in the library, not in your diff</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            The same primitives power the live benchmarks: 100,000 log rows, a 5,000-row virtual
            table, and interactive SVG charts. These are runtime measurements, not a marketing
            spreadsheet.
          </Text>
          <div className="grid grid-cols-1 gap-sm sm:grid-cols-3">
            {METRICS.map((metric) => (
              <Stat key={metric.label} density="compact">
                <Stat.Label>{metric.label}</Stat.Label>
                <Stat.Value>{metric.value}</Stat.Value>
                <Stat.HelpText>{metric.help}</Stat.HelpText>
              </Stat>
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/benchmarks"
            variant="solid"
            density="compact"
            leftSlot={<Gauge size={14} />}
            rightSlot={<ArrowRight size={14} />}
          >
            Run the stress suite
          </Button>
        </CardFooter>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <Badge variant="outline" density="compact">
            The scale
          </Badge>
          <CardTitle>
            {SITE_STATS.componentCount} components. {SITE_STATS.hookCount} hooks. One system.
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <div className="grid grid-cols-2 gap-sm">
            <Stat density="compact">
              <Stat.Label>Chart families</Stat.Label>
              <Stat.Value>{SITE_STATS.chartFamilyCount}</Stat.Value>
              <Stat.HelpText>SVG and Canvas</Stat.HelpText>
            </Stat>
            <Stat density="compact">
              <Stat.Label>RSC-safe components</Stat.Label>
              <Stat.Value>{SITE_STATS.rscComponentCount}</Stat.Value>
              <Stat.HelpText>no client boundary</Stat.HelpText>
            </Stat>
          </div>
          <Text variant="muted">
            The surface is deliberately broad enough for a dashboard, but every entry is still
            imported through a granular subpath. You never pay for the catalog you do not render.
          </Text>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/architecture"
            variant="ghost"
            density="compact"
            rightSlot={<ArrowRight size={14} />}
          >
            See the architecture
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
