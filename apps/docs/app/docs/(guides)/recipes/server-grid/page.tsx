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
import { EventsGrid } from "./events-grid";
import { ORDER_QUERY_OPTIONS, queryOrders } from "./orders";
import { OrdersGrid } from "./orders-grid";

export const metadata = buildPageMetadata({
  title: "Server grid — ShinUI",
  description:
    "Recipe: a data grid for React Server Components where the URL holds sorting, search, and pagination, and the server does the work.",
  path: "/docs/recipes/server-grid",
});

const TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "preview", label: "Live preview" },
  { id: "scroll", label: "Load while scrolling" },
  { id: "composition", label: "How it works" },
];

export default async function ServerGridRecipePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const requested = parseTableQuery(await searchParams, ORDER_QUERY_OPTIONS);
  const { rows, total, page } = queryOrders(requested);

  return (
    <DocsPageShell toc={TOC}>
      <OverviewPage
        eyebrow="Recipe"
        title="Server grid"
        breadcrumb="Server grid"
        breadcrumbHref="/docs/recipes"
        breadcrumbSection="Recipes"
        description={
          <>
            1,000 orders that never reach the browser at once. The URL holds the sort, search, and
            page; this Server Component reads it and sends one page to the grid.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              Server Component
            </Badge>
            <Badge variant="outline" density="compact">
              URL state
            </Badge>
          </>
        }
      >
        <DocSection
          id="preview"
          title="Live preview"
          description="Sort, search, or change page, then reload or press Back: the grid returns to the same view."
        >
          <OrdersGrid rows={rows} total={total} query={{ ...requested, page }} />
        </DocSection>

        <DocSection
          id="scroll"
          title="Load while scrolling"
          description="250,000 rows with only the blocks near the viewport fetched. Rows still on their way show placeholders."
        >
          <EventsGrid />
          <List marker="none" tone="muted" className="mt-md">
            <ListItem>
              <InlineCode>onVisibleRangeChange</InlineCode> reports the rows to load;{" "}
              <InlineCode>data</InlineCode> and <InlineCode>dataOffset</InlineCode> say which ones
              arrived. Cancelling superseded requests is up to your code, here with{" "}
              <InlineCode>AbortController</InlineCode>.
            </ListItem>
            <ListItem>
              Browsers cap how tall an element can be. A quarter of a million compact rows stays
              under that cap; several million would not.
            </ListItem>
          </List>
        </DocSection>

        <DocSection id="composition" title="How it works">
          <List marker="none" tone="muted">
            <ListItem>
              <InlineCode>parseTableQuery</InlineCode> from{" "}
              <InlineCode>@punctul/core/table/query</InlineCode> runs on the server and drops
              columns and page sizes you did not allow.
            </ListItem>
            <ListItem>
              <InlineCode>useTableQuery</InlineCode> turns clicks and typing into one navigation and
              shows the new state while the server responds.
            </ListItem>
            <ListItem>
              <InlineCode>rowCount</InlineCode> stops <InlineCode>DataTable</InlineCode> from
              sorting, filtering, or slicing the page it received.
            </ListItem>
            <ListItem>
              Column definitions hold functions, so they stay in the client file. The server only
              needs their ids.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/recipes/server-grid" />
      </OverviewPage>
    </DocsPageShell>
  );
}
