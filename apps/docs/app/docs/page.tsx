import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { Stat } from "@punctul/core/stat";
import { InlineCode, Text } from "@punctul/core/typography";
import { ArrowRight, BookOpen, Boxes, FileText, Palette, Rocket } from "lucide-react";
import type { Metadata } from "next";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuideCard } from "@/components/docs/GuideCard";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { SITE_STATS } from "@/content/site-stats";
import { INSTALL_PACKAGES, STYLES_IMPORT } from "@/content/snippets";
import { SHINUI_VERSION } from "@/lib/site";

export const metadata: Metadata = {
  title: "Introduction — ShinUI",
  description: "What ShinUI is, who it is for, and how to choose the right documentation path.",
};

const DOCS_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "what", label: "What ShinUI is" },
  { id: "paths", label: "Choose your path" },
  { id: "quick-start", label: "Quick start" },
  { id: "inside", label: "What is inside" },
];

export default function DocsIntroductionPage() {
  return (
    <DocsPageShell toc={DOCS_TOC}>
      <OverviewPage
        title="Build data-dense React apps without shipping the kitchen sink"
        description={
          <>
            ShinUI is a React 19 UI system for dashboards, admin consoles, analytics tools, and
            internal products. It keeps static presentation on the server, uses the browser platform
            before JavaScript, and ships the performance data UI that dense applications actually
            need.
          </>
        }
        actions={
          <>
            <Button
              href="/docs/getting-started"
              variant="solid"
              leftSlot={<Rocket size={16} />}
              rightSlot={<ArrowRight size={16} />}
            >
              Get started
            </Button>
            <Button href="/docs/components" variant="outline">
              Browse components
            </Button>
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              {SITE_STATS.componentCount} components
            </Badge>
            <Badge variant="outline" density="compact">
              {SITE_STATS.hookCount} hooks
            </Badge>
            <Badge variant="outline" density="compact">
              {SITE_STATS.chartFamilyCount} chart families
            </Badge>
            <Badge variant="outline" density="compact">
              React 19+
            </Badge>
          </>
        }
      >
        <Alert color="accent" className="mb-xl">
          <AlertTitle>Pre-1.0 release</AlertTitle>
          <AlertDescription>
            <Text variant="muted">
              {SHINUI_VERSION} is focused and tested, but public APIs can still change between minor
              versions. Pin versions and review package changelogs before upgrading production
              applications.
            </Text>
          </AlertDescription>
        </Alert>

        <DocSection
          id="what"
          title="What ShinUI is"
          description="A focused system for data-dense React applications, not a universal component catalog."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <CardTitle>An interface layer</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Buttons, forms, overlays, navigation, tables, and charts share one token system,
                  one accessibility contract, and one distribution model.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>A behavior layer</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  {SITE_STATS.hookCount} headless primitives cover state, focus, dismissal,
                  virtualization, sensors, forms, and motion. Use them with ShinUI markup or your
                  own.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>A source distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Import subpaths for upstream updates, or eject source through the registry-backed
                  CLI when your design system needs to own the implementation.
                </Text>
              </CardContent>
            </Card>
          </div>
          <Text variant="muted" className="mt-md">
            The library deliberately excludes Radix, React Aria, Zag.js, Recharts, Chart.js, and
            TanStack Table. The only external positioning primitive is{" "}
            <InlineCode>@floating-ui/dom</InlineCode>.
          </Text>
          <div className="mt-md">
            <Button
              href="/docs/principles"
              variant="outline"
              density="compact"
              rightSlot={<ArrowRight size={14} />}
            >
              Read the four design principles
            </Button>
          </div>
        </DocSection>

        <DocSection
          id="paths"
          title="Choose your path"
          description="Start from the job you need to do, not from the component list."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <GuideCard
              href="/docs/getting-started"
              title="I am starting a new app"
              description="Install the packages, import tokens, render a server component, and add your first client island."
              eyebrow="Start here"
              icon={<Rocket size={16} />}
            />
            <GuideCard
              href="/docs/architecture"
              title="I am evaluating the architecture"
              description="Understand the package boundaries, entrypoint split, RSC model, and dependency policy."
              eyebrow="Evaluate"
              icon={<Boxes size={16} />}
            />
            <GuideCard
              href="/docs/performance"
              title="I need data UI"
              description="Choose between VirtualList, VirtualGrid, DataTable, TreeView, and the chart families."
              eyebrow="Build data products"
              icon={<BookOpen size={16} />}
            />
            <GuideCard
              href="/docs/theming"
              title="I am building a design system"
              description="Override semantic tokens, use density scales, wire the Tailwind bridge, or eject the source."
              eyebrow="Design system"
              icon={<Palette size={16} />}
            />
          </div>
        </DocSection>

        <DocSection
          id="quick-start"
          title="Quick start"
          description="Two commands for the package path. The CLI path is on Getting Started."
        >
          <CodeBlock
            code={INSTALL_PACKAGES}
            language="bash"
            variant="terminal"
            filename="terminal"
          />
          <CodeBlock
            code={`${STYLES_IMPORT}\nimport { Button } from "@punctul/core/button";`}
            language="tsx"
            filename="app/layout.tsx"
            className="mt-sm"
          />
          <div className="mt-md flex flex-wrap gap-sm">
            <Button
              href="/docs/getting-started"
              variant="solid"
              rightSlot={<ArrowRight size={14} />}
            >
              Full install guide
            </Button>
            <Button href="/docs/components" variant="outline">
              Component catalog
            </Button>
            <Button
              href="/llms.txt"
              variant="ghost"
              density="compact"
              leftSlot={<FileText size={14} />}
            >
              AI docs index (llms.txt)
            </Button>
          </div>
        </DocSection>

        <DocSection
          id="inside"
          title="What is inside"
          description="Derived from the generated documentation registry."
        >
          <div className="grid grid-cols-1 gap-sm sm:grid-cols-3">
            <Stat>
              <Stat.Label>Components</Stat.Label>
              <Stat.Value>{SITE_STATS.componentCount}</Stat.Value>
              <Stat.HelpText>{SITE_STATS.rscComponentCount} RSC-safe entries</Stat.HelpText>
            </Stat>
            <Stat>
              <Stat.Label>Headless hooks</Stat.Label>
              <Stat.Value>{SITE_STATS.hookCount}</Stat.Value>
              <Stat.HelpText>seven primitive domains</Stat.HelpText>
            </Stat>
            <Stat>
              <Stat.Label>Chart families</Stat.Label>
              <Stat.Value>{SITE_STATS.chartFamilyCount}</Stat.Value>
              <Stat.HelpText>SVG and Canvas, no chart runtime</Stat.HelpText>
            </Stat>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs" />
      </OverviewPage>
    </DocsPageShell>
  );
}
