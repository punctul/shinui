import { Alert, AlertDescription, AlertTitle } from "@punctul/core/alert";
import { Badge } from "@punctul/core/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { InlineCode, Text } from "@punctul/core/typography";
import { SHIN_ICON_SIZES as ICONS } from "@punctul/tokens";
import { Accessibility, Eye, Keyboard, ShieldCheck } from "lucide-react";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { GuidePager } from "@/components/docs/GuidePager";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { MutedCell, StrongCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { buildPageMetadata } from "@/lib/doc-metadata";

export const metadata = buildPageMetadata({
  title: "Accessibility — ShinUI",
  description:
    "ShinUI accessibility baseline: native semantics, keyboard paths, focus management, overlay stacking, chart data tables, reduced motion, and testing.",
  path: "/docs/accessibility",
});

const A11Y_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "native", label: "Native primitives" },
  { id: "keyboard", label: "Keyboard paths" },
  { id: "focus", label: "Focus & overlays" },
  { id: "charts", label: "Charts" },
  { id: "motion", label: "Reduced motion" },
  { id: "testing", label: "Testing" },
];

const KEYBOARD_ROWS = [
  ["Tab / Shift+Tab", "Move focus through the page and composite widgets."],
  ["Escape", "Dismiss the topmost overlay or exit a transient interaction."],
  ["Arrow keys", "Move within menus, tabs, listboxes, and chart data points."],
  ["Home / End", "Jump to the first or last item in a composite widget."],
  ["Enter / Space", "Activate the focused control."],
  ["Typeahead", "Jump to an option in select, combobox, and menu patterns."],
] as const;

const NATIVE_ROWS = [
  // shinui-dogfood: allow this table documents the native <dialog> platform primitive
  ["Modal", "<dialog> + showModal()", "Top layer, backdrop, Escape, focus containment."],
  ["Accordion", '<details name="...">', "Native disclosure, shared single-open group."],
  ["Switch", '<input type="checkbox" role="switch">', "Native checked state and form submission."],
  [
    "Form validation",
    "HTML5 constraint validation",
    "required, pattern, min/max, custom messages.",
  ],
  ["Navigation", "<nav> + anchors", "Landmark semantics and native link behavior."],
] as const;

export default function AccessibilityPage() {
  return (
    <DocsPageShell toc={A11Y_TOC}>
      <OverviewPage
        eyebrow="Foundations"
        title="Accessibility"
        breadcrumb="Accessibility"
        breadcrumbHref="/docs"
        description={
          <>
            ShinUI targets WCAG 2.1 AA with semantic HTML first. The component layer adds the
            keyboard, focus, and announcement behavior that native elements cannot express on their
            own.
          </>
        }
        badges={
          <>
            <Badge variant="soft" density="compact" startSlot={<Accessibility size={ICONS.xs} />}>
              WCAG 2.1 AA
            </Badge>
            <Badge variant="outline" density="compact" startSlot={<Keyboard size={ICONS.xs} />}>
              keyboard first
            </Badge>
            <Badge variant="outline" density="compact" startSlot={<Eye size={ICONS.xs} />}>
              visible focus
            </Badge>
          </>
        }
      >
        <Alert color="success" className="mb-xl">
          <AlertTitle>Accessibility is a baseline, not a certification</AlertTitle>
          <AlertDescription>
            <Text variant="muted">
              Automated axe checks and keyboard tests catch regressions, but they do not replace
              testing with assistive technology users. Treat the patterns here as a starting point
              for your own audit.
            </Text>
          </AlertDescription>
        </Alert>

        <DocSection
          id="native"
          title="Native primitives"
          description="Use the browser's semantics before adding JavaScript behavior."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Pattern</TableHead>
                <TableHead scope="col">Platform primitive</TableHead>
                <TableHead scope="col">What it provides</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {NATIVE_ROWS.map(([pattern, primitive, provides]) => (
                <TableRow key={pattern}>
                  <StrongCell>{pattern}</StrongCell>
                  <TableCell>
                    <InlineCode>{primitive}</InlineCode>
                  </TableCell>
                  <MutedCell>{provides}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DocSection>

        <DocSection
          id="keyboard"
          title="Keyboard paths"
          description="Every interactive component must be fully operable without a pointer."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Key</TableHead>
                <TableHead scope="col">Behavior</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {KEYBOARD_ROWS.map(([key, behavior]) => (
                <TableRow key={key}>
                  <TableCell>
                    <InlineCode>{key}</InlineCode>
                  </TableCell>
                  <MutedCell>{behavior}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DocSection>

        <DocSection
          id="focus"
          title="Focus & overlays"
          description="Only the topmost overlay should react to Escape."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <ShieldCheck size={ICONS.md} aria-hidden="true" className="text-success" />
                  <CardTitle>Focus containment</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Modal uses the native top layer and a focus trap. On close, focus returns to the
                  trigger. Menus and listboxes use a roving tabindex so the group has one tab stop
                  and arrow keys move within it.
                </Text>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <div className="flex items-center gap-sm">
                  <Keyboard size={ICONS.md} aria-hidden="true" className="text-primary" />
                  <CardTitle>Overlay stack</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <Text variant="muted">
                  Nested surfaces register in an overlay stack. Escape dismisses only the topmost
                  surface, and restoring focus walks back through the stack in order.
                </Text>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="charts"
          title="Charts"
          description="A visual chart still needs a non-visual representation."
        >
          <List marker="none" tone="muted">
            <ListItem>Charts render a visually hidden semantic data table by default.</ListItem>
            <ListItem>Interactive charts expose keyboard data-point navigation.</ListItem>
            <ListItem>Tooltips announce values through a live region.</ListItem>
            <ListItem>Decorative chart motion is disabled under reduced motion.</ListItem>
            <ListItem>
              Charts accept an explicit <InlineCode>ariaLabel</InlineCode> for context.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="motion"
          title="Reduced motion"
          description="Token-driven motion collapses without breaking exit timing."
        >
          <Text>
            Under <InlineCode>prefers-reduced-motion: reduce</InlineCode>, every{" "}
            <InlineCode>--shin-duration-*</InlineCode> token becomes <InlineCode>1ms</InlineCode>{" "}
            and infinite loops cap at one iteration. Exit animations still fire their end events, so
            presence and overlay cleanup remain correct.
          </Text>
        </DocSection>

        <DocSection
          id="testing"
          title="Testing"
          description="The docs app runs automated checks on every documented page."
        >
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Automated checks</CardTitle>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>Playwright smoke tests for every route.</ListItem>
                  <ListItem>
                    axe-core WCAG 2.1 A/AA scans with serious/critical failures blocking.
                  </ListItem>
                  <ListItem>
                    Interaction tests for dialogs, menus, tabs, and selection controls.
                  </ListItem>
                  <ListItem>Performance tests for the virtual list and data table.</ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>What to add in your app</CardTitle>
              </CardHeader>
              <CardContent>
                <List marker="none" tone="muted">
                  <ListItem>Keyboard-only walkthroughs of your critical flows.</ListItem>
                  <ListItem>Screen reader testing for custom composite widgets.</ListItem>
                  <ListItem>Color contrast checks against your brand tokens.</ListItem>
                  <ListItem>Reduced-motion and zoom/reflow checks.</ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <GuidePager currentHref="/docs/accessibility" />
      </OverviewPage>
    </DocsPageShell>
  );
}
