import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { IconTile } from "@punctul/core/icon-tile";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { ArrowRight, Server, Smartphone, Sparkles } from "lucide-react";
import { Eyebrow } from "@/components/docs/Eyebrow";

const SERVER_ENTRIES = [
  "@punctul/core/button",
  "@punctul/core/card",
  "@punctul/core/table",
  "@punctul/core/chart",
] as const;

const CLIENT_ENTRIES = [
  "@punctul/core/button/interactive",
  "@punctul/core/modal",
  "@punctul/core/table/data",
  "@punctul/core/chart/interactive",
] as const;

const CLIENT_ISLAND_CODE = `"use client";

import { ButtonInteractive } from "@punctul/core/button/interactive";

export function SaveAction() {
  return <ButtonInteractive loading={false}>Save changes</ButtonInteractive>;
}`;

function EntryList({ entries }: { entries: readonly string[] }) {
  return (
    <List marker="none">
      {entries.map((entry) => (
        <ListItem key={entry}>
          <InlineCode>{entry}</InlineCode>
        </ListItem>
      ))}
    </List>
  );
}

export function ArchitectureSection() {
  return (
    <div className="space-y-lg">
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-sm">
              <Badge variant="soft" density="compact">
                Server boundary
              </Badge>
              <IconTile color="primary" aria-hidden="true">
                <Server size={ICONS.md} aria-hidden="true" />
              </IconTile>
            </div>
            <CardTitle>Render once, ship no runtime</CardTitle>
          </CardHeader>
          <CardContent className="space-y-sm">
            <EntryList entries={SERVER_ENTRIES} />
            <Text variant="muted">
              Static presentation runs in the RSC pass. No component JavaScript is sent to the
              browser for these entries.
            </Text>
          </CardContent>
        </Card>

        <div aria-hidden="true" className="hidden justify-center lg:flex">
          <ArrowRight size={ICONS.lg} aria-hidden="true" className="text-foreground-subtle" />
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-sm">
              <Badge variant="outline" density="compact">
                Client island
              </Badge>
              <IconTile color="accent" aria-hidden="true">
                <Smartphone size={ICONS.md} aria-hidden="true" />
              </IconTile>
            </div>
            <CardTitle>Opt in only where interaction lives</CardTitle>
          </CardHeader>
          <CardContent className="space-y-sm">
            <EntryList entries={CLIENT_ENTRIES} />
            <Text variant="muted">
              Every interactive entry has a dedicated subpath, so importing a dialog never pulls the
              entire component catalog into the client bundle.
            </Text>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <div className="grid gap-lg lg:grid-cols-[1fr_1.2fr] lg:items-start">
            <div className="space-y-sm">
              <div className="flex items-center gap-xs">
                <Sparkles size={ICONS.md} aria-hidden="true" className="text-accent" />
                <Eyebrow>The boundary is the API</Eyebrow>
              </div>
              <Text>
                A server component is the default. When a component needs state, effects, or browser
                APIs, it lives in a client subpath — the parent never becomes client-only just to
                host one interaction.
              </Text>
            </div>
            <CodeBlock code={CLIENT_ISLAND_CODE} language="tsx" filename="save-action.tsx" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
