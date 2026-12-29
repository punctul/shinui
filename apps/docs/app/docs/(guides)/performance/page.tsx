import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Gauge, Table2, Timer, Zap } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Performance & data UI — ShinUI",
  description:
    "ShinUI virtualization, data table, chart downsampling, and the live 100k-row stress suite.",
  path: "/docs/performance",
});

const PERFORMANCE_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "model", label: "Performance model" },
  { id: "virtual-list", label: "VirtualList" },
  { id: "data-table", label: "DataTable" },
  { id: "charts", label: "Charts" },
  { id: "benchmarks", label: "Benchmarks" },
  { id: "measure", label: "Measure in your app" },
];

const VIRTUAL_LIST_CODE = `import { VirtualList } from "@punctul/core/virtual-list";

<VirtualList
  data={rows}
  itemHeight={32}
  overscan={6}
  style={{ height: 480 }}
>
  {(row) => <Row key={row.id} row={row} />}
</VirtualList>`;

const DATA_TABLE_CODE = `import { DataTable } from "@punctul/core/table/data";

<DataTable
  data={rows}
  columns={columns}
  getRowId={(row) => row.id}
  enableSorting
  enableFiltering
  virtualized
  virtualHeight={480}
/>`;

export default function PerformancePage() {
  return (
    <DocsPageShell toc={PERFORMANCE_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Performance & data UI"
        breadcrumb="Performance"
        breadcrumbHref="/docs"
        description={
          <>
            Data-dense applications spend their frame budget on lists, tables, and charts. ShinUI
            keeps those primitives in-house so the rendering strategy is explicit instead of hidden
            inside a third-party runtime.
          </>
        }
        actions={
          <>
            <Button
              href="/docs/benchmarks"
              variant="solid"
              startSlot={<Gauge size={ICONS.md} />}
              endSlot={<ArrowRight size={ICONS.md} />}
            >
              Run the live suite
            </Button>
            <Button href="/docs/components" variant="outline">
              Browse data UI
            </Button>
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              100k+ rows
            </Badge>
            <Badge variant="outline" density="compact">
              O(log N) range lookup
            </Badge>
            <Badge variant="outline" density="compact">
              zero chart runtime
            </Badge>
          </>
        }
      >
        <DocSection
          id="model"
          title="Performance model"
          description="The library optimizes the work that actually grows with dataset size."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Zap size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Mount less</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Virtualization keeps the DOM proportional to the viewport, not the dataset. CSS{" "}
                  <InlineCode>content-visibility</InlineCode> adds a second containment boundary.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Timer size={ICONS.md} aria-hidden="true" className="text-accent" />
                  <CardTitle>Compute once</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Range lookup uses prefix sums and binary search. Dynamic measurements are cached
                  through a shared ResizeObserver and committed once per animation frame.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Table2 size={ICONS.md} aria-hidden="true" className="text-success" />
                  <CardTitle>Render fewer nodes</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Charts downsample dense series with LTTB before rendering SVG paths. Data tables
                  can virtualize rows while keeping sticky headers and columns.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="virtual-list"
          title="VirtualList"
          description="The shared engine behind VirtualList, VirtualGrid, InfiniteList, and TreeView."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-md">
              <Text>
                <InlineCode>useVirtualList</InlineCode> computes the visible range from{" "}
                <InlineCode>scrollTop</InlineCode>, row sizes, and an overscan buffer. The component
                renders only those items inside an absolutely positioned track.
              </Text>
              <List marker="none" tone="muted">
                <ListItem>Fixed or dynamically measured item heights.</ListItem>
                <ListItem>Vertical and horizontal orientation.</ListItem>
                <ListItem>
                  Imperative <InlineCode>scrollToIndex</InlineCode>.
                </ListItem>
                <ListItem>Overscan default of 3 items, configurable per list.</ListItem>
                <ListItem>
                  CSS <InlineCode>content-visibility: auto</InlineCode> per item.
                </ListItem>
              </List>
            </div>
            <CodeBlock code={VIRTUAL_LIST_CODE} language="tsx" filename="rows.tsx" />
          </div>
        </DocSection>

        <DocSection
          id="data-table"
          title="DataTable"
          description="Semantic table markup with a client data pipeline layered above it."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[0.9fr_1.1fr]">
            <CodeBlock code={DATA_TABLE_CODE} language="tsx" filename="services-table.tsx" />
            <div className="space-y-md">
              <Text>
                <InlineCode>@punctul/core/table</InlineCode> stays server-safe. The interactive
                layer lives at <InlineCode>@punctul/core/table/data</InlineCode> and exposes{" "}
                <InlineCode>useDataTable</InlineCode> with structured slices for each concern.
              </Text>
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Capability</TableHead>
                    <TableHead scope="col">Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Sorting</TableCell>
                    <MutedCell>Stable, multi-column, never mutates source.</MutedCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Filtering</TableCell>
                    <MutedCell>Debounced global filter pipeline.</MutedCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Columns</TableCell>
                    <MutedCell>Resize, visibility, sticky position.</MutedCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Rows</TableCell>
                    <MutedCell>Selection, expansion, pagination, virtualization.</MutedCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Export</TableCell>
                    <MutedCell>CSV with current pipeline.</MutedCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </DocSection>

        <DocSection
          id="charts"
          title="Charts"
          description="SVG and Canvas primitives with shared math and an in-house chart engine."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <div className="space-y-md">
              <Text>
                The chart family covers Sparkline, Bar, Line, Area, Donut, Radar, RadialBar, Gauge,
                Heatmap, Funnel, Scatter, Candlestick, and Treemap. Static charts render on the
                server; interactive behavior lives in the chart subpaths.
              </Text>
              <List marker="none" tone="muted">
                <ListItem>LTTB downsampling and point caps for dense series.</ListItem>
                <ListItem>Monotone splines, polar coordinates, squarified treemaps.</ListItem>
                <ListItem>Reference lines and shaded reference areas.</ListItem>
                <ListItem>Visually hidden semantic data table by default.</ListItem>
                <ListItem>Token-driven animation with reduced-motion support.</ListItem>
              </List>
            </div>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Gauge size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>When to use which</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>
                    <InlineCode>Sparkline</InlineCode> for a single trend inside a KPI.
                  </ListItem>
                  <ListItem>
                    <InlineCode>LineChart</InlineCode> / <InlineCode>AreaChart</InlineCode> for time
                    series.
                  </ListItem>
                  <ListItem>
                    <InlineCode>BarChart</InlineCode> for categorical comparison.
                  </ListItem>
                  <ListItem>
                    <InlineCode>DonutChart</InlineCode> / <InlineCode>RadialBarChart</InlineCode>{" "}
                    for part-to-whole.
                  </ListItem>
                  <ListItem>
                    <InlineCode>HeatmapChart</InlineCode> for density across two axes.
                  </ListItem>
                  <ListItem>
                    <InlineCode>TreemapChart</InlineCode> for hierarchical composition.
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="benchmarks"
          title="Benchmarks"
          description="The stress suite runs in your browser, not in a screenshot."
        >
          <Text>
            The benchmarks page loads 100,000 log entries in a virtual list, a 5,000-row virtual
            table with inline sparklines, and live SVG charts. Use it to feel the interaction cost
            on your own hardware.
          </Text>
          <div className="mt-md flex flex-wrap gap-sm">
            <Button href="/docs/benchmarks" variant="solid" startSlot={<Gauge size={ICONS.sm} />}>
              Open the stress suite
            </Button>
            <Button href="/docs/components/data-table" variant="outline">
              DataTable playground
            </Button>
            <Button href="/docs/components/virtual-list" variant="ghost">
              VirtualList playground
            </Button>
          </div>
        </DocSection>

        <DocSection
          id="measure"
          title="Measure in your app"
          description="Use the same discipline in production."
        >
          <List marker="none" tone="muted">
            <ListItem>
              Measure long tasks and INP on the interaction that actually feels slow.
            </ListItem>
            <ListItem>Keep row identity stable so measurement caches do not thrash.</ListItem>
            <ListItem>Prefer fixed row heights when the design allows it.</ListItem>
            <ListItem>Downsample chart data before it reaches the render path.</ListItem>
            <ListItem>Verify that only the intended client island shipped JavaScript.</ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/performance" />
      </OverviewPage>
    </DocsPageShell>
  );
}
