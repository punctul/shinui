import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Button } from "@punctul/core/button";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { Checkbox } from "@punctul/core/checkbox";
import { Input } from "@punctul/core/input";
import { RadioGroup, RadioGroupItem } from "@punctul/core/radio-group";
import { NativeSelect } from "@punctul/core/select/native";
import { Slider } from "@punctul/core/slider";
import { Switch } from "@punctul/core/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Textarea } from "@punctul/core/textarea";
import { InlineCode, Text } from "@punctul/core/typography";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell, StrongCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Component states — ShinUI",
  description:
    "State matrix for ShinUI components: standard states, field anatomy and validation, built-in async feedback, and density inheritance.",
  path: "/docs/states",
});

const STATES_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "states", label: "Standard states" },
  { id: "fields", label: "Field anatomy & validation" },
  { id: "async", label: "Async & loading states" },
  { id: "density", label: "Density behavior" },
];

const STANDARD_STATES = [
  {
    state: "Default",
    exposure: "density tokens",
    behavior:
      "Resting surface, outline, and text come from component tokens; no ad-hoc classes or inline colors.",
  },
  {
    state: "Hover / active",
    exposure: ":hover, :active",
    behavior:
      "Pointer-only affordance scoped to fine pointers. Hover never carries meaning or the only path to an action.",
  },
  {
    state: "Focus",
    exposure: ":focus-visible",
    behavior:
      "Outline built from --shin-focus-width, --shin-focus-offset, and --shin-focus-color (which follows --shin-ring).",
  },
  {
    state: "Disabled",
    exposure: 'disabled / aria-disabled="true"',
    behavior:
      "Opacity from --shin-disabled-opacity with a not-allowed cursor. aria-disabled keeps focusable controls discoverable while blocking activation.",
  },
  {
    state: "Invalid",
    exposure: 'error prop / aria-invalid="true"',
    behavior:
      'Sets data-invalid="true", wires aria-describedby to the message, and styles the boundary with the danger intent.',
  },
  {
    state: "Required",
    exposure: "required / aria-required",
    behavior:
      "Native constraint validation; labels render the required marker and assistive tech announces the field as required.",
  },
  {
    state: "Selected / checked",
    exposure: ":checked, aria-selected, data-selected",
    behavior:
      "Native attributes and data attributes drive styling. State classes are never concatenated dynamically.",
  },
  {
    state: "Loading",
    exposure: 'loading prop / aria-busy="true"',
    behavior:
      "Component-owned spinner, skeleton, or status row with a busy flag; see the async matrix below.",
  },
] as const;

const ASYNC_ROWS = [
  {
    component: "ButtonInteractive",
    props: "loading, loadingText",
    behavior:
      "Spinner replaces the leading slot (or overlays the label), clicks are blocked, and aria-disabled + aria-busy are set while loading. Import from @punctul/core/button/interactive.",
  },
  {
    component: "FormSubmit",
    props: "Form pending / useFormStatus",
    behavior:
      "Disables itself, sets aria-busy, and renders a spinner while a form action or onSubmit promise is pending.",
  },
  {
    component: "DataTable",
    props: "loading, labels.loading, emptyContent, defaultPageSize, pageSizeOptions",
    behavior:
      "Skeleton rows plus a polite loading announcement while data loads; emptyContent covers empty results; page sizes are explicit.",
  },
  {
    component: "Select",
    props: "loading, loadingContent, errorContent, emptyContent, clearable, clearLabel",
    behavior:
      "Loading and error rows (role=status / role=alert) replace items and the trigger sets aria-busy; emptyContent covers no items; clearable adds a labelled clear action.",
  },
  {
    component: "Combobox",
    props: "loading, loadingContent, errorContent, clearable, clearLabel",
    behavior:
      "Popup swaps options for loading (role=status) or error (role=alert) rows while trigger and input mark aria-busy; clearable adds a labelled clear action.",
  },
  {
    component: "Command",
    props: "loading, loadingLabel, onSearch",
    behavior:
      "CommandList renders a role=status loading row; pending onSearch calls set loading automatically.",
  },
  {
    component: "Charts",
    props: "loading, error, emptyContent",
    behavior:
      "Every chart family shares the same ChartStateProps loading, error, and empty placeholders before marks render.",
  },
  {
    component: "TreeView",
    props: "loadChildren, loadingLabel, errorLabel, retryLabel",
    behavior:
      "Expanding a lazy node shows a loading row; a rejected load shows an error row with a keyboard-accessible retry button.",
  },
  {
    component: "Steps",
    props: 'state="loading", loading',
    behavior:
      "Step marker switches to a spinner, sets data-loading and aria-busy, and keeps any paused state for after the work settles.",
  },
  {
    component: "Toast",
    props: "loading, toast.loading(), toast.promise()",
    behavior:
      "Spinner replaces the variant glyph and the toast sets aria-busy; update the same toast id when work resolves or rejects.",
  },
] as const;

