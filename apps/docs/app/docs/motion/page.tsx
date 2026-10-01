import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Heading, InlineCode, Text } from "@punctul/core/typography";
import type { Metadata } from "next";
import { DocPager } from "@/components/docs/DocPager";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { CodeCell, MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { CounterDemo, TabsMotionDemo, ToastMotionDemo } from "@/content/motion/demos";
import type { PagerEntry } from "@/content/nav-index";

const MOTION_PAGER_ITEMS: readonly PagerEntry[] = [
  { href: "/docs/benchmarks", label: "Live Benchmarks (100k)", group: "Explore" },
  { href: "/docs/motion", label: "Motion System", group: "Explore" },
  { href: "/docs/cli", label: "CLI & Distribution", group: "Project" },
];

export const metadata: Metadata = {
  title: "Motion System — ShinUI",
  description:
    "ShinUI motion tokens, keyframe library, exit animations, and reduced-motion strategy for high-performance UI animation.",
};

const DURATIONS = [
  ["--shin-duration-instant", "100ms", "Micro feedback (command palette highlight)"],
  ["--shin-duration-fast", "150ms", "Hover, focus, overlay enter/exit"],
  ["--shin-duration-normal", "250ms", "Modal, popover, accordion expansion"],
  ["--shin-duration-slow", "300ms", "Drawer skin slides"],
  ["--shin-duration-slower", "500ms", "Button ripple"],
  ["--shin-duration-draw", "800ms", "Chart draw-in / value glide"],
  ["--shin-duration-spin", "650ms", "Spinner loop"],
  ["--shin-duration-shimmer", "1800ms", "Skeleton shimmer loop"],
  ["--shin-duration-pulse", "1500ms", "Skeleton pulse loop"],
  ["--shin-duration-ping", "1600ms", "Status radar ping loop"],
  ["--shin-duration-indeterminate", "1500ms", "Indeterminate progress loop"],
] as const;

const EASINGS = [
  ["--shin-ease-spring", "cubic-bezier(0.16, 1, 0.3, 1)", "Pop-ins, modal scale, value glides"],
  [
    "--shin-ease-spring-bounce",
    "linear(0, 0.25, 0.55, 0.85, 1.05, 1.12, 1.1, 1.05, 1.01, 1)",
    "Playful overshoot (counter pop, tab indicator, check draw)",
  ],
  ["--shin-ease-smooth", "cubic-bezier(0.4, 0, 0.2, 1)", "Color transitions, accordion, loops"],
  ["--shin-ease-out", "cubic-bezier(0, 0, 0.2, 1)", "Decorative loops (ping, ripple)"],
  ["--shin-ease-in-out", "cubic-bezier(0.4, 0, 0.6, 1)", "Symmetric loops (pulse)"],
  ["--shin-ease-linear", "linear", "Spinners, indeterminate progress"],
] as const;

const KEYFRAMES = [
  ["shin-fade-in / shin-fade-out", "Shared", "opacity"],
  ["shin-scale-in / shin-scale-out", "Shared", "opacity + scale"],
  ["shin-slide-in-from-{top,bottom}", "Shared", "opacity + translate"],
  ["shin-spin", "Shared", "rotate"],
  ["shin-chart-draw", "Shared (charts)", "stroke-dashoffset"],
  ["shin-bar-grow", "Shared (charts)", "scaleY"],
  ["shin-chart-pop-in / shin-chart-soft-in", "Shared (charts)", "opacity + scale (independent)"],
  ["shin-chart-fill-in", "Shared (charts)", "from-only stroke-dashoffset (rings/arcs)"],
  ["shin-modal-scale-in", "Modal", "opacity + scale/translateY"],
  ["shin-toast-slide", "Toast", "opacity + translateY/scale"],
  ["shin-tooltip-fade", "Tooltip", "opacity + scale"],
  ["shin-radar-ping", "StatusIndicator", "scale + opacity"],
] as const;

const MOTION_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "principles", label: "What we animate — and what we never do" },
  { id: "progressive", label: "Progressive & opt-in motion" },
  { id: "demos", label: "Live demos" },
  { id: "durations", label: "Duration tokens" },
  { id: "easings", label: "Easing tokens" },
  { id: "keyframes", label: "Keyframe library" },
  { id: "enter-exit", label: "Enter & exit animations" },
  { id: "reduced-motion", label: "Reduced motion" },
  { id: "performance", label: "Performance rules for contributors" },
];

