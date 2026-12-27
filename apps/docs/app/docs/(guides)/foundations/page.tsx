import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Input } from "@punctul/core/input";
import { Switch } from "@punctul/core/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Heading, InlineCode, Text } from "@punctul/core/typography";
import {
  SHIN_CHART_COLORS,
  SHIN_CHART_DIVERGING,
  SHIN_CHART_SEQUENTIAL,
  SHIN_DURATIONS,
  SHIN_EASINGS,
  SHIN_ELEVATIONS,
  SHIN_MOTIONS,
  SHIN_RADII,
  SHIN_SPACES,
  SHIN_TABLE_ROW_HEIGHTS,
  type ShinDensity,
} from "@punctul/tokens";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Design foundations — ShinUI",
  description:
    "Visual specimens for ShinUI color, typography, spacing, radius, elevation, density, charts, and motion tokens in light and dark themes.",
  path: "/docs/foundations",
});

const FOUNDATIONS_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "color", label: "Color & surfaces" },
  { id: "typography", label: "Typography" },
  { id: "spacing", label: "Spacing" },
  { id: "radius", label: "Radius" },
  { id: "elevation", label: "Elevation" },
  { id: "density", label: "Density" },
  { id: "charts", label: "Data visualization" },
  { id: "motion", label: "Motion" },
];

const SURFACE_TOKENS = [
  "--shin-bg",
  "--shin-surface",
  "--shin-surface-secondary",
  "--shin-surface-elevated",
  "--shin-surface-hover",
  "--shin-surface-selected",
  "--shin-overlay",
] as const;

const TEXT_TOKENS = ["--shin-fg", "--shin-fg-muted", "--shin-fg-subtle"] as const;

const INTENT_TOKENS = [
  "primary",
  "secondary",
  "accent",
  "info",
  "success",
  "warning",
  "danger",
] as const;

const BORDER_TOKENS = ["--shin-border", "--shin-border-control", "--shin-ring"] as const;

const HEADING_SPECIMENS = [
  { size: "display", sample: "Design foundations" },
  { size: "h1", sample: "Theming & tokens" },
  { size: "h2", sample: "Component catalog" },
  { size: "h3", sample: "Card title" },
] as const;

const TEXT_SPECIMENS = [
  {
    variant: "body",
    scale: "body",
    sample: "Body text for paragraphs and primary reading.",
  },
  {
    variant: "lead",
    scale: "2xl",
    sample: "Lead copy introduces a section or page.",
  },
  {
    variant: "muted",
    scale: "md",
    sample: "Muted text supports secondary explanations.",
  },
  {
    variant: "caption",
    scale: "caption",
    sample: "Caption text labels metadata and timestamps.",
  },
  {
    variant: "small",
    scale: "base",
    sample: "Small text covers dense UI labels.",
  },
  {
    variant: "semibold",
    scale: "lg",
    sample: "Semibold text emphasizes inline headings.",
  },
] as const;

const DENSITY_META: readonly { density: ShinDensity; label: string; controlHeight: string }[] = [
  { density: "compact", label: "Compact", controlHeight: "32px control height" },
  { density: "default", label: "Default", controlHeight: "40px control height" },
  { density: "ultra", label: "Ultra", controlHeight: "26px control height" },
];

const SPACE_ENTRIES = Object.entries(SHIN_SPACES).filter(([name]) => name !== "0");
const RADIUS_ENTRIES = Object.entries(SHIN_RADII);
const ELEVATION_ENTRIES = Object.entries(SHIN_ELEVATIONS);
const DURATION_ENTRIES = Object.entries(SHIN_DURATIONS);
const EASING_ENTRIES = Object.entries(SHIN_EASINGS);
const MOTION_ENTRIES = Object.entries(SHIN_MOTIONS);
const PATTERN_IDS = [1, 2, 3, 4] as const;

