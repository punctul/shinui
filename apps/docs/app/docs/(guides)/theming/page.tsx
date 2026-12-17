import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { Moon, Palette, SlidersHorizontal, Sun } from "lucide-react";
import type { Metadata } from "next";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { STYLES_IMPORT, TAILWIND_IMPORT } from "@/content/snippets";

export const metadata: Metadata = {
  title: "Theming & Tokens — ShinUI",
  description:
    "ShinUI's three-tier token architecture, OKLCH palette, dark mode, density scales, chart colors, and Tailwind v4 bridge.",
};

const THEMING_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "model", label: "Token model" },
  { id: "setup", label: "Setup" },
  { id: "dark-mode", label: "Dark mode" },
  { id: "density", label: "Density scales" },
  { id: "charts", label: "Chart palette" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "overrides", label: "Overrides & anti-patterns" },
];

const DARK_CODE = `/* the docs app uses a class-based theme */
<html class="dark">
  <body>...</body>
</html>`;

const OVERRIDE_CODE = `:root {
  --shin-primary: oklch(0.55 0.2 250);
  --shin-accent: oklch(0.7 0.16 190);
  --shin-chart-1: var(--shin-primary);
  --shin-chart-2: var(--shin-success);
}`;

const DENSITY_ROWS = [
  ["compact", "32px control height", "Dashboards with many controls"],
  ["default", "40px control height", "Default product UI"],
  ["ultra", "26px control height", "Dense data consoles"],
] as const;

export default function ThemingPage() {
  return (
    <DocsPageShell toc={THEMING_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Theming & Tokens"
        breadcrumb="Theming & Tokens"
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
                  <Palette size={16} aria-hidden="true" className="text-primary" />
                  <CardTitle>Token examples</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-xs sm:grid-cols-2">
                  {[
                    "--shin-bg",
                    "--shin-surface",
                    "--shin-fg",
                    "--shin-fg-muted",
                    "--shin-primary",
                    "--shin-accent",
                    "--shin-danger",
                    "--shin-border",
                    "--shin-ring",
                    "--shin-chart-1",
                    "--shin-chart-8",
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
                <Badge variant="soft" density="compact" leftSlot={<Sun size={12} />}>
                  :root
                </Badge>
                <Badge variant="outline" density="compact" leftSlot={<Moon size={12} />}>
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
            panel padding. It does not scale font sizes ad hoc.
          </Text>
        </DocSection>

        <DocSection
          id="charts"
          title="Chart palette"
          description="Eight categorical colors that adapt to light and dark without JavaScript redraw."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <div className="space-y-md">
              <Text>
                <InlineCode>--shin-chart-1</InlineCode> through{" "}
                <InlineCode>--shin-chart-8</InlineCode> form the shared categorical palette. Charts
                accept color tokens, not raw hex values, so switching themes does not require a
                redraw.
              </Text>
              <List marker="none" tone="muted">
                <ListItem>Chart 1: primary metric.</ListItem>
                <ListItem>Chart 2: positive trend / revenue.</ListItem>
                <ListItem>Chart 3: segments / distribution.</ListItem>
                <ListItem>Chart 4: interactions / alerts.</ListItem>
                <ListItem>Chart 5: risk / outliers.</ListItem>
                <ListItem>Chart 6-8: additional categorical series.</ListItem>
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
                <Text as="p" variant="caption" className="mt-sm text-center">
                  The palette is defined in tokens.css and shared by every chart family.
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
          id="overrides"
          title="Overrides & anti-patterns"
          description="Override the semantic layer, not the component internals."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <CodeBlock code={OVERRIDE_CODE} language="css" filename="theme.css" />
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <SlidersHorizontal size={16} aria-hidden="true" className="text-warning" />
                  <CardTitle>Rules</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>Override semantic tokens, not hardcoded component colors.</ListItem>
                  <ListItem>
                    Never use <InlineCode>!important</InlineCode> to win a specificity fight.
                  </ListItem>
                  <ListItem>Do not animate layout properties such as width or top.</ListItem>
                  <ListItem>Keep density to compact, default, or ultra.</ListItem>
                  <ListItem>
                    Use the chart palette instead of raw hex values in chart props.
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
