import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { Check, Globe, Package, Server, ShieldCheck, X } from "lucide-react";
import type { Metadata } from "next";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { SITE_STATS } from "@/content/site-stats";
import { INSTALL_PACKAGES } from "@/content/snippets";

export const metadata: Metadata = {
  title: "Design Principles — ShinUI",
  description:
    "The four constraints behind ShinUI: server by default, Web Platform first, performance data UI, and open distribution.",
};

const PRINCIPLES_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "server", label: "Server by default" },
  { id: "platform", label: "Web Platform first" },
  { id: "data-ui", label: "Performance data UI" },
  { id: "distribution", label: "Open distribution" },
  { id: "non-goals", label: "Non-goals" },
  { id: "review", label: "Review questions" },
];

const BOUNDARY_CODE = `// Server Component: no directive, no client bundle
import { Button } from "@punctul/core/button";

// Client island: explicit subpath
import { ButtonInteractive } from "@punctul/core/button/interactive";`;

// shinui-dogfood: allow this code sample demonstrates the native <dialog> platform primitive
const NATIVE_CODE = `// Prefer the platform
<dialog open={open}>...</dialog>
<details name="settings">...</details>
<input type="checkbox" role="switch" />

// Then add the minimum shared behavior:
useDismiss({ onDismiss: () => setOpen(false) });`;

export default function PrinciplesPage() {
  return (
    <DocsPageShell toc={PRINCIPLES_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Design Principles"
        breadcrumb="Design Principles"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI is opinionated on purpose. These four constraints decide what enters the library,
            how a component is divided, and which dependencies are allowed.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              4 constraints
            </Badge>
            <Badge variant="outline" density="compact">
              zero UI-library runtime
            </Badge>
            <Badge variant="outline" density="compact">
              React 19+
            </Badge>
          </>
        }
      >
        <DocSection
          id="server"
          title="1. Server by default"
          description="Static presentation runs on the server; interactivity is an explicit client island."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-md">
              <Text>
                A component starts life as a Server Component. It only gains a client boundary when
                it needs state, effects, event handlers, or browser-only APIs. The boundary is
                visible in the import path, so it can be reviewed and tested.
              </Text>
              <div className="grid grid-cols-1 gap-sm sm:grid-cols-2">
                <Card density="compact">
                  <CardHeader>
                    <div className="flex items-center gap-2xs">
                      <Check size={16} aria-hidden="true" className="text-success" />
                      <CardTitle>We do</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Text variant="muted">
                      Keep Button, Card, Accordion, and static table markup server-safe.
                    </Text>
                  </CardContent>
                </Card>
                <Card density="compact">
                  <CardHeader>
                    <div className="flex items-center gap-2xs">
                      <X size={16} aria-hidden="true" className="text-danger" />
                      <CardTitle>We never</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Text variant="muted">
                      Add <InlineCode>&quot;use client&quot;</InlineCode> to a parent just to host
                      one interactive child.
                    </Text>
                  </CardContent>
                </Card>
              </div>
            </div>
            <CodeBlock code={BOUNDARY_CODE} language="tsx" filename="boundary.tsx" />
          </div>
        </DocSection>

        <DocSection
          id="platform"
          title="2. Web Platform first"
          description="Use the browser before writing JavaScript, and keep the JavaScript that remains small."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
            <div className="space-y-md">
              <Text>
                Native elements already provide focus management, keyboard behavior, top-layer
                rendering, and form semantics. ShinUI wraps those behaviors instead of rebuilding
                them in a portal or a custom state machine.
              </Text>
              <div className="flex flex-wrap gap-xs">
                {/* shinui-dogfood: allow this list documents the native <dialog> primitive */}
                {[
                  "<dialog>",
                  "Popover API",
                  "<details name>",
                  "HTML5 constraints",
                  "role=switch",
                ].map((item) => (
                  <Badge key={item} variant="outline" density="compact">
                    {item}
                  </Badge>
                ))}
              </div>
              <Alert color="warning">
                <AlertTitle>One external positioning primitive</AlertTitle>
                <AlertDescription>
                  <Text variant="muted">
                    <InlineCode>@floating-ui/dom</InlineCode> is allowed because collision-aware
                    anchored positioning is genuinely hard. Everything else stays in-house.
                  </Text>
                </AlertDescription>
              </Alert>
            </div>
            <CodeBlock code={NATIVE_CODE} language="tsx" filename="platform-first.tsx" />
          </div>
        </DocSection>

        <DocSection
          id="data-ui"
          title="3. Performance Data UI"
          description="Data-dense screens are the design target, not an afterthought."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Lists</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  VirtualList, VirtualGrid, InfiniteList, and TreeView share the same measurement
                  and DOM recycling engine.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Tables</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Semantic tables with stable sorting, filtering, selection, column controls,
                  pagination, CSV export, and optional virtualization.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Charts</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  {SITE_STATS.chartFamilyCount} SVG/Canvas families with shared math, accessible
                  data tables, and no third-party chart runtime.
                </Text>
              </CardContent>
            </Card>
          </div>
          <Text variant="muted" className="mt-md">
            Performance is measured in the docs app. If a primitive cannot be demonstrated with a
            live stress suite, it is not done.
          </Text>
        </DocSection>

        <DocSection
          id="distribution"
          title="4. Open distribution"
          description="The component source should be available in the form the consumer needs."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Package size={16} aria-hidden="true" className="text-primary" />
                  <CardTitle>Package subpaths</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Best when you want upstream fixes, automatic tree-shaking, and a familiar package
                  manager workflow.
                </Text>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Globe size={16} aria-hidden="true" className="text-accent" />
                  <CardTitle>CLI ejection</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Best when you need to own the implementation, adapt it to a design system, or
                  remove the upstream API boundary entirely.
                </Text>
              </CardContent>
            </Card>
          </div>
          <CodeBlock
            code={`${INSTALL_PACKAGES}\n# or\nbunx shinui init && bunx shinui add button`}
            language="bash"
            variant="terminal"
            filename="terminal"
            className="mt-lg"
          />
        </DocSection>

        <DocSection
          id="non-goals"
          title="Non-goals"
          description="What ShinUI deliberately refuses to become."
        >
          <List marker="none" tone="muted">
            <ListItem>No React 18 compatibility layer.</ListItem>
            <ListItem>No CSS-in-JS runtime or theme provider.</ListItem>
            <ListItem>No Radix, React Aria, or Zag.js dependency.</ListItem>
            <ListItem>No chart, table, or virtualization runtime dependency.</ListItem>
            <ListItem>
              No universal catalog that reproduces every pattern in every product.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="review"
          title="Review questions"
          description="Use these when adding a component, hook, or dependency."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Server size={16} aria-hidden="true" className="text-primary" />
                  <CardTitle>Boundary questions</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="disc" tone="muted">
                  <ListItem>Can this stay a Server Component?</ListItem>
                  <ListItem>If it needs a hook, can the hook live in a child island?</ListItem>
                  <ListItem>Does the import path make the boundary obvious?</ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <ShieldCheck size={16} aria-hidden="true" className="text-success" />
                  <CardTitle>Dependency questions</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List marker="disc" tone="muted">
                  <ListItem>Can the platform do this natively?</ListItem>
                  <ListItem>Can an existing shared primitive do this?</ListItem>
                  <ListItem>
                    Does the dependency affect every consumer or only a client island?
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/principles" />
      </OverviewPage>
    </DocsPageShell>
  );
}
