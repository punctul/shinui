import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Step, Steps } from "@punctul/core/steps";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Heading, InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, FileDiff, FolderCog, Package, Terminal } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell, StrongCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "CLI & distribution — ShinUI",
  description:
    "Use ShinUI as package subpaths or eject source with the shinui CLI: init, add, list, diff, shinui.json, and update workflow.",
  path: "/docs/cli",
});

const CLI_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "models", label: "Two models" },
  { id: "init", label: "init" },
  { id: "add", label: "add" },
  { id: "inspect", label: "list & diff" },
  { id: "config", label: "shinui.json" },
  { id: "agents", label: "AI agents" },
  { id: "updates", label: "Update workflow" },
  { id: "choose", label: "When to choose" },
];

const INIT_CODE = `bunx shinui init`;
const AGENT_SKILL_CODE = `npx skills add punctul/shinui --skill shinui`;

const ADD_CODE = `bunx shinui add button
bunx shinui add modal virtual-list
bunx shinui add line-chart
bunx shinui add use-debounce`;

const INSPECT_CODE = `bunx shinui list
bunx shinui diff button`;

const CONFIG_CODE = `{
  "$schema": "https://shinui.dev/schema.json",
  "style": "default",
  "tailwind": {
    "css": "app/globals.css"
  },
  "aliases": {
    "components": "@/components/shinui",
    "hooks": "@/hooks/shinui",
    "utils": "@/lib/utils"
  }
}`;

