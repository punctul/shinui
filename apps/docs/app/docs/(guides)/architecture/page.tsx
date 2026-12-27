import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Boxes, Layers, ShieldCheck, Terminal } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { STYLES_IMPORT } from "@/content/snippets";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Architecture — ShinUI",
  description:
    "ShinUI package boundaries, RSC/client entrypoint split, dependency policy, data UI engines, styling pipeline, and distribution model.",
  path: "/docs/architecture",
});

const ARCHITECTURE_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "packages", label: "Package boundaries" },
  { id: "entrypoints", label: "Entrypoint split" },
  { id: "rsc", label: "RSC rendering model" },
  { id: "dependencies", label: "Dependency policy" },
  { id: "data-ui", label: "Data UI engines" },
  { id: "styling", label: "Styling pipeline" },
  { id: "distribution", label: "Distribution & build" },
  { id: "non-goals", label: "Non-goals" },
];

const PACKAGES = [
  ["@punctul/core", "Styled components, chart engines, data UI, and co-located component hooks."],
  [
    "@punctul/primitives",
    "Headless state, a11y, performance, sensors, overlay, form, and motion hooks.",
  ],
  ["@punctul/shared", "Pure utilities: class merging, math, date, DOM, and keyboard constants."],
  [
    "@punctul/tokens",
    "OKLCH design tokens, density scales, dark mode, and the Tailwind v4 bridge.",
  ],
  ["shinui", "Registry-backed CLI for source ejection (init, add, diff, list)."],
  ["apps/docs", "Public documentation, playgrounds, benchmarks, and this site."],
] as const;

const ENTRYPOINTS = [
  ["@punctul/core/button", "Server-safe", "Native button/anchor with formAction support."],
  ["@punctul/core/button/interactive", "Client", "Ripple, pending, and loading behavior."],
  ["@punctul/core/table", "Server-safe", "Semantic table primitives."],
  ["@punctul/core/list", "Server-safe", "Semantic content lists (List / ListItem)."],
  [
    "@punctul/core/virtual-list",
    "Client",
    "VirtualList, InfiniteList, and VirtualGrid virtualization.",
  ],
  [
    "@punctul/core/table/data",
    "Client",
    "Sorting, filtering, selection, pagination, virtualization.",
  ],
  ["@punctul/core/chart", "Server-safe", "Chart primitives and layout engine."],
  [
    "@punctul/core/chart/interactive",
    "Client",
    "Hover, crosshair, tooltip, brush, and legend interaction.",
  ],
  ["@punctul/core/select/native", "Server-safe", "Native select wrapper."],
  ["@punctul/core/nav", "Server-safe", "Navigation landmarks, sections, labels, and anchors."],
  ["@punctul/core/nav/interactive", "Client", "Router-driven active links."],
] as const;

const BOUNDARY_CODE = `// app/dashboard/page.tsx — Server Component
import { Button } from "@punctul/core/button";
import { DataTable } from "@punctul/core/table/data";

export default function DashboardPage() {
  return (
    <>
      <Button>Export</Button>
      <DataTable data={rows} columns={columns} />
    </>
  );
}`;

const CLIENT_CODE = `"use client";

import { Modal, ModalContent, ModalTitle } from "@punctul/core/modal";

export function EditDialog({ open }: { open: boolean }) {
  return (
    <Modal open={open}>
      <ModalContent>
        <ModalTitle>Edit record</ModalTitle>
      </ModalContent>
    </Modal>
  );
}`;