function ColorThemePanel({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} className="shin-docs-theme-panel">
      <Text as="p" variant="semibold">
        {theme === "light" ? "Light" : "Dark"}
      </Text>

      <div className="space-y-sm">
        <Text as="p" variant="caption" tone="subtle">
          Surfaces
        </Text>
        <div className="grid grid-cols-2 gap-sm">
          {SURFACE_TOKENS.map((token) => (
            <div key={token} className="space-y-2xs">
              <div className="shin-docs-color-tile" style={{ backgroundColor: `var(${token})` }} />
              <InlineCode color="muted">{token}</InlineCode>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-sm">
        <Text as="p" variant="caption" tone="subtle">
          Text
        </Text>
        <div className="space-y-2xs">
          {TEXT_TOKENS.map((token) => (
            <div key={token} className="flex flex-wrap items-baseline justify-between gap-xs">
              <Text as="p" variant="body" style={{ color: `var(${token})` }}>
                The quick brown fox
              </Text>
              <InlineCode color="muted">{token}</InlineCode>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-sm">
        <Text as="p" variant="caption" tone="subtle">
          Intent pairs
        </Text>
        <div className="space-y-xs">
          {INTENT_TOKENS.map((intent) => (
            <div key={intent} className="flex flex-wrap items-center gap-xs">
              <Badge variant="solid" density="compact" color={intent}>
                {intent}
              </Badge>
              <InlineCode color="muted">{`--shin-${intent}`}</InlineCode>
              <InlineCode color="muted">{`--shin-${intent}-fg`}</InlineCode>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-sm">
        <Text as="p" variant="caption" tone="subtle">
          Borders &amp; focus
        </Text>
        <div className="flex flex-wrap gap-md">
          {BORDER_TOKENS.map((token) => (
            <div key={token} className="space-y-2xs">
              <div className="shin-docs-border-tile" style={{ borderColor: `var(${token})` }} />
              <InlineCode color="muted">{token}</InlineCode>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ElevationPanel({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} className="shin-docs-theme-panel">
      <Text as="p" variant="semibold">
        {theme === "light" ? "Light" : "Dark"}
      </Text>
      <div className="grid grid-cols-2 gap-lg">
        {ELEVATION_ENTRIES.map(([level, value]) => (
          <div key={level} className="space-y-2xs">
            <div className="shin-docs-elevation-tile" style={{ boxShadow: value }}>
              <Text as="p" variant="caption" color="muted">
                {`elevation ${level}`}
              </Text>
            </div>
            <InlineCode color="muted">{`--shin-elevation-${level}`}</InlineCode>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FoundationsPage() {
  return (
    <DocsPageShell toc={FOUNDATIONS_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Design foundations"
        breadcrumb="Design foundations"
        breadcrumbHref="/docs"
        description={
          <>
            Visual specimens for the ShinUI design system. Every swatch, scale, and transition on
            this page resolves from <InlineCode>@punctul/tokens</InlineCode> and{" "}
            <InlineCode>--shin-*</InlineCode> custom properties, so light, dark, and density changes
            stay in sync with the library.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Tokens
            </Badge>
            <Badge variant="outline" density="compact">
              Light + dark
            </Badge>
            <Badge variant="outline" density="compact">
              3 densities
            </Badge>
          </>
        }
      >
        <DocSection
          id="color"
          title="Color & surfaces"
          description="The same semantic tokens rendered side by side in nested light and dark theme subtrees. No JavaScript is involved."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <ColorThemePanel theme="light" />
            <ColorThemePanel theme="dark" />
          </div>
          <Text variant="muted" className="mt-sm">
            Contrast pairs are verified by <InlineCode>bun run check:contrast</InlineCode> against
            WCAG AA: 4.5:1 for text and 3:1 for UI boundaries. Override semantic roles, not
            component internals.
          </Text>
        </DocSection>

        <DocSection
          id="typography"
          title="Typography"
          description="Heading and text scales, role aliases, and tabular numerals."
        >
          <div className="space-y-lg">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Headings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-md">
                  {HEADING_SPECIMENS.map((spec) => (
                    <div key={spec.size} className="space-y-2xs">
                      <InlineCode color="muted">{`Heading size="${spec.size}"`}</InlineCode>
                      <Heading level={3} size={spec.size}>
                        {spec.sample}
                      </Heading>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Text variants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-md">
                  {TEXT_SPECIMENS.map((spec) => (
                    <div key={spec.variant} className="space-y-2xs">
                      <div className="flex flex-wrap items-center gap-xs">
                        <InlineCode>{`Text variant="${spec.variant}"`}</InlineCode>
                        <InlineCode color="muted">{`--shin-text-${spec.scale}`}</InlineCode>
                      </div>
                      <Text variant={spec.variant}>{spec.sample}</Text>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card density="compact">
              <CardContent>
                <div className="space-y-md">
                  <div className="space-y-xs">
                    <Text as="p" variant="semibold">
                      Role aliases
                    </Text>
                    <Text variant="muted">
                      Components reference <InlineCode>--shin-text-body</InlineCode> (body),{" "}
                      <InlineCode>--shin-text-label</InlineCode> (labels), and{" "}
                      <InlineCode>--shin-text-caption</InlineCode> (captions) so a brand or density
                      override can remap the scale without touching components.
                    </Text>
                  </div>
                  <div className="space-y-xs">
                    <Text as="p" variant="semibold">
                      Tabular numerals
                    </Text>
                    <div className="shin-numeric">
                      <Text as="p" variant="body">
                        1,234,567.89 · 0.00% · 987,654.32
                      </Text>
                    </div>
                    <Text variant="muted">
                      The <InlineCode>shin-numeric</InlineCode> helper applies{" "}
                      <InlineCode>font-variant-numeric: tabular-nums</InlineCode> so digits align in
                      metrics and numeric table columns.
                    </Text>
                  </div>
                  <div className="space-y-xs">
                    <Text as="p" variant="semibold">
                      Display font
                    </Text>
                    <Text variant="muted">
                      Headings resolve <InlineCode>--shin-font-display</InlineCode>. The library
                      defaults to the system stack; this docs site opts into a Space Grotesk face
                      through <InlineCode>--font-display</InlineCode>.
                    </Text>
                    <Button href="/docs/theming" variant="outline" density="compact">
                      Theming &amp; tokens
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="spacing"
          title="Spacing"
          description="A t-shirt scale on a 4px-ish rem grid, from 2px to 48px."
        >
          <Card density="compact">
            <CardContent>
              <div className="space-y-sm">
                {SPACE_ENTRIES.map(([name, value]) => (
                  <div key={name} className="grid grid-cols-[2.5rem_1fr] items-center gap-sm">
                    <InlineCode>{name}</InlineCode>
                    <div className="flex min-w-0 flex-wrap items-center gap-sm">
                      <div className="shin-docs-spacing-bar" style={{ width: value }} />
                      <InlineCode color="muted">{`--shin-space-${name}`}</InlineCode>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <Text variant="muted" className="mt-sm">
            Density remaps semantic tokens such as control height, padding, and cell spacing; it
            does not scale this base spacing scale ad hoc.
          </Text>
        </DocSection>

        <DocSection
          id="radius"
          title="Radius"
          description="Six radius steps from micro surfaces to pills."
        >
          <div className="grid grid-cols-2 gap-md sm:grid-cols-3">
            {RADIUS_ENTRIES.map(([name, value]) => (
              <div key={name} className="space-y-xs">
                <div className="shin-docs-radius-box" style={{ borderRadius: value }} />
                <InlineCode>{`--shin-radius-${name}`}</InlineCode>
              </div>
            ))}
          </div>
          <Text variant="muted" className="mt-sm">
            Role hints: micro <InlineCode>xs</InlineCode>, chips and kbd <InlineCode>sm</InlineCode>
            , controls <InlineCode>md</InlineCode>, cards and panels <InlineCode>lg</InlineCode>,
            overlays and hero surfaces <InlineCode>xl</InlineCode>, and pills{" "}
            <InlineCode>full</InlineCode>.
          </Text>
        </DocSection>

        <DocSection
          id="elevation"
          title="Elevation"
          description="Four elevation steps in light and dark themes."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <ElevationPanel theme="light" />
            <ElevationPanel theme="dark" />
          </div>
          <Text variant="muted" className="mt-sm">
            Dark elevation pairs a subtle inset top highlight with stronger shadows so raised
            surfaces read against the near-black canvas.
          </Text>
        </DocSection>

        <DocSection
          id="density"
          title="Density"
          description="Compact, default, and ultra render the same controls with explicit density props or an ancestor data-density wrapper."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
            {DENSITY_META.map(({ density, label, controlHeight }) => (
              <Card key={density}>
                <CardHeader>
                  <CardTitle>{label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-sm">
                    <Text variant="caption" color="muted">
                      {`Row height ${SHIN_TABLE_ROW_HEIGHTS[density]}px · ${controlHeight}`}
                    </Text>
                    <div className="flex flex-wrap items-center gap-sm">
                      <Button density={density}>Save</Button>
                      <Badge variant="soft" density={density} color="accent">
                        Live
                      </Badge>
                    </div>
                    <Input
                      density={density}
                      placeholder="Filter rows"
                      aria-label={`Filter rows (${density})`}
                    />
                    <Switch density={density} defaultChecked label="Auto-refresh" />
                    <Table density={density} aria-label={`${density} density sample table`}>
                      <TableHeader>
                        <TableRow>
                          <TableHead scope="col">Region</TableHead>
                          <TableHead scope="col" numeric>
                            Q3
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>EMEA</TableCell>
                          <TableCell numeric>128</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>APAC</TableCell>
                          <TableCell numeric>96</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>AMER</TableCell>
                          <TableCell numeric>214</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Text variant="muted" className="mt-sm">
            Default-density components omit <InlineCode>data-density</InlineCode> when the prop is
            omitted and inherit from the nearest <InlineCode>[data-density]</InlineCode> wrapper or
            the root default; explicit props override the wrapper. Compact-default data components
            (Table, DataTable, VirtualList, InfiniteList, TreeView, Command, CodeBlock,
            DescriptionList, Timeline) keep compact unless passed <InlineCode>density</InlineCode>,
            and portalled overlays need the prop to pick up a wrapper tier.
          </Text>
          <Text variant="muted" className="mt-sm">
            On coarse pointers, interactive controls promote to the 44px touch target automatically.
            Ultra density trades legibility for throughput; reserve it for dense data consoles and
            verify text zoom and touch use before relying on it.
          </Text>
        </DocSection>

        <DocSection
          id="charts"
          title="Data visualization"
          description="CVD-tested categorical, sequential, and diverging palettes with hatch overlays for a second encoding."
        >
          <Card density="compact">
            <CardContent>
              <div className="space-y-lg">
                <div className="space-y-sm">
                  <Text as="p" variant="semibold">
                    Categorical
                  </Text>
                  <div className="grid grid-cols-4 gap-sm sm:grid-cols-8">
                    {SHIN_CHART_COLORS.map((color, index) => (
                      <div key={color} className="space-y-2xs">
                        <div
                          className="shin-docs-chart-swatch"
                          style={{ backgroundColor: color }}
                        />
                        <Text as="p" variant="caption" color="muted" className="text-center">
                          {`chart-${index + 1}`}
                        </Text>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-md md:grid-cols-2">
                  <div className="space-y-sm">
                    <Text as="p" variant="semibold">
                      Sequential
                    </Text>
                    <div className="grid grid-cols-5 gap-2xs">
                      {SHIN_CHART_SEQUENTIAL.map((color, index) => (
                        <div key={color} className="space-y-2xs">
                          <div
                            className="shin-docs-chart-swatch"
                            style={{ backgroundColor: color }}
                          />
                          <Text as="p" variant="caption" color="muted" className="text-center">
                            {`seq-${index + 1}`}
                          </Text>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-sm">
                    <Text as="p" variant="semibold">
                      Diverging
                    </Text>
                    <div className="grid grid-cols-5 gap-2xs">
                      {SHIN_CHART_DIVERGING.map((color, index) => (
                        <div key={color} className="space-y-2xs">
                          <div
                            className="shin-docs-chart-swatch"
                            style={{ backgroundColor: color }}
                          />
                          <Text as="p" variant="caption" color="muted" className="text-center">
                            {`div-${index + 1}`}
                          </Text>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-sm">
                  <Text as="p" variant="semibold">
                    Patterns
                  </Text>
                  <div className="grid grid-cols-2 gap-sm sm:grid-cols-4">
                    {PATTERN_IDS.map((pattern) => (
                      <div key={pattern} className="space-y-2xs">
                        <div
                          className="shin-docs-pattern-tile"
                          style={{ backgroundImage: `var(--shin-chart-pattern-${pattern})` }}
                        />
                        <Text as="p" variant="caption" color="muted" className="text-center">
                          {`pattern-${pattern}`}
                        </Text>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Text variant="muted" className="mt-sm">
            The chart palette is CVD and contrast tested, and stays independent of intent tokens: a
            red series is data, not an error. Pair multi-series charts with labels, legends, or
            patterns and dash as a second, non-color encoding.
          </Text>
        </DocSection>

        <DocSection
          id="motion"
          title="Motion"
          description="Duration, easing, and semantic motion tokens."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Durations</CardTitle>
              </CardHeader>
              <CardContent>
                <Table density="compact" aria-label="Motion duration tokens">
                  <TableHeader>
                    <TableRow>
                      <TableHead scope="col">Token</TableHead>
                      <TableHead scope="col" numeric>
                        Value
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DURATION_ENTRIES.map(([name, value]) => (
                      <TableRow key={name}>
                        <TableCell>
                          <InlineCode>{`--shin-duration-${name}`}</InlineCode>
                        </TableCell>
                        <TableCell numeric>{value}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-lg">
              <Card density="compact">
                <CardHeader>
                  <CardTitle>Easings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-xs">
                    {EASING_ENTRIES.map(([name, value]) => (
                      <div key={name} className="flex flex-wrap items-center gap-xs">
                        <InlineCode>{`--shin-ease-${name}`}</InlineCode>
                        <InlineCode color="muted">{value}</InlineCode>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card density="compact">
                <CardHeader>
                  <CardTitle>Semantic motion</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-sm">
                    {MOTION_ENTRIES.map(([name, value]) => (
                      <div key={name} className="flex flex-wrap items-center gap-xs">
                        <InlineCode>{`--shin-motion-${name}`}</InlineCode>
                        <InlineCode color="muted">{value}</InlineCode>
                      </div>
                    ))}
                    <div className="shin-docs-motion-specimen">
                      <Text as="p" variant="semibold">
                        Hover transition
                      </Text>
                      <Text as="p" variant="caption" color="muted">
                        Uses --shin-motion-hover and elevation tokens.
                      </Text>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          <Text variant="muted" className="mt-sm">
            Under <InlineCode>prefers-reduced-motion: reduce</InlineCode> every duration token
            collapses to 1ms and loops run once, so transition end events still fire while motion
            stops.
          </Text>
        </DocSection>

        <GuidePager currentHref="/docs/foundations" />
      </OverviewPage>
    </DocsPageShell>
  );
}
