import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@punctul/core/card";
import { IconTile } from "@punctul/core/icon-tile";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Accessibility, ArrowRight, Palette } from "lucide-react";

export function TrustSection() {
  return (
    <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center gap-sm">
            <IconTile color="success" aria-hidden="true">
              <Accessibility size={ICONS.md} aria-hidden="true" />
            </IconTile>
            <Badge variant="soft" density="compact">
              Accessibility
            </Badge>
          </div>
          <CardTitle>Native semantics, complete keyboard paths</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            The platform carries the hard parts: <InlineCode>&lt;dialog&gt;</InlineCode> for the top
            layer, <InlineCode>&lt;details&gt;</InlineCode> for disclosure, and native form
            constraints for validation. ShinUI adds focus management, roving navigation, overlay
            stacking, and hidden data tables for charts.
          </Text>
          <List marker="none" tone="muted">
            <ListItem>WCAG 2.1 AA contrast pairs and visible focus rings.</ListItem>
            <ListItem>Escape dismisses only the topmost overlay.</ListItem>
            <ListItem>Charts expose a semantic data table by default.</ListItem>
            <ListItem>Reduced motion collapses token durations to 1ms.</ListItem>
          </List>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/accessibility"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Accessibility guide
          </Button>
        </CardFooter>
      </Card>

      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center gap-sm">
            <IconTile color="accent" aria-hidden="true">
              <Palette size={ICONS.md} aria-hidden="true" />
            </IconTile>
            <Badge variant="outline" density="compact">
              Theming
            </Badge>
          </div>
          <CardTitle>Tokens first, no CSS-in-JS runtime</CardTitle>
        </CardHeader>
        <CardContent className="space-y-md">
          <Text variant="muted">
            OKLCH primitives feed semantic intent tokens, then domain tokens for density, data
            tables, charts, and motion. Dark mode changes token values, not component APIs.
          </Text>
          <List marker="none" tone="muted">
            <ListItem>Three density scales: compact, default, ultra.</ListItem>
            <ListItem>Eight chart colors that adapt to light and dark.</ListItem>
            <ListItem>
              Optional Tailwind v4 bridge at <InlineCode>@punctul/tokens/tailwind</InlineCode>.
            </ListItem>
            <ListItem>No hardcoded hex values in component CSS.</ListItem>
          </List>
        </CardContent>
        <CardFooter>
          <Button
            href="/docs/theming"
            variant="outline"
            density="compact"
            rightSlot={<ArrowRight size={ICONS.sm} />}
          >
            Theming &amp; tokens
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