export default function CliPage() {
  return (
    <DocsPageShell toc={CLI_TOC}>
      <OverviewPage
        eyebrow="Project"
        title="CLI & distribution"
        breadcrumb="CLI & distribution"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI supports two first-class consumption models: stay on the upstream package line,
            or eject the source into your repository. The CLI is registry-backed and uses the same
            component source as the package.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" startSlot={<Package size={ICONS.xs} />}>
              Subpath packages
            </Badge>
            <Badge variant="outline" density="compact" startSlot={<Terminal size={ICONS.xs} />}>
              Source ejection
            </Badge>
          </>
        }
      >
        <DocSection
          id="models"
          title="Two models, one source"
          description="Pick the ownership model that matches how your team works."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Model</TableHead>
                <TableHead scope="col">You get</TableHead>
                <TableHead scope="col">Best for</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <StrongCell>Package subpaths</StrongCell>
                <MutedCell>Built ESM/CJS, types, tree-shaking, upstream updates.</MutedCell>
                <MutedCell>Product applications that want a stable dependency.</MutedCell>
              </TableRow>
              <TableRow>
                <StrongCell>CLI ejection</StrongCell>
                <MutedCell>
                  Component source in your repo, local utilities, full customization.
                </MutedCell>
                <MutedCell>Design systems and teams that need to modify internals.</MutedCell>
              </TableRow>
            </TableBody>
          </Table>
        </DocSection>

        <DocSection
          id="init"
          title="init"
          description="Create shinui.json, install the shared utilities, and wire the stylesheet imports."
        >
          <Steps>
            <Step title="Run init" description="The CLI detects your CSS entrypoint when it can.">
              <CodeBlock code={INIT_CODE} language="bash" variant="terminal" filename="terminal" />
            </Step>
            <Step
              title="Review the generated config"
              description="Aliases tell the CLI where ejected code should live."
            >
              <CodeBlock code={CONFIG_CODE} language="json" filename="shinui.json" />
            </Step>
            <Step
              title="Confirm the stylesheet imports"
              description="tokens.css and base.css must be imported by your global stylesheet."
            >
              <Text variant="muted">
                If the CSS entrypoint exists, init adds the missing imports automatically. If not,
                add them manually and re-run the command.
              </Text>
            </Step>
          </Steps>
        </DocSection>

        <DocSection
          id="add"
          title="add"
          description="Eject a component, chart, or hook. Dependencies are pulled automatically."
        >
          <CodeBlock code={ADD_CODE} language="bash" variant="terminal" filename="terminal" />
          <div className="mt-md grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Components</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Button, Modal, DataTable, VirtualList, and every catalog entry.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Charts</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">Individual chart families and the shared chart engine.</Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Hooks</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Headless primitives such as use-debounce and use-virtual-list.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="inspect"
          title="list & diff"
          description="Browse the registry and compare ejected code with upstream."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_1fr]">
            <CodeBlock code={INSPECT_CODE} language="bash" variant="terminal" filename="terminal" />
            <div className="space-y-md">
              <div className="flex items-center gap-sm">
                <FileDiff size={ICONS.md} aria-hidden="true" className="text-accent" />
                <Heading level={3} size="h4">
                  Diff before overwrite
                </Heading>
              </div>
              <Text variant="muted">
                <InlineCode>shinui diff</InlineCode> shows how your local copy differs from the
                registry. Review the diff, then re-add with <InlineCode>--overwrite</InlineCode>{" "}
                when you are ready to take the upstream version.
              </Text>
              <Text variant="muted">
                Because ejected code imports your local utilities, a diff is the safest way to
                separate upstream changes from intentional local edits. Shared helpers go into{" "}
                <InlineCode>lib/shinui/</InlineCode>, and your <InlineCode>utils</InlineCode> file
                is never overwritten.
              </Text>
            </div>
          </div>
        </DocSection>

        <DocSection
          id="config"
          title="shinui.json"
          description="One config file controls aliases and stylesheet wiring."
        >
          <CodeBlock code={CONFIG_CODE} language="json" filename="shinui.json" />
          <Text variant="muted" className="mt-sm">
            Keep the config in version control. It is the contract between the CLI and your project
            layout.
          </Text>
        </DocSection>

        <DocSection
          id="agents"
          title="AI agents"
          description="Install the generated skill so agents use the same component, RSC, and styling rules as the docs."
        >
          <CodeBlock
            code={AGENT_SKILL_CODE}
            language="bash"
            variant="terminal"
            filename="terminal"
          />
          <Text variant="muted" className="mt-sm">
            The skill is generated from the same <InlineCode>doc.ts</InlineCode> contract as the
            docs. It teaches component selection, install modes, server/client entrypoints, and
            per-component API lookup.
          </Text>
          <List marker="none" tone="muted" className="mt-sm">
            <ListItem>
              <InlineCode>/llms.txt</InlineCode> is the discovery index for agents that fetch docs.
            </ListItem>
            <ListItem>
              <InlineCode>/md/components/&lt;slug&gt;</InlineCode> and{" "}
              <InlineCode>/md/hooks/&lt;slug&gt;</InlineCode> are the Markdown API references.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="updates"
          title="Update workflow"
          description="Ejection is ownership, not abandonment."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <FolderCog size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Recommended loop</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <List as="ol" marker="decimal" tone="muted">
                  <ListItem>
                    Run <InlineCode>shinui diff</InlineCode>.
                  </ListItem>
                  <ListItem>Review upstream changes and local edits.</ListItem>
                  <ListItem>
                    Re-add with <InlineCode>--overwrite</InlineCode> only when the diff is
                    understood.
                  </ListItem>
                  <ListItem>Run your tests and visual regression suite.</ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Package size={ICONS.md} aria-hidden="true" className="text-accent" />
                  <CardTitle>Package loop</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  If you use subpath packages, update the dependency as usual and read the package
                  changelog.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection id="choose" title="When to choose" description="A simple decision guide.">
          <List marker="none" tone="muted">
            <ListItem>
              Choose packages when upstream updates and a small dependency surface matter most.
            </ListItem>
            <ListItem>
              Choose ejection when the component is part of your design system or needs deep
              changes.
            </ListItem>
            <ListItem>
              Mixing is allowed: eject the few components you customize and import the rest.
            </ListItem>
            <ListItem>
              Do not eject a component you do not intend to review; you are taking ownership of its
              maintenance.
            </ListItem>
          </List>
          <div className="mt-lg flex flex-wrap gap-sm">
            <Button
              href="/docs/components"
              variant="outline"
              endSlot={<ArrowRight size={ICONS.sm} />}
            >
              Browse the registry
            </Button>
            <Button href="/docs/getting-started" variant="ghost">
              Back to installation
            </Button>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/cli" />
      </OverviewPage>
    </DocsPageShell>
  );
}