export default function StatesPage() {
  return (
    <DocsPageShell toc={STATES_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Component states"
        breadcrumb="Component states"
        breadcrumbHref="/docs"
        description={
          <>
            How ShinUI exposes interaction, validation, async, and density states across the
            library. States ride on native attributes, ARIA, and <InlineCode>data-*</InlineCode>{" "}
            hooks, so styling stays in tokens instead of ad-hoc class names.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact">
              State matrix
            </Badge>
            <Badge variant="outline" density="compact">
              Native attributes + ARIA
            </Badge>
            <Badge variant="outline" density="compact">
              3 densities
            </Badge>
          </>
        }
      >
        <DocSection
          id="states"
          title="Standard states"
          description="Every interactive component maps these states to platform attributes before adding component behavior."
        >
          <Table density="compact" aria-label="Standard component states">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">State</TableHead>
                <TableHead scope="col">How it is exposed</TableHead>
                <TableHead scope="col">Behavior</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {STANDARD_STATES.map((row) => (
                <TableRow key={row.state}>
                  <StrongCell>{row.state}</StrongCell>
                  <TableCell>
                    <InlineCode>{row.exposure}</InlineCode>
                  </TableCell>
                  <MutedCell>{row.behavior}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-lg grid grid-cols-1 gap-md md:grid-cols-2">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Pointer &amp; touch</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Hover and press styles are scoped to fine pointers so touch devices do not keep
                  sticky hover states. On coarse pointers, interactive controls promote to the 44px{" "}
                  <InlineCode>--shin-touch-target</InlineCode>; density changes control height, not
                  that minimum target.
                </Text>
              </CardContent>
            </Card>
            <Card density="compact">
              <CardHeader>
                <CardTitle>Reduced motion</CardTitle>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Under <InlineCode>prefers-reduced-motion: reduce</InlineCode> duration tokens
                  collapse to 1ms and loops run once, so transition-end handlers still fire while
                  motion stops.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="fields"
          title="Field anatomy & validation"
          description="Labels, helper text, and errors share the same wiring across native and custom fields."
        >
          <div className="grid grid-cols-1 gap-md md:grid-cols-2">
            <Card density="compact">
              <CardHeader>
                <CardTitle>Helper text</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  label="Workspace name"
                  placeholder="acme-prod"
                  description="Shown in the sidebar and billing receipts."
                />
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Validation error</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  label="Workspace slug"
                  defaultValue="Admin Team"
                  error="Use lowercase letters, numbers, and single hyphens."
                />
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Character count</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  label="Release notes"
                  defaultValue="Rollout complete."
                  maxLength={140}
                  showCount
                  description="Optional. Max 140 characters, shared on the overview."
                />
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Disabled &amp; required</CardTitle>
              </CardHeader>
              <CardContent className="space-y-md">
                <Input
                  label="API key"
                  defaultValue="sk_live_••••"
                  disabled
                  description="Managed by your organization."
                />
                <Input
                  label="Team name"
                  required
                  placeholder="Platform"
                  description="Required to create the workspace."
                />
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Native select</CardTitle>
              </CardHeader>
              <CardContent className="space-y-md">
                <NativeSelect
                  label="Deployment region"
                  defaultValue="eu-central-1"
                  description="Choose the region closest to your users."
                >
                  <option value="us-east-1">US East (Virginia)</option>
                  <option value="eu-central-1">Frankfurt (eu-central-1)</option>
                  <option value="ap-southeast-1">Singapore (ap-southeast-1)</option>
                </NativeSelect>
                <NativeSelect
                  label="Environment"
                  required
                  placeholder="Select an environment"
                  error="Select an environment before saving."
                >
                  <option value="staging">Staging</option>
                  <option value="production">Production</option>
                </NativeSelect>
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Checkbox &amp; switch</CardTitle>
              </CardHeader>
              <CardContent className="space-y-md">
                <Checkbox
                  label="Auto-deploy on tags"
                  description="Runs the pipeline when a version tag is pushed."
                  defaultChecked
                />
                <Switch label="Failure alerts" error="Enable at least one notification channel." />
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Radio group</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup
                  label="Theme"
                  description="Applies to this workspace."
                  defaultValue="system"
                  variant="soft"
                  orientation="horizontal"
                >
                  <RadioGroupItem value="light" label="Light" />
                  <RadioGroupItem value="dark" label="Dark" />
                  <RadioGroupItem value="system" label="System" />
                </RadioGroup>
              </CardContent>
            </Card>

            <Card density="compact">
              <CardHeader>
                <CardTitle>Slider</CardTitle>
              </CardHeader>
              <CardContent>
                <Slider
                  label="CPU limit"
                  defaultValue={60}
                  description="Percent of a CPU core per worker replica."
                  showValue
                />
              </CardContent>
            </Card>
          </div>

          <Text variant="muted" className="mt-sm">
            Fields share <InlineCode>label</InlineCode>, <InlineCode>description</InlineCode> (the
            canonical helper prop; <InlineCode>helperText</InlineCode> is a deprecated alias),{" "}
            <InlineCode>error</InlineCode>, and <InlineCode>density</InlineCode>.{" "}
            <InlineCode>InputInteractive</InlineCode> from{" "}
            <InlineCode>@punctul/core/input/interactive</InlineCode> adds{" "}
            <InlineCode>clearable</InlineCode> and <InlineCode>revealPassword</InlineCode> actions
            to the same anatomy; Select and Combobox add <InlineCode>clearable</InlineCode> and{" "}
            <InlineCode>clearLabel</InlineCode>.
          </Text>
        </DocSection>

        <DocSection
          id="async"
          title="Async & loading states"
          description="Components that own async or empty feedback expose it as props with busy and live semantics built in."
        >
          <Table density="compact" aria-label="Built-in async and loading states">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Component</TableHead>
                <TableHead scope="col">Props / entrypoint</TableHead>
                <TableHead scope="col">What renders</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ASYNC_ROWS.map((row) => (
                <TableRow key={row.component}>
                  <TableCell>
                    <InlineCode>{row.component}</InlineCode>
                  </TableCell>
                  <TableCell>
                    <InlineCode>{row.props}</InlineCode>
                  </TableCell>
                  <MutedCell>{row.behavior}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Alert variant="soft" color="info" density="compact" className="mt-lg">
            <AlertTitle>Uploads and other composed async flows</AlertTitle>
            <AlertDescription>
              <Text variant="muted">
                <InlineCode>Dropzone</InlineCode> validates files and surfaces rejections, but it
                does not own a queue or progress bar. Compose it with{" "}
                <InlineCode>Progress</InlineCode>, <InlineCode>Alert</InlineCode>, and{" "}
                <InlineCode>List</InlineCode> as in the file upload recipe.
              </Text>
            </AlertDescription>
          </Alert>
          <div className="mt-md">
            <Button href="/docs/recipes/upload" variant="outline" density="compact">
              File upload recipe
            </Button>
          </div>
        </DocSection>

        <DocSection
          id="density"
          title="Density behavior"
          description="Compact, default, and ultra render the same components with explicit props or an ancestor data-density wrapper."
        >
          <Text variant="muted">
            Default-density components omit <InlineCode>data-density</InlineCode> when the prop is
            omitted and inherit from the nearest <InlineCode>[data-density]</InlineCode> wrapper or
            the root default; an explicit <InlineCode>density</InlineCode> prop emits the attribute
            and overrides the wrapper.
          </Text>
          <Text variant="muted" className="mt-sm">
            Compact-default data components (<InlineCode>Table</InlineCode>,{" "}
            <InlineCode>DataTable</InlineCode>, <InlineCode>VirtualList</InlineCode>,{" "}
            <InlineCode>InfiniteList</InlineCode>, <InlineCode>TreeView</InlineCode>,{" "}
            <InlineCode>Command</InlineCode>, <InlineCode>CodeBlock</InlineCode>,{" "}
            <InlineCode>DescriptionList</InlineCode>, <InlineCode>Timeline</InlineCode>) keep
            emitting <InlineCode>data-density=&quot;compact&quot;</InlineCode> unless you pass an
            explicit <InlineCode>density</InlineCode> — set it on those components to override a
            wrapper.
          </Text>
          <Text variant="muted" className="mt-sm">
            Portalled overlays render under <InlineCode>document.body</InlineCode> outside the
            wrapper, so when <InlineCode>density</InlineCode> is omitted they resolve the nearest{" "}
            <InlineCode>[data-density]</InlineCode> ancestor of their trigger at open time and emit
            that tier; an explicit prop still wins. Overlays without a trigger anchor fall back to
            the root default, and the opt-in portalled Toaster uses root defaults (an inline Toaster
            inherits normally). Native dialog modals render in place and inherit through the DOM.
          </Text>

          <Card density="compact" className="mt-lg">
            <CardHeader>
              <CardTitle>Wrapper inheritance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-sm">
              <div data-density="compact" className="flex flex-wrap items-center gap-sm">
                <Button>Compact from wrapper</Button>
                <Input aria-label="Compact input from wrapper" placeholder="Inherits compact" />
                <Badge variant="soft" color="accent">
                  Inherits compact
                </Badge>
                <Button density="default">Explicit default</Button>
              </div>
              <Text variant="caption" color="muted">
                The wrapper sets the tier for children without a density prop; the explicit default
                button opts out.
              </Text>
            </CardContent>
          </Card>

          <div className="mt-md flex flex-wrap items-center gap-sm">
            <Button href="/docs/foundations" variant="outline" density="compact">
              Design foundations
            </Button>
            <Button href="/docs/theming" variant="ghost" density="compact">
              Theming &amp; tokens
            </Button>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/states" />
      </OverviewPage>
    </DocsPageShell>
  );
}
