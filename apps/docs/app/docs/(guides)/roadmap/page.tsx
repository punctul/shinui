import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { Stat } from "@punctul/core/stat";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, CheckCircle2, Clock3, Compass, FlaskConical } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell, StrongCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { SITE_STATS } from "@/content/site-stats";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { SHINUI_VERSION } from "@/lib/site";

export const metadata = buildPageMetadata({
  title: "Roadmap — ShinUI",
  description:
    "ShinUI release status, shipped milestones, current priorities, and candidate next work. Items are candidates, not commitments.",
  path: "/docs/roadmap",
});

const ROADMAP_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "snapshot", label: "Current snapshot" },
  { id: "shipped", label: "Shipped" },
  { id: "now", label: "Now" },
  { id: "next", label: "Next (candidates)" },
  { id: "later", label: "Later" },
];

const SHIPPED = [
  ["Foundation", "Bun workspace, TypeScript 7, headless primitives, OKLCH tokens."],
  ["Core platform", "Modal, Popover, DropdownMenu, Accordion, form controls, and overlays."],
  ["Performance data UI", "VirtualList, VirtualGrid, DataTable, TreeView, InfiniteList."],
  [
    "Chart suite",
    `${SITE_STATS.chartFamilyCount} SVG/Canvas chart families, shared math, accessible data tables.`,
  ],
  ["CLI", "init, add, diff, list, and registry-backed source ejection."],
  [
    "Docs app",
    "Guides, catalogs, component/hook pages, playgrounds, benchmarks, and browser tests.",
  ],
] as const;

const NEXT = [
  "Keep dependency policy and performance metrics current as public entrypoints are added.",
  "Reduce duplication between Line and Area charts without increasing per-subpath cost.",
  "Move static Modal/AlertDialog slots into server files for a small client-JS win.",
  "Refine DataTable sticky columns, resize cleanup, and virtualized row measurement.",
  "Revisit chart interaction reuse for Scatter and Candlestick once a shared 2D closest-point strategy exists.",
] as const;

export default function RoadmapPage() {
  return (
    <DocsPageShell toc={ROADMAP_TOC}>
      <OverviewPage
        eyebrow="Project"
        title="Roadmap"
        breadcrumb="Roadmap"
        breadcrumbHref="/docs"
        description={
          <>
            This is a public, living view of what has shipped and what is being considered. Items
            under Next and Later are candidates, not commitments. Package changelogs remain the
            source of truth for released changes.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              {SHINUI_VERSION}
            </Badge>
            <Badge variant="outline" density="compact">
              pre-1.0
            </Badge>
          </>
        }
      >
        <Alert color="warning" className="mb-xl">
          <AlertTitle>Pre-1.0 status</AlertTitle>
          <AlertDescription>
            <Text variant="muted">
              {SHINUI_VERSION} is a focused release with broad automated coverage, but APIs can
              still change between minor versions. Pin versions and review changelogs before
              upgrading.
            </Text>
          </AlertDescription>
        </Alert>

        <DocSection
          id="snapshot"
          title="Current snapshot"
          description="The inventory is generated from the documentation registry, not hand-maintained."
        >
          <div className="grid grid-cols-2 gap-sm md:grid-cols-4">
            <Stat density="compact">
              <Stat.Label>Components</Stat.Label>
              <Stat.Value>{SITE_STATS.componentCount}</Stat.Value>
            </Stat>
            <Stat density="compact">
              <Stat.Label>Hooks</Stat.Label>
              <Stat.Value>{SITE_STATS.hookCount}</Stat.Value>
            </Stat>
            <Stat density="compact">
              <Stat.Label>Chart families</Stat.Label>
              <Stat.Value>{SITE_STATS.chartFamilyCount}</Stat.Value>
            </Stat>
            <Stat density="compact">
              <Stat.Label>RSC-safe</Stat.Label>
              <Stat.Value>{SITE_STATS.rscComponentCount}</Stat.Value>
            </Stat>
          </div>
        </DocSection>

        <DocSection
          id="shipped"
          title="Shipped"
          description="The foundation is in place; the current focus is stabilization."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Milestone</TableHead>
                <TableHead scope="col">Outcome</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SHIPPED.map(([milestone, outcome]) => (
                <TableRow key={milestone}>
                  <StrongCell>{milestone}</StrongCell>
                  <MutedCell>{outcome}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DocSection>

        <DocSection id="now" title="Now" description="What the project is actively protecting.">
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <FlaskConical size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Stabilize v0.1.x</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Triage regressions and keep the e2e, accessibility, and performance suites green.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <CheckCircle2 size={ICONS.md} aria-hidden="true" className="text-success" />
                  <CardTitle>Keep docs in sync</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Generated registry freshness, claims that match measured data, and a clear
                  learning path.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Clock3 size={ICONS.md} aria-hidden="true" className="text-accent" />
                  <CardTitle>Protect the budget</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Keep the dependency policy and performance metrics honest as the surface grows.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="next"
          title="Next (candidates)"
          description="Reasonable follow-ups already evaluated during hardening."
        >
          <List as="ol" marker="decimal" tone="muted">
            {NEXT.map((item) => (
              <ListItem key={item}>{item}</ListItem>
            ))}
          </List>
        </DocSection>

        <DocSection id="later" title="Later">
          <List marker="none" tone="muted">
            <ListItem>Stabilize public APIs toward a v1.0.0 release.</ListItem>
            <ListItem>
              Add capabilities only when they fit the dependency and performance policy.
            </ListItem>
            <ListItem>Write ADRs for decisions that are expensive to reverse.</ListItem>
          </List>
          <div className="mt-lg flex flex-wrap gap-sm">
            <Button href="/docs/faq" variant="outline" rightSlot={<ArrowRight size={ICONS.sm} />}>
              Read the FAQ
            </Button>
            <Button href="/docs/comparison" variant="ghost" leftSlot={<Compass size={ICONS.sm} />}>
              Compare the tradeoffs
            </Button>
          </div>
          <Text variant="muted" className="mt-md">
            The roadmap is updated when a release or milestone changes. It is not a promise of
            delivery dates.
          </Text>
        </DocSection>

        <GuidePager currentHref="/docs/roadmap" />
      </OverviewPage>
    </DocsPageShell>
  );
}
