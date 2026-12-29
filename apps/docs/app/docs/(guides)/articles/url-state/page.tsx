import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { Article } from "../Article";

const TITLE = "Putting a data grid's state in the URL";
const DESCRIPTION =
  "Server Components can render a grid from the URL. The hard parts are what happens between a click and the response.";

export const metadata = buildPageMetadata({
  title: `${TITLE} — ShinUI`,
  description: DESCRIPTION,
  path: "/docs/articles/url-state",
});

const SERVER_CODE = `export default async function Page({ searchParams }) {
  const query = parseTableQuery(await searchParams, {
    sortableColumns: ["id", "amount"],
    pageSizeOptions: [25, 50],
  });
  const { rows, total } = await db.orders(query);
  return <OrdersGrid rows={rows} total={total} query={query} />;
}`;

export default function Page() {
  return (
    <Article
      href="/docs/articles/url-state"
      title={TITLE}
      description={DESCRIPTION}
      sections={[
        {
          id: "split",
          title: "Where the boundary falls",
          body: (
            <>
              <Text>
                Column definitions hold render and accessor functions, so they cannot cross from a
                Server Component. The server does not need them: it needs the ids it may sort by.
              </Text>
              <CodeBlock code={SERVER_CODE} language="tsx" filename="page.tsx" />
              <Text>
                The URL is untrusted input on its way to <InlineCode>ORDER BY</InlineCode>,{" "}
                <InlineCode>LIMIT</InlineCode>, and <InlineCode>OFFSET</InlineCode>, so the parser
                takes an allow-list and caps the page number and search length.
              </Text>
            </>
          ),
        },
        {
          id: "bugs",
          title: "Three things that went wrong",
          body: (
            <List>
              <ListItem>
                A sort click fires two callbacks: new sort, then back to page 1. Two navigations,
                and the second one, built from the old URL, erases the sort. The hook keeps the
                latest query in a ref so the second change builds on the first.
              </ListItem>
              <ListItem>
                Rows without an id were keyed by their position in <InlineCode>data</InlineCode>.
                With one page at a time, selecting the first row on page 1 also selected the first
                row on page 2. Positions are now counted across the whole result.
              </ListItem>
              <ListItem>
                The search box needs to show each keystroke at once but navigate only after a pause.
                Unapplied text is kept separately from the URL value and wins while it exists.
              </ListItem>
            </List>
          ),
        },
        {
          id: "limits",
          title: "What it does not do",
          body: (
            <Text>
              The parameter names are fixed, so a page holds one such grid. The hook does not fetch
              or cache: whatever <InlineCode>onNavigate</InlineCode> updates has to lead to new
              data.
            </Text>
          ),
        },
      ]}
    />
  );
}
