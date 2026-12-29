import { Badge } from "@punctul/core/badge";
import { List, ListItem } from "@punctul/core/list";
import { parseTableQuery } from "@punctul/core/table/query";
import { InlineCode } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { DEPLOYMENT_QUERY_OPTIONS, queryDeployments } from "./data";
import { DeploymentsGrid } from "./deployments-grid";

export const metadata = buildPageMetadata({
  title: "Deployments console — ShinUI",
  description:
    "Recipe: a server-paginated deployments table where each row opens its log and configuration diff.",
  path: "/docs/recipes/deployments",
});

const TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "composition", label: "Composition" },
];

export default async function DeploymentsRecipePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const requested = parseTableQuery(await searchParams, DEPLOYMENT_QUERY_OPTIONS);
  const { rows, total, page } = queryDeployments(requested);

  return (
    <DocsPageShell toc={TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="Deployments console"
        breadcrumb="Deployments console"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description="A server-paginated table of deployments. Open a row to read its log and see what changed in its configuration."
        badges={
          <>
            <Badge variant="soft" density="compact">
              Server Component
            </Badge>
            <Badge variant="outline" density="compact">
              DevTools
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Search for Failed, then expand a row."
        >
          <DeploymentsGrid rows={rows} total={total} query={{ ...requested, page }} />
        </DocSection>

        <DocSection id="composition" title="Composition">
          <List marker="none" tone="muted">
            <ListItem>
              <InlineCode>DataTable</InlineCode> in server mode, bound to the URL with{" "}
              <InlineCode>useTableQuery</InlineCode>.
            </ListItem>
            <ListItem>
              <InlineCode>renderExpandedRow</InlineCode> holds a <InlineCode>LogViewer</InlineCode>{" "}
              and a <InlineCode>DiffViewer</InlineCode>.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/deployments" />
      </OverviewPage>
    </DocsPageShell>
  );
}
