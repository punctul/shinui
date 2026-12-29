import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { buildPageMetadata } from "@/lib/doc-metadata";
import { Article } from "../Article";

const TITLE = "Measuring the grid";
const DESCRIPTION = "What the data grid costs and how it behaves, with the commands to check it.";

export const metadata = buildPageMetadata({
  title: `${TITLE} — ShinUI`,
  description: DESCRIPTION,
  path: "/docs/articles/measuring-the-grid",
});

const COMMANDS = `bun run build && bun run check:size
bun run --cwd apps/docs build && bun run --cwd apps/docs start
bun run apps/docs/scripts/measure-grid.ts http://localhost:3000`;

// Recorded 2026-12-29 on an Apple M5 in headless Chromium 159.
const TIMINGS = [
  ["Sort 5,000 rows, click to paint (median of 7)", "8 ms", "24 ms"],
  ["Scroll 5,000 local rows, frames over 20 ms", "0 of 119", "0 of 119"],
  ["Scroll 250,000 server rows, frames over 20 ms", "0 of 119", "0 of 119"],
] as const;

export default function Page() {
  return (
    <Article
      href="/docs/articles/measuring-the-grid"
      title={TITLE}
      description={DESCRIPTION}
      sections={[
        {
          id: "size",
          title: "Size",
          body: (
            <>
              <Text>
                <InlineCode>@punctul/core/table/data</InlineCode> is 33.5 KB gzipped with everything
                it imports except React, including its search field, popover, and positioning. The
                server-mode, URL state, range loading, and grouping work added about 2 KB. The
                server-safe <InlineCode>table/query</InlineCode> entry is 0.6 KB.
              </Text>
              <Text>
                If you only need headless table logic and bring your own markup, this is not the
                smallest way to get it.
              </Text>
            </>
          ),
        },
        {
          id: "speed",
          title: "Speed",
          body: (
            <>
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Measurement</TableHead>
                    <TableHead scope="col">This CPU</TableHead>
                    <TableHead scope="col">4x slowdown</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {TIMINGS.map(([label, fast, slow]) => (
                    <TableRow key={label}>
                      <TableCell>{label}</TableCell>
                      <TableCell>{fast}</TableCell>
                      <TableCell>{slow}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <CodeBlock code={COMMANDS} language="bash" variant="terminal" filename="terminal" />
            </>
          ),
        },
        {
          id: "limits",
          title: "What these numbers do not say",
          body: (
            <List>
              <ListItem>
                Nothing about other libraries. No competitor was installed or measured.
              </ListItem>
              <ListItem>
                One machine and one headless browser. No Firefox, Safari, or real phone.
              </ListItem>
              <ListItem>
                The scroll test moves 400 px per frame. A flung scroll bar jumps much further and
                shows placeholders first.
              </ListItem>
              <ListItem>
                Sorting and filtering run on the main thread and grow with the row count. Past a few
                tens of thousands of rows, do that work on the server.
              </ListItem>
            </List>
          ),
        },
      ]}
    />
  );
}
