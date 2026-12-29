import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@punctul/core/tabs";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Moon, Palette, SlidersHorizontal, Sun } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { STYLES_IMPORT, TAILWIND_IMPORT } from "@/content/snippets";
import { buildPresetCss, getPresetSwatches, THEME_PRESETS } from "@/content/theme-presets";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Theming & tokens — ShinUI",
  description:
    "ShinUI's three-tier token architecture, OKLCH palette, dark mode, density scales, chart colors, and Tailwind v4 bridge.",
  path: "/docs/theming",
});

const THEMING_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "model", label: "Token model" },
  { id: "setup", label: "Setup" },
  { id: "dark-mode", label: "Dark mode" },
  { id: "density", label: "Density scales" },
  { id: "presets", label: "Theme presets" },
  { id: "charts", label: "Chart palette" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "typography", label: "Display font" },
  { id: "overrides", label: "Overrides & anti-patterns" },
];

const DARK_CODE = `/* the docs app uses a class-based theme */
<html class="dark">
  <body>...</body>
</html>`;

const OVERRIDE_CODE = `:root {
  --shin-primary: oklch(0.52 0.2 262);
  --shin-primary-fg: oklch(0.99 0 0);
  --shin-primary-hover: oklch(0.47 0.19 262);
  --shin-primary-active: oklch(0.42 0.17 262);
  --shin-accent: oklch(0.52 0.22 322);
  --shin-ring: oklch(0.45 0.2 262);
  --shin-info: oklch(0.51 0.13 225);
}

.dark,
[data-theme="dark"] {
  --shin-primary: oklch(0.68 0.185 261);
  --shin-primary-fg: oklch(0.12 0.01 260);
  --shin-primary-hover: oklch(0.74 0.17 261);
  --shin-primary-active: oklch(0.8 0.14 261);
  --shin-accent: oklch(0.68 0.18 322);
  --shin-ring: oklch(0.74 0.17 261);
  --shin-info: oklch(0.72 0.12 225);
}`;

const DISPLAY_FONT_CODE = `:root {
  --shin-font-display: var(--font-display), var(--shin-font-sans);
}`;

const DENSITY_SCOPE_CODE = `<div data-density="compact">
  <Button>Save</Button>
  <Input placeholder="Filter rows" />
  <Badge>Live</Badge>
</div>`;

const DENSITY_ROWS = [
  ["compact", "32px control height", "Recommended default for dashboards and data apps"],
  ["default", "40px control height", "Comfortable product UI, forms, marketing surfaces"],
  ["ultra", "26px control height", "Dense data consoles (coarse pointers auto-promote to 44px)"],
] as const;

