import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Step, Steps } from "@punctul/core/steps";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Terminal } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import {
  CLI_QUICKSTART,
  CLIENT_ISLAND_SAVE,
  INSTALL_PACKAGES,
  PER_COMPONENT_STYLES_IMPORT,
  STYLES_IMPORT,
  TAILWIND_IMPORT,
} from "@/content/snippets";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Getting started — ShinUI",
  description:
    "Install ShinUI with Bun, import tokens, render a React Server Component, add a client island, and configure the optional Tailwind v4 bridge.",
  path: "/docs/getting-started",
});

const GETTING_STARTED_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "requirements", label: "Requirements" },
  { id: "install", label: "Install packages" },
  { id: "styles", label: "Import styles" },
  { id: "first-component", label: "First component" },
  { id: "client-islands", label: "Client islands" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "cli", label: "CLI path" },
  { id: "next-steps", label: "Next steps" },
];

const FIRST_COMPONENT_CODE = `import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";

export function ProjectCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Production dashboard</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Open project</Button>
      </CardContent>
    </Card>
  );
}`;

export default function GettingStartedPage() {
  return (
    <DocsPageShell toc={GETTING_STARTED_TOC}>
      <OverviewPage
        eyebrow="Start here"
        title="Getting started"
        breadcrumb="Getting started"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI works with React 19 and any framework that supports React Server Components. The
            recommended path is a Next.js App Router application, but the package itself is
            framework-agnostic.
          </>
        }
        actions={
          <>
            <Button
              href="/docs/components"
              variant="outline"
              rightSlot={<ArrowRight size={ICONS.md} />}
            >
              Browse components
            </Button>
            <Button href="/docs/architecture" variant="ghost">
              Read the architecture
            </Button>
          </>
        }
      >
        <DocSection
          id="requirements"
          title="Requirements"
          description="Confirm the baseline before installing."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Runtime</CardTitle>
              </CardHeader>
              <CardContent className="space-y-sm">
                <List marker="none" tone="muted">
                  <ListItem>React 19 or newer.</ListItem>
                  <ListItem>React DOM 19 or newer.</ListItem>
                  <ListItem>A modern evergreen browser for client-side behavior.</ListItem>
                  <ListItem>
                    Bun 1.4+ is recommended; Node.js 20+ is supported by the packages.
                  </ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Recommended setup</CardTitle>
              </CardHeader>
              <CardContent className="space-y-sm">
                <List marker="none" tone="muted">
                  <ListItem>Next.js App Router for RSC streaming.</ListItem>
                  <ListItem>TypeScript 7 with strict mode.</ListItem>
                  <ListItem>Bun as the package manager and test runner.</ListItem>
                  <ListItem>Tailwind CSS v4 only if you want the optional bridge.</ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="install"
          title="Install packages"
          description="Install the core package and tokens."
        >
          <Alert color="accent" className="mb-md">
            <AlertTitle>GitHub Packages authentication</AlertTitle>
            <AlertDescription>
              The scoped packages are hosted on GitHub Packages, which requires a GitHub token even
              for public packages. Configure the <InlineCode>@punctul</InlineCode> registry and a
              token with <InlineCode>read:packages</InlineCode> before running the command below.
            </AlertDescription>
          </Alert>
          <Steps>
            <Step
              title="Add the packages"
              description="One command for the component layer and the token stylesheet."
            >
              <CodeBlock
                code={INSTALL_PACKAGES}
                language="bash"
                variant="terminal"
                filename="terminal"
              />
            </Step>
            <Step
              title="Keep imports granular"
              description="Import only the subpaths you render. There is no required root-barrel import."
            >
              <CodeBlock
                code={`import { Button } from "@punctul/core/button";\nimport { DataTable } from "@punctul/core/table/data";`}
                language="tsx"
                filename="components/example.tsx"
              />
            </Step>
          </Steps>
        </DocSection>

        <DocSection
          id="styles"
          title="Import styles"
          description="Tokens define the CSS custom properties; core styles consume them."
        >
          <CodeBlock code={STYLES_IMPORT} language="css" filename="app/globals.css" />
          <Text variant="muted" className="mt-sm">
            <InlineCode>@punctul/core/styles.css</InlineCode> is the all-in-one stylesheet. If you
            prefer per-component CSS, import <InlineCode>@punctul/core/base.css</InlineCode> once
            and then only the component styles you use.
          </Text>
          <CodeBlock
            code={PER_COMPONENT_STYLES_IMPORT}
            language="css"
            filename="app/globals.css"
            className="mt-md"
          />
        </DocSection>

        <DocSection
          id="first-component"
          title="Render your first server component"
          description="No client directive is needed for static presentation."
        >
          <CodeBlock
            code={FIRST_COMPONENT_CODE}
            language="tsx"
            filename="components/project-card.tsx"
          />
          <Alert color="accent" className="mt-md">
            <AlertTitle>Server by default</AlertTitle>
            <AlertDescription>
              <Text variant="muted">
                If a component does not use state, effects, refs to browser APIs, or event handlers,
                leave it as a Server Component. This is the default behavior, not an optimization
                you add later.
              </Text>
            </AlertDescription>
          </Alert>
        </DocSection>

        <DocSection
          id="client-islands"
          title="Add a client island"
          description="Interactive behavior lives in an explicit client entrypoint."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1.1fr_0.9fr]">
            <CodeBlock
              code={CLIENT_ISLAND_SAVE}
              language="tsx"
              filename="components/save-action.tsx"
            />
            <Card>
              <CardHeader>
                <CardTitle>Why a separate subpath?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-sm">
                <Text variant="muted">
                  The parent <InlineCode>Button</InlineCode> stays server-safe. Only the island that
                  needs ripple, pending, or loading behavior imports the client entry.
                </Text>
                <Text variant="muted">
                  The same pattern applies to <InlineCode>@punctul/core/codeblock/copy</InlineCode>{" "}
                  and <InlineCode>@punctul/core/avatar/media</InlineCode>.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="tailwind"
          title="Tailwind v4 (optional)"
          description="Use ShinUI tokens as the Tailwind theme bridge, or skip Tailwind entirely."
        >
          <CodeBlock code={TAILWIND_IMPORT} language="css" filename="app/globals.css" />
          <Text variant="muted" className="mt-sm">
            The bridge maps semantic tokens to Tailwind utilities such as{" "}
            <InlineCode>bg-surface</InlineCode>, <InlineCode>text-foreground-muted</InlineCode>, and{" "}
            <InlineCode>max-w-page</InlineCode>. Plain CSS consumers can ignore it.
          </Text>
        </DocSection>

        <DocSection
          id="cli"
          title="Or eject the source"
          description="Use the CLI when you want the component implementation inside your repository."
        >
          <CodeBlock code={CLI_QUICKSTART} language="bash" variant="terminal" filename="terminal" />
          <div className="mt-md flex flex-wrap gap-sm">
            <Button href="/docs/cli" variant="outline" leftSlot={<Terminal size={ICONS.sm} />}>
              CLI &amp; distribution guide
            </Button>
            <Button
              href="/docs/components/button"
              variant="ghost"
              rightSlot={<ArrowRight size={ICONS.sm} />}
            >
              Inspect Button
            </Button>
          </div>
        </DocSection>

        <DocSection id="next-steps" title="Next steps">
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Go deeper on the architecture</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Understand why the package is split into server-safe and client entrypoints before
                  you build a design system on top of it.
                </Text>
              </CardContent>
              <CardFooter>
                <Button href="/docs/architecture" variant="outline" density="compact">
                  Architecture
                </Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Pick a data UI primitive</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Start with VirtualList for long feeds, DataTable for sortable records, or the
                  chart gallery for time-series and distribution views.
                </Text>
              </CardContent>
              <CardFooter>
                <Button href="/docs/performance" variant="outline" density="compact">
                  Performance &amp; data UI
                </Button>
              </CardFooter>
            </Card>
          </div>
          <div className="mt-md">
            <Button href="/docs/recipes" variant="ghost" density="compact">
              See complete recipes
            </Button>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/getting-started" />
      </OverviewPage>
    </DocsPageShell>
  );
}
