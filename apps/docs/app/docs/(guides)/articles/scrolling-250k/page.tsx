import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { Article } from "../Article";

const TITLE = "Scrolling 250,000 rows without loading them";
const DESCRIPTION =
  "Virtualization keeps the DOM small. Loading on demand keeps memory small. The browser still sets the ceiling.";

export const metadata = buildPageMetadata({
  title: `${TITLE} — ShinUI`,
  description: DESCRIPTION,
  path: "/docs/articles/scrolling-250k",
});

export default function Page() {
  return (
    <Article
      href="/docs/articles/scrolling-250k"
      title={TITLE}
      description={DESCRIPTION}
      sections={[
        {
          id: "contract",
          title: "Three props",
          body: (
            <Text>
              <InlineCode>rowCount</InlineCode> sets the length of the scroll bar,{" "}
              <InlineCode>data</InlineCode> with <InlineCode>dataOffset</InlineCode> is whatever
              window has arrived, and <InlineCode>onVisibleRangeChange</InlineCode> says what is
              wanted next. The grid never fetches, so caching and cancellation stay in your code.
            </Text>
          ),
        },
        {
          id: "requests",
          title: "Fewer requests",
          body: (
            <Text>
              The range changes every few pixels. Aborting and restarting on each change means
              nothing arrives until the user stops. Rounding the range out to blocks of 100 rows
              lets small scrolls reuse the request already in flight.
            </Text>
          ),
        },
        {
          id: "ceiling",
          title: "The ceiling",
          body: (
            <>
              <Text>
                In Chromium 159 an element stops growing at 33,554,428 px. At the compact row height
                of 32 px, 250,000 rows need 8 million px. A million rows at 44 px would need 44
                million, so the last ones could not be reached.
              </Text>
              <Text>
                Passing that takes scroll scaling, where scroll position stops mapping one to one
                onto pixels. ShinUI does not do it. Other browsers have their own limits, which were
                not measured here.
              </Text>
            </>
          ),
        },
        {
          id: "honesty",
          title: "Partial data changes the controls",
          body: (
            <List>
              <ListItem>
                Select all is hidden: with one window loaded it would select a hundred rows and look
                like it selected everything.
              </ListItem>
              <ListItem>
                Grouping is ignored in server mode, because totals over one window would be wrong.
              </ListItem>
              <ListItem>
                Rows on their way render as placeholders of the same height, so the scroll position
                does not jump when they land.
              </ListItem>
            </List>
          ),
        },
      ]}
    />
  );
}
