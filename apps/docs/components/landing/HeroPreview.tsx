import { Badge } from "@punctul/core/badge";
import { Card, CardContent } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { Sparkline } from "@punctul/core/sparkline";
import { Stat } from "@punctul/core/stat";
import { StatusIndicator } from "@punctul/core/status-indicator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Heading, Text } from "@punctul/core/typography";
import { Boxes, Database, Gauge, Layers } from "lucide-react";
import { Eyebrow } from "@/components/docs/Eyebrow";
import { CodeCell, MutedCell, StrongCell } from "@/components/docs/TableCellText";

const NAV_ITEMS = ["Overview", "Pipelines", "Data table", "Charts", "Settings"] as const;

const ROWS = [
  { service: "API Gateway", region: "us-east-1", latency: "42 ms", status: "Healthy" },
  { service: "Auth Service", region: "us-west-2", latency: "68 ms", status: "Healthy" },
  { service: "Gamma Worker", region: "eu-west-1", latency: "91 ms", status: "Warning" },
  { service: "Event Bus", region: "ap-east-1", latency: "57 ms", status: "Healthy" },
] as const;

const THROUGHPUT = [18, 26, 22, 38, 34, 52, 48, 63, 58, 74, 70, 86];
const ERROR_RATE = [12, 10, 14, 8, 11, 7, 9, 6, 8, 5, 7, 4];

/**
 * Server-rendered product frame for the landing hero. It uses the real Stat,
 * Sparkline, and Table primitives — no screenshot, no client JavaScript.
 */
export function HeroPreview() {
  return (
    <section aria-label="Example ShinUI dashboard" className="max-w-shell mx-auto px-xl">
      <Card variant="elevated" className="overflow-hidden">
        <div className="shin-docs-preview-toolbar flex flex-wrap items-center justify-between gap-sm px-lg py-sm">
          <div className="flex items-center gap-sm">
            <StatusIndicator status="online" size="sm" ping label="Static preview" />
            <Text as="span" variant="caption">
              Server-rendered product frame
            </Text>
          </div>
          <div className="flex flex-wrap items-center gap-xs">
            <Badge variant="soft" density="compact" leftSlot={<Layers size={12} />}>
              RSC
            </Badge>
            <Badge variant="outline" density="compact" leftSlot={<Gauge size={12} />}>
              0 KB client JS
            </Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-[10.5rem_1fr]">
          <aside
            aria-label="Example navigation"
            className="shin-docs-preview-sidebar hidden flex-col gap-xs p-lg lg:flex"
          >
            <Eyebrow className="mb-xs">Workspace</Eyebrow>
            <List marker="none" density="compact" size="sm" className="gap-xs">
              {NAV_ITEMS.map((item, index) => (
                <ListItem key={item}>
                  <Text
                    as="span"
                    variant={index === 0 ? "semibold" : "muted"}
                    color={index === 0 ? "primary" : undefined}
                  >
                    {item}
                  </Text>
                </ListItem>
              ))}
            </List>
            <div className="shin-docs-preview-panel">
              <div className="flex items-center gap-xs">
                <Database size={14} aria-hidden="true" className="text-primary" />
                <Text as="span" variant="caption" color="neutral">
                  <strong>Live data</strong>
                </Text>
              </div>
              <Text as="p" variant="caption" className="mt-2xs">
                100,000 rows ready
              </Text>
            </div>
          </aside>

          <div className="space-y-lg p-lg">
            <div className="grid grid-cols-2 gap-sm xl:grid-cols-4">
              <Stat density="compact">
                <Stat.Label>Requests / min</Stat.Label>
                <Stat.Value>84.2k</Stat.Value>
                <Stat.Trend trend="up" value="+12.4%" color="success" />
              </Stat>
              <Stat density="compact">
                <Stat.Label>P95 latency</Stat.Label>
                <Stat.Value unit="ms">42</Stat.Value>
                <Stat.Trend trend="down" value="-8.1%" color="success" />
              </Stat>
              <Stat density="compact">
                <Stat.Label>Error rate</Stat.Label>
                <Stat.Value unit="%">0.04</Stat.Value>
                <Stat.Trend trend="down" value="-0.02" color="success" />
              </Stat>
              <Stat density="compact">
                <Stat.Label>Active rows</Stat.Label>
                <Stat.Value>9.8k</Stat.Value>
                <Stat.HelpText>virtualized viewport</Stat.HelpText>
              </Stat>
            </div>

            <div className="grid gap-sm lg:grid-cols-[1.45fr_1fr]">
              <Card>
                <CardContent>
                  <div className="flex items-start justify-between gap-sm">
                    <div>
                      <Eyebrow>Throughput</Eyebrow>
                      <Heading level={3} size="h4">
                        84,214
                      </Heading>
                    </div>
                    <Badge variant="soft" density="compact" color="success">
                      healthy
                    </Badge>
                  </div>
                  <Sparkline
                    data={THROUGHPUT}
                    width={420}
                    height={72}
                    ariaLabel="Requests per minute trend over the last twelve intervals"
                    className="mt-sm w-full"
                    animate={false}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <div className="flex items-center justify-between gap-sm">
                    <div className="flex items-center gap-xs">
                      <Boxes size={16} aria-hidden="true" className="text-primary" />
                      <Text as="p" variant="caption" color="neutral">
                        <strong>Error budget</strong>
                      </Text>
                    </div>
                    <Badge variant="outline" density="compact">
                      0.04%
                    </Badge>
                  </div>
                  <Sparkline
                    data={ERROR_RATE}
                    width={240}
                    height={72}
                    color="success"
                    ariaLabel="Error rate trend declining over the last twelve intervals"
                    className="mt-sm w-full"
                    animate={false}
                  />
                  <Text as="p" variant="caption" className="mt-xs">
                    SLO healthy · last 24h
                  </Text>
                </CardContent>
              </Card>
            </div>

            <Card className="overflow-hidden">
              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Service</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell">
                      Region
                    </TableHead>
                    <TableHead scope="col">Latency</TableHead>
                    <TableHead scope="col">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ROWS.map((row) => (
                    <TableRow key={row.service}>
                      <StrongCell>{row.service}</StrongCell>
                      <MutedCell className="hidden sm:table-cell">{row.region}</MutedCell>
                      <CodeCell>{row.latency}</CodeCell>
                      <TableCell>
                        <Badge
                          variant="soft"
                          density="compact"
                          color={row.status === "Warning" ? "warning" : "success"}
                        >
                          {row.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        </div>
      </Card>
      <Text as="p" variant="caption" className="mt-sm text-center">
        The frame above is built entirely from ShinUI server components. The live data demo below is
        the only custom data island on this page.
      </Text>
    </section>
  );
}
