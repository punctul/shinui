import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Scale } from "lucide-react";
import { ComparisonTable } from "@/components/docs/ComparisonTable";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { COMPARISON_ROWS, FIT_CARDS } from "@/content/comparison";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Comparison — ShinUI",
  description:
    "An honest comparison of ShinUI with client-first component suites and separate data UI stacks, including when not to use ShinUI.",
  path: "/docs/comparison",
});

const COMPARISON_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "matrix", label: "Capability matrix" },
  { id: "fit", label: "Where it fits" },
  { id: "when-not", label: "When not to use" },
  { id: "verify", label: "Verify the tradeoffs" },
];

export default function ComparisonPage() {
  return (
    <DocsPageShell toc={COMPARISON_TOC}>
      <OverviewPage
        eyebrow="Project"
        title="Comparison & fit"
        breadcrumb="Comparison"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI is not trying to be the biggest component library. It is a focused system for
            React 19 data products that care about client JavaScript, native behavior, and owning
            the source. This page makes the tradeoffs explicit.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" startSlot={<Scale size={ICONS.xs} />}>
              decision guide
            </Badge>
            <Badge variant="outline" density="compact">
              not a universal suite
            </Badge>
          </>
        }
      >
        <DocSection
          id="matrix"
          title="Capability matrix"
          description="Compare the architecture and the work you would otherwise compose yourself."
        >
          <ComparisonTable rows={COMPARISON_ROWS} />
        </DocSection>

        <DocSection
          id="fit"
          title="Where it fits"
          description="The strongest fit is a data-dense React 19 application with a small platform team."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            {FIT_CARDS.map((card) => (
              <Card key={card.title}>
                <CardHeader>
                  <Badge
                    variant={card.tone === "positive" ? "soft" : "outline"}
                    density="compact"
                    className="w-fit"
                  >
                    {card.title}
                  </Badge>
                  <CardTitle>
                    {card.tone === "positive" ? "A deliberate fit" : "A deliberate tradeoff"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Text variant="muted">{card.body}</Text>
                </CardContent>
              </Card>
            ))}
          </div>
        </DocSection>

        <DocSection
          id="when-not"
          title="When not to use ShinUI"
          description="Avoid the library when its constraints are the wrong constraints for your product."
        >
          <List marker="none" tone="muted">
            <ListItem>
              You need React 18 support. ShinUI relies on React 19 refs, Actions, and the modern RSC
              model.
            </ListItem>
            <ListItem>
              You need a very broad prebuilt marketing catalog, page templates, or blocks. ShinUI is
              a component system, not a site builder.
            </ListItem>
            <ListItem>
              You depend on a large third-party add-on ecosystem. ShinUI is intentionally small and
              early.
            </ListItem>
            <ListItem>
              You want a CSS-in-JS theming model or runtime style composition. ShinUI uses CSS
              custom properties and plain stylesheets.
            </ListItem>
            <ListItem>
              Your data UI needs a specialized feature that ShinUI has not covered yet. Compose a
              focused library rather than forcing a fit.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="verify"
          title="Verify the tradeoffs"
          description="Use the rest of the docs to validate the claims that matter to your team."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-3">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Architecture</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Inspect package boundaries, entrypoints, and the dependency policy.
                </Text>
              </CardContent>
              <CardFooter>
                <Button href="/docs/architecture" variant="outline" density="compact">
                  Read architecture
                </Button>
              </CardFooter>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">Run the stress suite and compare runtime performance.</Text>
              </CardContent>
              <CardFooter>
                <Button href="/docs/benchmarks" variant="outline" density="compact">
                  Open benchmarks
                </Button>
              </CardFooter>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Source</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Eject a component and inspect the implementation before committing.
                </Text>
              </CardContent>
              <CardFooter>
                <Button href="/docs/cli" variant="outline" density="compact">
                  CLI &amp; distribution
                </Button>
              </CardFooter>
            </Card>
          </div>
          <Text variant="muted" className="mt-md">
            Competitor capabilities and versions change. This page describes categories, not a
            current feature-by-feature audit of every alternative.
          </Text>
        </DocSection>

        <GuidePager currentHref="/docs/comparison" />
      </OverviewPage>
    </DocsPageShell>
  );
}
