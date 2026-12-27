import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { Sparkline } from "@punctul/core/sparkline";
import { Stat } from "@punctul/core/stat";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, BarChart3, Boxes, Code2 } from "lucide-react";
import { SITE_STATS } from "@/content/site-stats";

const COMPONENT_SAMPLES = [
  "Button",
  "DataTable",
  "VirtualList",
  "Modal",
  "Combobox",
  "DatePicker",
] as const;

const HOOK_SAMPLES = [
  "useVirtualList",
  "useDismiss",
  "useRovingFocus",
  "useForm",
  "usePresence",
  "useMediaQuery",
] as const;

const CHART_SAMPLES = [
  "Line",
  "Bar",
  "Area",
  "Donut",
  "Radar",
  "Sparkline",
  "Treemap",
  "Candlestick",
] as const;

function SampleList({ items }: { items: readonly string[] }) {
  return (
    <List marker="none" orientation="horizontal" className="gap-xs" aria-label="Examples">
      {items.map((item) => (
        <ListItem key={item}>
          <Badge variant="ghost" density="compact">
            {item}
          </Badge>
        </ListItem>
      ))}
    </List>
  );
}

export function EcosystemGrid() {
  return (
    <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-sm">
            <Badge variant="soft" density="compact" leftSlot={<Boxes size={ICONS.xs} />}>
              Components
            </Badge>
            <Text as="span" variant="semibold">
              {SITE_STATS.componentCount}
            </Text>
          </div>
          <CardTitle>The interface layer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            Form controls, overlays, navigation, layout surfaces, and the data UI family — built on
            one token system and accessibility contract.
          </Text>
          <SampleList items={COMPONENT_SAMPLES} />
          <Stat density="compact">
            <Stat.Label>RSC-safe entries</Stat.Label>
            <Stat.Value>{SITE_STATS.rscComponentCount}</Stat.Value>
            <Stat.HelpText>of {SITE_STATS.componentCount} documented components</Stat.HelpText>
          </Stat>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/components"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Browse components
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-sm">
            <Badge variant="soft" density="compact" leftSlot={<Code2 size={ICONS.xs} />}>
              Headless hooks
            </Badge>
            <Text as="span" variant="semibold">
              {SITE_STATS.hookCount}
            </Text>
          </div>
          <CardTitle>The behavior layer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            State, accessibility, performance, sensors, overlays, forms, and motion. Use them with
            ShinUI or with your own markup — no styling runtime attached.
          </Text>
          <SampleList items={HOOK_SAMPLES} />
          <Text as="p" variant="caption">
            Import from <InlineCode>@punctul/primitives/&lt;domain&gt;</InlineCode>
          </Text>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/hooks"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Browse hooks
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-sm">
            <Badge variant="soft" density="compact" leftSlot={<BarChart3 size={ICONS.xs} />}>
              Charts
            </Badge>
            <Text as="span" variant="semibold">
              {SITE_STATS.chartFamilyCount}
            </Text>
          </div>
          <CardTitle>The data layer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            Pure SVG and Canvas chart families with shared math, responsive layout, accessible data
            tables, and CSS-variable theming. No chart runtime.
          </Text>
          <SampleList items={CHART_SAMPLES} />
          <Sparkline
            data={[12, 18, 15, 24, 28, 26, 38, 45, 42, 58, 64, 72]}
            width={260}
            height={44}
            color="primary"
            ariaLabel="Sample ShinUI sparkline"
            className="w-full"
            animate={false}
          />
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/components#charts"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Explore charts
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
