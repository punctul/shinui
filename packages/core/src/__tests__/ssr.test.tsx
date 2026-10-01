import { describe, expect, test } from "bun:test";
import { renderToString } from "react-dom/server";
import { Alert, AlertDescription, AlertTitle } from "../alert";
import { Badge } from "../badge";
import { BarChart } from "../bar-chart";
import { Button } from "../button";
import { CandlestickChart } from "../candlestick-chart";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../card";
import { DatePicker } from "../date-picker";
import { DateTimePicker } from "../date-time-picker";
import { DonutChart } from "../donut-chart";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu";
import { EmptyState, EmptyStateDescription, EmptyStateTitle } from "../empty-state";
import { Form, FormControl, FormField, FormLabel, FormSubmit } from "../form";
import { GaugeChart } from "../gauge-chart";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../hover-card";
import { Kbd } from "../kbd";
import { LineChart } from "../line-chart";
import { List, ListItem } from "../list";
import { Progress } from "../progress";
import { ScatterChart } from "../scatter-chart";
import { Separator } from "../separator";
import { Slider } from "../slider";
import { Sparkline } from "../sparkline";
import { Stat, StatLabel, StatValue } from "../stat";
import { StatusIndicator } from "../status-indicator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
import { Heading, InlineCode, Text } from "../typography";

describe("SSR smoke tests (renderToString)", () => {
  test("server components render static HTML on the server", () => {
    const html = renderToString(
      <Card>
        <CardHeader>
          <CardTitle>Revenue</CardTitle>
          <CardDescription>Last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <Stat>
            <StatLabel>MRR</StatLabel>
            <StatValue>$12,480</StatValue>
          </Stat>
          <Progress value={72} label="Migration" />
          <Badge>New</Badge>
          <StatusIndicator label="API" />
          <Kbd>⌘K</Kbd>
          <Separator />
          <Heading level={3}>Overview</Heading>
          <Text variant="muted">Updated hourly</Text>
          <InlineCode>bun test</InlineCode>
          <List marker="none" tone="muted">
            <ListItem>Server-safe</ListItem>
            <ListItem>Zero client JS</ListItem>
          </List>
        </CardContent>
        <CardFooter>
          <Button>View report</Button>
        </CardFooter>
      </Card>,
    );

    expect(html).toContain("shin-card");
    expect(html).toContain("shin-button");
    expect(html).toContain("shin-progress-container");
    expect(html).toContain("shin-status-indicator");
    expect(html).toContain("shin-heading");
    expect(html).toContain("shin-inline-code");
    expect(html).toContain("shin-list");
  });

  test("server charts render as pure SVG markup", () => {
    const html = renderToString(
      <div>
        <Sparkline data={[3, 5, 4, 8, 6]} />
        <DonutChart value={64} centerContent="64%" />
        <GaugeChart value={42} />
      </div>,
    );

    expect(html).toContain("<svg");
    expect(html).toContain("shin-sparkline");
    expect(html).toContain("shin-donut-chart-container");
    expect(html).toContain("shin-gauge-chart-container");
  });

  test("alert and empty state render without browser APIs", () => {
    const html = renderToString(
      <>
        <Alert>
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>Something happened.</AlertDescription>
        </Alert>
        <EmptyState>
          <EmptyStateTitle>No results</EmptyStateTitle>
          <EmptyStateDescription>Try another query.</EmptyStateDescription>
        </EmptyState>
      </>,
    );

    expect(html).toContain("shin-alert");
    expect(html).toContain("shin-empty-state");
  });

  test("table renders semantic markup", () => {
    const html = renderToString(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Region</TableHead>
            <TableHead>Revenue</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>APAC</TableCell>
            <TableCell>$48,200</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );

    expect(html).toContain("<table");
    expect(html).toContain("<thead");
    expect(html).toContain("<tbody");
    expect(html).toContain("shin-table-container");
  });

  test("renders server components with browser globals removed", () => {
    const saved = {
      window: Reflect.get(globalThis, "window"),
      document: Reflect.get(globalThis, "document"),
      navigator: Reflect.get(globalThis, "navigator"),
    };
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
    Reflect.deleteProperty(globalThis, "navigator");

    try {
      const html = renderToString(
        <div>
          <Button>Deploy</Button>
          <Badge>Stable</Badge>
          <Sparkline data={[1, 4, 2, 6]} />
          <Separator />
        </div>,
      );
      expect(html).toContain("shin-button");
      expect(html).toContain("shin-sparkline");
    } finally {
      Reflect.set(globalThis, "window", saved.window);
      Reflect.set(globalThis, "document", saved.document);
      Reflect.set(globalThis, "navigator", saved.navigator);
    }
  });

  test("renders key interactive components and charts cleanly under renderToString", () => {
    const html = renderToString(
      <div>
        <Form>
          <FormField name="email">
            <FormLabel>Email</FormLabel>
            <FormControl>
              <input type="email" />
            </FormControl>
          </FormField>
          <FormSubmit>Submit</FormSubmit>
        </Form>
        <Slider defaultValue={50} />
        <Tooltip>
          <TooltipTrigger>Tip</TooltipTrigger>
          <TooltipContent>Hint</TooltipContent>
        </Tooltip>
        <HoverCard>
          <HoverCardTrigger>Card</HoverCardTrigger>
          <HoverCardContent>Preview</HoverCardContent>
        </HoverCard>
        <DatePicker />
        <DateTimePicker />
        <DropdownMenu>
          <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Action</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <LineChart data={[10, 20, 30]} />
        <BarChart data={[10, 20, 30]} />
        <ScatterChart data={[{ x: 1, y: 2 }]} />
        <CandlestickChart data={[{ label: "D1", open: 10, high: 15, low: 8, close: 12 }]} />
      </div>,
    );

    expect(html).toContain("shin-form");
    expect(html).toContain("shin-slider-container");
    expect(html).toContain("shin-date-picker");
    expect(html).toContain("shin-chart-container");
  });
});