export default function MotionPage() {
  return (
    <DocsPageShell toc={MOTION_TOC}>
      <OverviewPage
        eyebrow="Motion"
        title="Motion System"
        breadcrumb="Motion System"
        breadcrumbHref="/docs"
        description={
          <>
            Every animation in ShinUI is CSS-first (hardware-accelerated{" "}
            <InlineCode>transform</InlineCode>/<InlineCode>opacity</InlineCode>, Web Animations API
            only where exit timing must be observed). Motion is fully token-driven, so a single
            media query can neutralize it for users who prefer reduced motion.
          </>
        }
      >
        <DocSection
          id="principles"
          title="What we animate — and what we never do"
          description="Animation is limited to composited or paint-bounded properties. Layout-affecting properties are avoided entirely."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <Card>
              <CardHeader>
                <CardTitle>✅ Composited / paint-bounded</CardTitle>
              </CardHeader>
              <CardContent>
                <List tone="muted">
                  <ListItem>
                    <InlineCode>transform</InlineCode> (translate, scale, rotate)
                  </ListItem>
                  <ListItem>
                    <InlineCode>opacity</InlineCode>
                  </ListItem>
                  <ListItem>
                    <InlineCode>stroke-dashoffset</InlineCode> (chart draw / value glide)
                  </ListItem>
                  <ListItem>
                    <InlineCode>fill</InlineCode> / <InlineCode>stroke</InlineCode> color (short
                    hover feedback)
                  </ListItem>
                </List>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>🚫 Never animated</CardTitle>
              </CardHeader>
              <CardContent>
                <List tone="muted">
                  <ListItem>
                    <InlineCode>width</InlineCode> / <InlineCode>height</InlineCode> (layout)
                  </ListItem>
                  <ListItem>
                    <InlineCode>top</InlineCode> / <InlineCode>left</InlineCode> (layout)
                  </ListItem>
                  <ListItem>
                    <InlineCode>background-position</InlineCode> (per-frame paint)
                  </ListItem>
                  <ListItem>
                    <InlineCode>filter</InlineCode> (per-frame rasterization)
                  </ListItem>
                  <ListItem>
                    <InlineCode>transition: all</InlineCode> (unpredictable)
                  </ListItem>
                  <ListItem>
                    (exception: the Tabs sliding indicator transitions{" "}
                    <InlineCode>width</InlineCode>/<InlineCode>height</InlineCode> — a single
                    absolutely-positioned overlay, no sibling reflow)
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </div>
        </DocSection>

        <DocSection
          id="progressive"
          title="Progressive & opt-in motion"
          description="Scroll-driven, numeric, and gesture motion are opt-in and degrade gracefully."
        >
          <List tone="muted" className="gap-sm">
            <ListItem>
              <InlineCode>.shin-scroll-reveal</InlineCode> — scroll-driven reveal via{" "}
              <InlineCode>animation-timeline: view()</InlineCode>; zero JS, only active where
              supported and motion is allowed.
            </ListItem>
            <ListItem>
              <InlineCode>useAnimatedNumber</InlineCode> (from{" "}
              <InlineCode>@punctul/primitives/motion</InlineCode>) — the one sanctioned JS tween,
              for numeric counters (text cannot animate with CSS). Reduced-motion snaps.
            </ListItem>
            <ListItem>
              Gestures are always opt-in: <InlineCode>Modal dragToDismiss</InlineCode> and{" "}
              <InlineCode>Toaster swipeToDismiss</InlineCode> (default off).
            </ListItem>
            <ListItem>
              Theme switching crossfades via the View Transitions API when the browser supports it
              (this docs site), with graceful fallback.
            </ListItem>
          </List>
        </DocSection>

        <DocSection
          id="demos"
          title="Live demos"
          description="Try the shared motion primitives in the browser."
        >
          <div className="flex flex-col gap-2xl">
            <div>
              <Heading level={3} size="h4" className="mb-sm">
                Counter pop — value changes replay a scale keyframe via key remount
              </Heading>
              <CounterDemo />
            </div>
            <div>
              <Heading level={3} size="h4" className="mb-sm">
                Sliding tab indicator &amp; panel swap
              </Heading>
              <TabsMotionDemo />
            </div>
            <div>
              <Heading level={3} size="h4" className="mb-sm">
                Toast enter/exit &amp; stack shift
              </Heading>
              <ToastMotionDemo />
            </div>
          </div>
        </DocSection>

        <DocSection
          id="durations"
          title="Duration tokens"
          description="Use the token that matches the interaction; avoid one-off durations."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Token</TableHead>
                <TableHead scope="col">Value</TableHead>
                <TableHead scope="col">Use</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DURATIONS.map(([token, value, use]) => (
                <TableRow key={token}>
                  <CodeCell>{token}</CodeCell>
                  <CodeCell>{value}</CodeCell>
                  <MutedCell>{use}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text variant="muted" className="mt-sm">
            Shorthands: <InlineCode>--shin-transition-fast</InlineCode>,{" "}
            <InlineCode>--shin-transition-normal</InlineCode>,{" "}
            <InlineCode>--shin-transition-slow</InlineCode>,{" "}
            <InlineCode>--shin-transition-spring</InlineCode>.
          </Text>
        </DocSection>

        <DocSection
          id="easings"
          title="Easing tokens"
          description="Motion character comes from tokens, not per-component cubic-beziers."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Token</TableHead>
                <TableHead scope="col">Curve</TableHead>
                <TableHead scope="col">Use</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {EASINGS.map(([token, curve, use]) => (
                <TableRow key={token}>
                  <CodeCell>{token}</CodeCell>
                  <CodeCell>{curve}</CodeCell>
                  <MutedCell>{use}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DocSection>

        <DocSection
          id="keyframes"
          title="Keyframe library"
          description={
            <>
              Shared keyframes live in{" "}
              <InlineCode>packages/core/src/styles/animations.css</InlineCode> and follow the{" "}
              <InlineCode>shin-[component-]action[-direction]</InlineCode> naming convention.
              Infinite loops declare{" "}
              <InlineCode>
                animation-iteration-count: var(--shin-animation-iteration, infinite)
              </InlineCode>
              .
            </>
          }
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Keyframes</TableHead>
                <TableHead scope="col">Scope</TableHead>
                <TableHead scope="col">Properties</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {KEYFRAMES.map(([name, scope, props]) => (
                <TableRow key={name}>
                  <CodeCell>{name}</CodeCell>
                  <MutedCell>{scope}</MutedCell>
                  <MutedCell>{props}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DocSection>

        <DocSection
          id="enter-exit"
          title="Enter & exit animations"
          description={
            <>
              Overlays enter with a mount keyframe and exit via a{" "}
              <InlineCode>[data-state="closed"]</InlineCode> transition. The headless{" "}
              <InlineCode>usePresence</InlineCode> hook (from{" "}
              <InlineCode>@punctul/primitives/motion</InlineCode>) keeps the node mounted until its
              exit animation settles — so closing Popover, Tooltip, Select, Combobox, ContextMenu,
              DatePicker and Toast feels as polished as opening them. Modal relies on CSS{" "}
              <InlineCode>@starting-style</InlineCode> +{" "}
              <InlineCode>transition-behavior: allow-discrete</InlineCode> instead (zero JS).
            </>
          }
        >
          <CodeBlock
            language="tsx"
            code={`import { usePresence } from "@punctul/primitives/motion";

function Panel({ open }: { open: boolean }) {
  const { present, ref } = usePresence(open);
  if (!present) return null;
  return <div ref={ref} data-state={open ? "open" : "closed"}>{/* ... */}</div>;
}`}
          />
        </DocSection>

        <DocSection
          id="reduced-motion"
          title="Reduced motion"
          description={
            <>
              Under <InlineCode>prefers-reduced-motion: reduce</InlineCode>, every{" "}
              <InlineCode>--shin-duration-*</InlineCode> token collapses to{" "}
              <InlineCode>1ms</InlineCode> and <InlineCode>--shin-animation-iteration</InlineCode>{" "}
              becomes <InlineCode>1</InlineCode> — animations and transitions become instant but
              still fire their end events, so exit animations and{" "}
              <InlineCode>usePresence</InlineCode> keep working correctly. A belt-and-braces kill
              switch in <InlineCode>styles/base.css</InlineCode> disables overlay keyframes
              outright.
            </>
          }
        />

        <DocSection id="performance" title="Performance rules for contributors">
          <List tone="muted" className="gap-sm">
            <ListItem>
              Animate only composited properties; convert layout animations to{" "}
              <InlineCode>transform</InlineCode> (see Progress: <InlineCode>scaleX</InlineCode>{" "}
              instead of <InlineCode>width</InlineCode>).
            </ListItem>
            <ListItem>
              Position floating/pointer-following UI with{" "}
              <InlineCode>transform: translate(...)</InlineCode>, never{" "}
              <InlineCode>left</InlineCode>/<InlineCode>top</InlineCode> transitions.
            </ListItem>
            <ListItem>
              Every duration/easing comes from a token — no magic numbers, no{" "}
              <InlineCode>transition: all</InlineCode>.
            </ListItem>
            <ListItem>
              Infinite decorative loops must use{" "}
              <InlineCode>var(--shin-animation-iteration, infinite)</InlineCode>.
            </ListItem>
            <ListItem>
              Charts animate values with <InlineCode>stroke-dasharray</InlineCode>/
              <InlineCode>stroke-dashoffset</InlineCode> (plus{" "}
              <InlineCode>pathLength="1"</InlineCode> for draw-in) — no JS tweening. Every chart
              exposes an <InlineCode>animate</InlineCode> prop (default true) gating its entrance —
              sweeps, pops, staggers — all token-driven.
            </ListItem>
          </List>
        </DocSection>

        <DocPager
          items={MOTION_PAGER_ITEMS}
          currentHref="/docs/motion"
          ariaLabel="Motion pagination"
        />
      </OverviewPage>
    </DocsPageShell>
  );
}
