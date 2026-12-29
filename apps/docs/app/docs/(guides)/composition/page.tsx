import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Boxes, Layers, ShieldCheck } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Composition & slots — ShinUI",
  description:
    "How ShinUI components expose children, subcomponents, slots, and render callbacks so you can customize them without leaving the component.",
  path: "/docs/composition",
});

const COMPOSITION_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "model", label: "Composition model" },
  { id: "children", label: "Children & subcomponents" },
  { id: "slots", label: "Slots & render callbacks" },
  { id: "boundaries", label: "Overlap decisions" },
  { id: "checklist", label: "Review checklist" },
];

const COMPOUND_CODE = `import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";

<Card>
  <CardHeader>
    <CardTitle>Deployment</CardTitle>
  </CardHeader>
  <CardContent>
    <Alert color="warning">
      <AlertTitle>Rollback pending</AlertTitle>
      <AlertDescription>Approve or reject within 10 minutes.</AlertDescription>
    </Alert>
  </CardContent>
</Card>`;

const SLOT_CODE = `import { Step, Steps } from "@punctul/core/steps";

<Steps>
  <Step
    title="Build"
    state="complete"
    marker={<span aria-hidden="true">OK</span>}
  />
</Steps>`;

const RENDER_ITEM_CODE = `import { Button } from "@punctul/core/button";
import { Transfer } from "@punctul/core/transfer";

<Transfer
  data={teams}
  titleAs="h4"
  renderItem={(item, state) => (
    <Button
      variant={state.checked ? "soft" : "outline"}
      density="compact"
      disabled={state.disabled}
      onClick={() => state.onCheckedChange(!state.checked)}
    >
      {item.label}
    </Button>
  )}
/>`;

export default function CompositionPage() {
  return (
    <DocsPageShell toc={COMPOSITION_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Composition & slots"
        breadcrumb="Composition & slots"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI components are customizable by composition first. Every fixed visual region
            exposes a children, subcomponent, slot prop, or render callback so you can replace it
            without forking the component.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" startSlot={<Layers size={ICONS.xs} />}>
              children first
            </Badge>
            <Badge variant="outline" density="compact" startSlot={<Boxes size={ICONS.xs} />}>
              slots &amp; render props
            </Badge>
            <Badge variant="outline" density="compact" startSlot={<ShieldCheck size={ICONS.xs} />}>
              no hidden children
            </Badge>
          </>
        }
      >
        <DocSection
          id="model"
          title="Composition model"
          description="One mental model across display primitives, interactive widgets, and data presets."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Display components</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Use <InlineCode>children</InlineCode> and named subcomponents first. Convenience
                  props such as <InlineCode>title</InlineCode> or <InlineCode>as</InlineCode> are
                  optional sugar, never the only path.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Stateful widgets</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  The shell accepts <InlineCode>children</InlineCode> or a{" "}
                  <InlineCode>render*</InlineCode> callback; data-array presets build on that shell
                  and stay available for the simple case.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Triggers &amp; elements</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Replace a trigger with the <InlineCode>render</InlineCode> prop (for example{" "}
                  <InlineCode>{"render={<Button />}"}</InlineCode>
                  ). ShinUI never injects props into arbitrary children.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Data arrays are presets</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Charts, tables, and calendars take data because the data is the shape. Layout
                  widgets such as <InlineCode>Transfer</InlineCode> keep a composition path.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="children"
          title="Children & subcomponents"
          description="Large regions use compound children; the markup stays semantic and RSC-safe."
        >
          <div className="grid grid-cols-1 gap-lg lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-md">
              <Text>
                Components such as <InlineCode>Card</InlineCode>, <InlineCode>Alert</InlineCode>,{" "}
                <InlineCode>EmptyState</InlineCode>, and <InlineCode>DescriptionList</InlineCode>{" "}
                render exactly the children you pass. Shared structure is provided by named parts:
                you can reorder, omit, or replace any region.
              </Text>
              <List marker="disc" tone="muted">
                <ListItem>Subcomponents render the shared classes and tokens.</ListItem>
                <ListItem>Unknown children pass through untouched.</ListItem>
              </List>
            </div>
            <CodeBlock code={COMPOUND_CODE} language="tsx" filename="composition.tsx" />
          </div>
        </DocSection>

        <DocSection
          id="slots"
          title="Slots & render callbacks"
          description="When a widget owns state, fixed chrome is replaced through slots or render props."
        >
          <div className="space-y-lg">
            <div>
              <Text>
                Slot props are named <InlineCode>*Slot</InlineCode> and replace one fixed region:{" "}
                <InlineCode>TimelineItem.headerSlot</InlineCode>,{" "}
                <InlineCode>Step.marker</InlineCode>, and <InlineCode>Stat.Trend</InlineCode> icon
                overrides.
              </Text>
              <CodeBlock
                code={SLOT_CODE}
                language="tsx"
                filename="step-marker.tsx"
                className="mt-md"
              />
            </div>

            <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
              <div>
                <Text>
                  <InlineCode>Transfer</InlineCode> exposes <InlineCode>renderItem</InlineCode> for
                  custom rows and <InlineCode>titleAs</InlineCode> for panel heading levels.
                </Text>
                <CodeBlock
                  code={RENDER_ITEM_CODE}
                  language="tsx"
                  filename="transfer-item.tsx"
                  className="mt-md"
                />
              </div>
              <div>
                <Text>
                  Filtering is composed from <InlineCode>Popover</InlineCode>,{" "}
                  <InlineCode>Combobox</InlineCode> or <InlineCode>NativeSelect</InlineCode>,{" "}
                  <InlineCode>Input</InlineCode>, and <InlineCode>Badge</InlineCode> rather than a
                  single filter widget.
                </Text>
              </div>
            </div>
          </div>
        </DocSection>

        <DocSection
          id="boundaries"
          title="Overlap decisions"
          description="When two components could do the same job, one owns the behavior and the other is a preset or removed duplicate."
        >
          <List marker="disc" tone="muted">
            <ListItem>
              <strong>View/mode switch → ToggleGroup.</strong> Use ToggleGroup (single, sliding
              indicator) for non-form view switchers, or RadioGroup with the soft variant for form
              values. SegmentedControl has been removed.
            </ListItem>
            <ListItem>
              <strong>Filters are composed.</strong> DataTableToolbar owns the table's light
              search/result/actions row; multi-field filters compose Popover, Combobox or
              NativeSelect, Input, and Badge directly.
            </ListItem>
            <ListItem>
              <strong>Thin presets are composed.</strong> Use Alert for banner-style notices, Button
              + DropdownMenu for split actions, Input type="time" for time-only fields, and
              Accordion with one item for single-panel disclosure.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="checklist"
          title="Review checklist"
          description="Use these before adding a new component or changing an existing region."
        >
          <List marker="disc" tone="muted">
            <ListItem>
              Every new visual region has a children, subcomponent, render* callback, or *Slot
              escape hatch.
            </ListItem>
            <ListItem>
              children is removed from the prop type or rendered; it is never destructured into an
              unused binding.
            </ListItem>
            <ListItem>
              Data-array props are optional when children or a render callback is provided.
            </ListItem>
            <ListItem>
              Slots follow *Slot; render callbacks follow render*; docs list every new prop.
            </ListItem>
            <ListItem>
              Overlapping components document their boundary and prefer deprecation or alias over
              removal before the next major.
            </ListItem>
          </List>
        </DocSection>

        <GuidePager currentHref="/docs/composition" />
      </OverviewPage>
    </DocsPageShell>
  );
}