export default function ArchitecturePage() {
  return (
    <DocsPageShell toc={ARCHITECTURE_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Architecture"
        breadcrumb="Architecture"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI is a small set of packages with a strict boundary between server-safe
            presentation and opt-in client interactivity. The boundary is expressed through subpath
            exports, not through runtime configuration.
          </>
        }
        actions={
          <>
            <Badge variant="soft" density="compact">
              RSC-safe
            </Badge>
            <Badge variant="outline" density="compact">
              @floating-ui/dom positioning
            </Badge>
          </>
        }
      >
        <DocSection
          id="packages"
          title="Package boundaries"
          description="Each package owns one kind of decision."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Package</TableHead>
                <TableHead scope="col">Responsibility</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {PACKAGES.map(([name, responsibility]) => (
                <TableRow key={name}>
                  <TableCell>
                    <InlineCode>{name}</InlineCode>
                  </TableCell>
                  <MutedCell>{responsibility}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text variant="muted" className="mt-sm">
            Internal packages are imported through primary subpaths, never through proxy barrels.
            This keeps tree-shaking predictable and prevents circular dependencies.
          </Text>
        </DocSection>

        <DocSection
          id="entrypoints"
          title="Entrypoint split"
          description="A server component never pulls a client bundle just because it lives in the same package."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Entrypoint</TableHead>
                <TableHead scope="col">Boundary</TableHead>
                <TableHead scope="col">Purpose</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ENTRYPOINTS.map(([entry, boundary, purpose]) => (
                <TableRow key={entry}>
                  <TableCell>
                    <InlineCode>{entry}</InlineCode>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={boundary === "Client" ? "outline" : "soft"}
                      density="compact"
                      color={boundary === "Client" ? "warning" : "success"}
                    >
                      {boundary}
                    </Badge>
                  </TableCell>
                  <MutedCell>{purpose}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text variant="muted" className="mt-sm">
            Individual chart components are also exported as their own subpaths (
            <InlineCode>line-chart</InlineCode>, <InlineCode>bar-chart</InlineCode>,{" "}
            <InlineCode>sparkline</InlineCode>, and the specialized families). The matrix above is
            representative rather than exhaustive.
          </Text>
        </DocSection>

        <DocSection
          id="rsc"
          title="RSC rendering model"
          description="The server/client boundary is an API decision, not a runtime flag."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <CodeBlock code={BOUNDARY_CODE} language="tsx" filename="app/dashboard/page.tsx" />
            <CodeBlock code={CLIENT_CODE} language="tsx" filename="components/edit-dialog.tsx" />
          </div>
          <Alert color="accent" className="mt-md">
            <AlertTitle>One interaction should not make the page client-only</AlertTitle>
            <AlertDescription>
              <Text variant="muted">
                If a dashboard needs a dialog, keep the page as a Server Component and mount the
                dialog as a client island. The parent does not need{" "}
                <InlineCode>&quot;use client&quot;</InlineCode> just to import an interactive child.
              </Text>
            </AlertDescription>
          </Alert>
        </DocSection>

        <DocSection
          id="dependencies"
          title="Dependency policy"
          description="A small runtime is a feature, not an accident."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <ShieldCheck size={ICONS.md} aria-hidden="true" className="text-success" />
                  <CardTitle>Allowed runtime dependencies</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>
                    <InlineCode>@floating-ui/dom</InlineCode> — collision-aware anchored
                    positioning.
                  </ListItem>
                  <ListItem>
                    <InlineCode>clsx</InlineCode> — conditional class joining in{" "}
                    <InlineCode>@punctul/shared/style</InlineCode>.
                  </ListItem>
                  <ListItem>React and React DOM as peer dependencies.</ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Boxes size={ICONS.md} aria-hidden="true" className="text-danger" />
                  <CardTitle>Explicitly excluded</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>Radix Primitives, React Aria, and Zag.js.</ListItem>
                  <ListItem>Recharts, Chart.js, and D3 full bundles.</ListItem>
                  <ListItem>TanStack Table and other data-grid runtimes.</ListItem>
                  <ListItem>CSS-in-JS runtimes and animation engines.</ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="data-ui"
          title="Data UI engines"
          description="The performance primitives are built in-house so the dependency policy holds."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Virtualization</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  <InlineCode>useVirtualList</InlineCode> computes the visible range with an O(log
                  N) lookup, caches dynamic measurements through one shared ResizeObserver, and
                  coalesces commits per animation frame.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Data table</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Semantic table markup plus <InlineCode>useDataTable</InlineCode>: stable sorting,
                  filtering, selection, column resizing/visibility, pagination, expansion, CSV
                  export, and optional row virtualization.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Charts</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Pure SVG/Canvas families with shared linear scales, LTTB downsampling, monotone
                  splines, polar coordinates, and squarified treemaps. No chart runtime.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="styling"
          title="Styling pipeline"
          description="Tokens are the contract; component CSS is the consumer."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_1.2fr] lg:items-start">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Layers size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Three layers</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List as="ol" marker="decimal" tone="muted">
                  <ListItem>Primitive tokens: raw OKLCH palettes.</ListItem>
                  <ListItem>Semantic tokens: surface, foreground, intent roles.</ListItem>
                  <ListItem>Domain tokens: density, data table, charts, motion, layers.</ListItem>
                </List>
              </CardContent>
            </Card>
            <CodeBlock
              code={`${STYLES_IMPORT}\n\n/* optional Tailwind v4 bridge */\n@import "@punctul/tokens/tailwind.css";`}
              language="css"
              filename="styles.css"
            />
          </div>
        </DocSection>

        <DocSection
          id="distribution"
          title="Distribution & build"
          description="One source tree, two consumption models."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Boxes size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Package subpaths</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Built ESM/CJS output with types per subpath. Bundlers tree-shake unused exports;
                  updates arrive through the package manager.
                </Text>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Terminal size={ICONS.md} aria-hidden="true" className="text-accent" />
                  <CardTitle>Source ejection</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  The CLI copies the registry entry, dependencies, tokens, and shared styles into
                  your project. The ejected source becomes your code.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="non-goals"
          title="Non-goals"
          description="A clear non-goal is as important as a feature."
        >
          <List marker="none" tone="muted">
            <ListItem>No React 18 support.</ListItem>
            <ListItem>No CSS-in-JS runtime.</ListItem>
            <ListItem>No monolithic chart, table, or primitive dependency.</ListItem>
            <ListItem>No attempt to be a full enterprise suite or a page-builder catalog.</ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/architecture" />
      </OverviewPage>
    </DocsPageShell>
  );
}