export default function ThemingPage() {
  return (
    <DocsPageShell toc={THEMING_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Theming & tokens"
        breadcrumb="Theming & tokens"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI has no CSS-in-JS runtime and no theme provider. Colors, spacing, density, chart
            palettes, and motion are CSS custom properties; a theme is a set of token values.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              OKLCH
            </Badge>
            <Badge variant="outline" density="compact">
              3-tier tokens
            </Badge>
            <Badge variant="outline" density="compact">
              light + dark
            </Badge>
            <Badge variant="outline" density="compact">
              3 density scales
            </Badge>
          </>
        }
      >
        <DocSection
          id="model"
          title="Token model"
          description="Primitive values feed semantic intent, which feeds domain-specific scales."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_1.2fr] lg:items-start">
            <div className="space-y-md">
              <Text>
                The three tiers keep raw color values out of components. A component asks for{" "}
                <InlineCode>--shin-primary</InlineCode>, not a specific OKLCH hue; the theme decides
                what that role means.
              </Text>
              <List as="ol" marker="decimal" tone="muted">
                <ListItem>Primitive tokens: raw OKLCH palettes.</ListItem>
                <ListItem>Semantic tokens: surface, foreground, intent roles, borders.</ListItem>
                <ListItem>
                  Domain tokens: density, data table, chart palette, motion, and layer scale.
                </ListItem>
              </List>
            </div>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Palette size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Token examples</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-xs sm:grid-cols-2">
                  {[
                    "--shin-bg",
                    "--shin-surface",
                    "--shin-surface-selected",
                    "--shin-fg",
                    "--shin-primary",
                    "--shin-primary-active",
                    "--shin-accent",
                    "--shin-info",
                    "--shin-danger-text",
                    "--shin-inverse-surface",
                    "--shin-ring",
                    "--shin-focus-color",
                    "--shin-elevation-2",
                    "--shin-chart-1",
                    "--shin-chart-seq-3",
                    "--shin-space-md",
                  ].map((token) => (
                    <InlineCode key={token} color="muted">
                      {token}
                    </InlineCode>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="setup"
          title="Setup"
          description="Import tokens once, then the component stylesheet."
        >
          <CodeBlock code={STYLES_IMPORT} language="css" filename="app/globals.css" />
          <Text variant="muted" className="mt-sm">
            If you already use Tailwind v4, use the bridge described below instead of copying token
            values into a Tailwind config.
          </Text>
        </DocSection>

        <DocSection
          id="dark-mode"
          title="Dark mode"
          description="A theme switch changes token values through a class; components do not re-render."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <div className="space-y-md">
              <Text>
                The token stylesheet declares light values under <InlineCode>:root</InlineCode> /{" "}
                <InlineCode>[data-theme=&quot;light&quot;]</InlineCode> and dark values under{" "}
                <InlineCode>.dark</InlineCode> /{" "}
                <InlineCode>[data-theme=&quot;dark&quot;]</InlineCode>, so nested subtrees can flip
                themes cleanly. Theme switching is CSS only; no component reads a color mode
                context.
              </Text>
              <div className="flex flex-wrap gap-sm">
                <Badge variant="soft" density="compact" startSlot={<Sun size={ICONS.xs} />}>
                  :root
                </Badge>
                <Badge variant="outline" density="compact" startSlot={<Moon size={ICONS.xs} />}>
                  .dark
                </Badge>
              </div>
            </div>
            <CodeBlock code={DARK_CODE} language="html" filename="layout.tsx" />
          </div>
        </DocSection>

        <DocSection
          id="density"
          title="Density scales"
          description="Exactly three scales — no arbitrary comfortable mode."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Density</TableHead>
                <TableHead scope="col">Control height</TableHead>
                <TableHead scope="col">Typical use</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DENSITY_ROWS.map(([density, height, use]) => (
                <TableRow key={density}>
                  <TableCell>
                    <InlineCode>{density}</InlineCode>
                  </TableCell>
                  <MutedCell>{height}</MutedCell>
                  <MutedCell>{use}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text variant="muted" className="mt-sm">
            Density remaps semantic spacing tokens such as control height, table cell padding, and
            panel padding. It does not scale font sizes ad hoc. Use{" "}
            <InlineCode>density=&quot;compact&quot;</InlineCode> as the default in data-dense apps;
            on coarse pointers interactive controls promote to the 44px touch target automatically.
          </Text>
          <div className="mt-md space-y-md">
            <Text>
              Wrap a region in <InlineCode>data-density=&quot;compact&quot;</InlineCode> (or{" "}
              <InlineCode>ultra</InlineCode>) to cascade density to every default-density component
              inside without prop drilling. Components that receive an explicit{" "}
              <InlineCode>density</InlineCode> prop emit their own attribute and override the
              wrapper:
            </Text>
            <CodeBlock code={DENSITY_SCOPE_CODE} language="tsx" filename="density-scope.tsx" />
            <Text variant="muted">
              Compact-default data components (Table, DataTable, VirtualList, InfiniteList,
              TreeView, Command, CodeBlock, DescriptionList, Timeline) keep their compact default
              attribute inside a wrapper; pass <InlineCode>density</InlineCode> explicitly on them
              to override it. Portalled overlays (Popover, DropdownMenu, Menubar menus, Select,
              Combobox, ContextMenu, Tooltip, HoverCard, and the DatePicker / RangeDatePicker /
              DateTimePicker popups) resolve the nearest <InlineCode>data-density</InlineCode>{" "}
              ancestor of their trigger when they open, so wrapper density reaches them too; an
              explicit <InlineCode>density</InlineCode> prop still wins. Overlays without a trigger
              anchor (and the opt-in <InlineCode>Toaster portal</InlineCode> surface) fall back to
              the <InlineCode>:root</InlineCode> default. Native{" "}
              <InlineCode>&lt;dialog&gt;</InlineCode> modals render in place and inherit the wrapper
              directly.
            </Text>
          </div>
        </DocSection>

        <DocSection
          id="presets"
          title="Theme presets"
          description="Five official starting points built from the same OKLCH formulas as Theme Studio."
        >
          <Card>
            <CardContent>
              <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-5">
                {THEME_PRESETS.map((preset) => {
                  const swatches = getPresetSwatches(preset);
                  return (
                    <div key={preset.id} className="space-y-xs">
                      <div className="flex items-center gap-2xs" aria-hidden="true">
                        <div
                          className="shin-docs-theme-swatch"
                          style={{ backgroundColor: swatches.light.primary }}
                        />
                        <div
                          className="shin-docs-theme-swatch"
                          style={{ backgroundColor: swatches.light.accent }}
                        />
                        <div
                          className="shin-docs-theme-swatch"
                          style={{ backgroundColor: swatches.dark.primary }}
                        />
                        <div
                          className="shin-docs-theme-swatch"
                          style={{ backgroundColor: swatches.dark.accent }}
                        />
                      </div>
                      <Text as="p" variant="semibold">
                        {preset.name}
                      </Text>
                      <Text as="p" variant="caption" color="muted">
                        {preset.description}
                      </Text>
                    </div>
                  );
                })}
              </div>
              <Text variant="caption" color="muted" className="mt-sm">
                Swatches per preset: light primary, light accent, dark primary, dark accent.
              </Text>
            </CardContent>
          </Card>
          <Tabs
            defaultValue={THEME_PRESETS[0].id}
            variant="line"
            density="compact"
            className="mt-lg"
          >
            <TabsList>
              {THEME_PRESETS.map((preset) => (
                <TabsTrigger key={preset.id} value={preset.id}>
                  {preset.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {THEME_PRESETS.map((preset) => (
              <TabsContent key={preset.id} value={preset.id}>
                <CodeBlock
                  code={buildPresetCss(preset)}
                  language="css"
                  filename="tokens.css"
                  density="compact"
                />
              </TabsContent>
            ))}
          </Tabs>
          <div className="mt-md flex flex-wrap items-center gap-sm">
            <Text variant="muted">Tune any preset live and copy the Tailwind v4 bridge too.</Text>
            <Button href="/docs/theme-studio" variant="outline" density="compact">
              Open Theme Studio
            </Button>
          </div>
        </DocSection>

        <DocSection
          id="charts"
          title="Chart palette"
          description="CVD-checked categorical colors, sequential/diverging ramps, and hatch overlays that adapt to light and dark without JavaScript redraw."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <div className="space-y-md">
              <Text>
                <InlineCode>--shin-chart-1</InlineCode> through{" "}
                <InlineCode>--shin-chart-8</InlineCode> are independent of intent tokens: a red
                series is data, not an error. Hover, pressed, and auto-contrast fills stay WCAG AA
                in both themes.
              </Text>
              <List marker="none" tone="muted">
                <ListItem>1 Blue · 2 Amber · 3 Crimson · 4 Cyan.</ListItem>
                <ListItem>5 Bronze · 6 Rose · 7 Violet · 8 Clay.</ListItem>
                <ListItem>
                  <InlineCode>--shin-chart-seq-1…5</InlineCode> for sequential scales (heatmaps);{" "}
                  <InlineCode>--shin-chart-div-1…5</InlineCode> for diverging scales.
                </ListItem>
                <ListItem>
                  <InlineCode>--shin-chart-cell-outline</InlineCode> keeps low heatmap cells
                  visible.
                </ListItem>
                <ListItem>
                  Pass <InlineCode>pattern</InlineCode> (1-4) or <InlineCode>dash</InlineCode> on
                  chart series, donut segments, or treemap items for a second, non-color encoding
                  (Line, Area, Bar, Donut, Treemap); legend swatches mirror it automatically.
                </ListItem>
              </List>
            </div>
            <Card>
              <CardContent>
                <div className="grid grid-cols-4 gap-sm">
                  {Array.from({ length: 8 }, (_, index) => (
                    <div key={index} className="space-y-2xs">
                      <div
                        className="shin-docs-chart-swatch"
                        style={{ backgroundColor: `var(--shin-chart-${index + 1})` }}
                      />
                      <Text as="p" variant="caption" className="text-center">
                        {index + 1}
                      </Text>
                    </div>
                  ))}
                </div>
                <div className="mt-md grid grid-cols-5 gap-2xs">
                  {Array.from({ length: 5 }, (_, index) => (
                    <div
                      key={index}
                      className="shin-docs-chart-swatch"
                      style={{ backgroundColor: `var(--shin-chart-seq-${index + 1})` }}
                    />
                  ))}
                </div>
                <Text as="p" variant="caption" className="mt-sm text-center">
                  Categorical palette and sequential ramp, shared by every chart family.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="tailwind"
          title="Tailwind v4 bridge"
          description="Optional: map tokens to namespaced Tailwind utilities."
        >
          <CodeBlock code={TAILWIND_IMPORT} language="css" filename="app/globals.css" />
          <Text variant="muted" className="mt-sm">
            The bridge exposes utilities such as <InlineCode>bg-surface</InlineCode>,{" "}
            <InlineCode>text-foreground-muted</InlineCode>, and <InlineCode>max-w-page</InlineCode>.
            Typography utilities are namespaced as <InlineCode>text-shin-*</InlineCode> so they do
            not collide with Tailwind&apos;s default scale.
          </Text>
        </DocSection>

        <DocSection
          id="typography"
          title="Display font"
          description="Plug in a brand display face without touching components."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <div className="space-y-md">
              <Text>
                ShinUI ships no webfont — headings use the system stack by default. Point{" "}
                <InlineCode>--shin-font-display</InlineCode> at a display face to apply it to all
                headings. The docs site demonstrates this with an opt-in{" "}
                <InlineCode>next/font</InlineCode> face configured as{" "}
                <InlineCode>--font-display</InlineCode>.
              </Text>
            </div>
            <CodeBlock code={DISPLAY_FONT_CODE} language="css" filename="globals.css" />
          </div>
        </DocSection>

        <DocSection
          id="overrides"
          title="Overrides & anti-patterns"
          description="Override the semantic layer, not the component internals."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <CodeBlock code={OVERRIDE_CODE} language="css" filename="theme.css" />
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <SlidersHorizontal size={ICONS.md} aria-hidden="true" className="text-warning" />
                  <CardTitle>Rules</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>Override semantic tokens, not hardcoded component colors.</ListItem>
                  <ListItem>
                    Override primary with its full set — <InlineCode>primary</InlineCode>,{" "}
                    <InlineCode>primary-fg</InlineCode>, <InlineCode>primary-hover</InlineCode>,{" "}
                    <InlineCode>primary-active</InlineCode>, and <InlineCode>ring</InlineCode> — so
                    colored button hover/pressed states stay accessible.
                  </ListItem>
                  <ListItem>
                    Never use <InlineCode>!important</InlineCode> to win a specificity fight.
                  </ListItem>
                  <ListItem>Do not animate layout properties such as width or top.</ListItem>
                  <ListItem>Keep density to compact, default, or ultra.</ListItem>
                  <ListItem>
                    Use the chart palette (and ramps/patterns) instead of raw hex values in chart
                    props; keep chart colors independent of intent tokens.
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/theming" />
      </OverviewPage>
    </DocsPageShell>
  );
}
