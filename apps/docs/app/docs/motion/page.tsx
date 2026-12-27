import { Card, CardContent, CardHeader, CardTitle } from "@punctul/core/card";
import { CodeBlock } from "@punctul/core/codeblock";
import { List, ListItem } from "@punctul/core/list";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@punctul/core/table";
import { Heading, InlineCode, Text } from "@punctul/core/typography";
import { DocPager } from "@/components/docs/DocPager";
import { DocSection } from "@/components/docs/DocSection";
import { DocsPageShell } from "@/components/docs/DocsPageShell";
import { OverviewPage } from "@/components/docs/OverviewPage";
import { CodeCell, MutedCell } from "@/components/docs/TableCellText";
import type { TocItem } from "@/components/docs/toc-types";
import { CounterDemo, TabsMotionDemo, ToastMotionDemo } from "@/content/motion/demos";
import type { PagerEntry } from "@/content/nav-index";
import { buildPageMetadata } from "@/lib/doc-metadata";

const MOTION_PAGER_ITEMS: readonly PagerEntry[] = [
  { href: "/docs/benchmarks", label: "Live benchmarks (100k)", group: "Explore" },
  { href: "/docs/motion", label: "Motion system", group: "Explore" },
  { href: "/docs/cli", label: "CLI & distribution", group: "Project" },
];

export const metadata = buildPageMetadata({
  title: "Motion system — ShinUI",
  description:
    "ShinUI motion tokens, keyframe library, exit animations, and reduced-motion strategy for high-performance UI animation.",
  path: "/docs/motion",
});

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
  ["--shin-duration-stagger", "40ms", "Staggered chart/mark entrance step"],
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

const TRANSITIONS = [
  ["--shin-transition-fast", "fast + smooth", "Micro feedback, hover/focus, palette highlight"],
  [
    "--shin-transition-normal",
    "normal + smooth",
    "Local surfaces: indicator, accordion, inline reveal",
  ],
  ["--shin-transition-slow", "slow + smooth", "Drawers, sheets, larger local transitions"],
  [
    "--shin-transition-spatial",
    "slow + smooth",
    "Spatial movement (camera/board/app-owned overlays)",
  ],
  ["--shin-motion-enter", "normal + spring", "Semantic entrance shorthand (SHIN_MOTIONS.enter)"],
  ["--shin-motion-exit", "fast + out", "Semantic exit shorthand (SHIN_MOTIONS.exit)"],
  ["--shin-motion-hover", "fast + smooth", "Semantic hover shorthand (SHIN_MOTIONS.hover)"],
  ["--shin-motion-expand", "normal + smooth", "Semantic expand shorthand (SHIN_MOTIONS.expand)"],
] as const;

const MOTION_ROLES = [
  [
    "Micro",
    "--shin-transition-fast",
    "150ms · smooth",
    "Hover, focus, color, instant palette feedback",
  ],
  ["Local", "--shin-transition-normal", "250ms · smooth", "Indicators, accordion, inline reveal"],
  [
    "Spatial",
    "--shin-transition-spatial",
    "300ms · smooth",
    "Drawers, sheets, board/camera transitions",
  ],
] as const;

const OVERLAY_MOTION = [
  [
    "Modal / AlertDialog",
    "dialog scale / drawer slide",
    "allow-discrete exit",
    "Reduced-motion media rule",
  ],
  [
    "Command / CommandDialog",
    "Modal enter",
    "usePresence + Modal exit",
    "Token collapse + Modal rule",
  ],
  [
    "Popover / ContextMenu / Dropdown / Menubar",
    "shin-floating-in",
    "useFloatingOverlay",
    "shared floating-surface rule",
  ],
  ["Toast", "shin-toast-slide", "useAnimatedList", "toast.css media + helper timers"],
  ["Tabs", "panel fade/translate", "CSS transition", "tabs.css media + token collapse"],
  ["ToggleGroup", "indicator slide", "CSS transition", "toggle-group.css media + token collapse"],
  [
    "TreeView",
    "row expand / drag highlight",
    "CSS transition",
    "tree-view.css media + token collapse",
  ],
] as const;

const KEYFRAMES = [
  ["shin-fade-in", "Shared", "opacity"],
  ["shin-rise-in", "Shared (entrance utility)", "opacity + translate"],
  ["shin-scale-in", "Shared", "opacity + scale"],
  ["shin-floating-in", "Shared", "opacity + translate + scale"],
  ["shin-slide-in-from-top / shin-slide-in-from-bottom", "Shared", "opacity + translate"],
  ["shin-tab-panel-in", "Shared", "opacity + translate"],
  ["shin-spin", "Shared", "rotate"],
  ["shin-chart-draw", "Shared (charts)", "stroke-dashoffset"],
  ["shin-bar-grow / shin-bar-grow-x", "Shared (charts)", "scaleY / scaleX"],
  ["shin-chart-pop-in / shin-chart-soft-in", "Shared (charts)", "opacity + scale (independent)"],
  ["shin-chart-fill-in", "Shared (charts)", "from-only stroke-dashoffset (rings/arcs)"],
  [
    "shin-modal-scale-in / shin-modal-backdrop-fade",
    "Modal",
    "opacity + scale/translateY; backdrop opacity",
  ],
  [
    "shin-toast-slide / shin-toast-progress / shin-toast-spin",
    "Toast",
    "opacity + translate; scaleX countdown; rotate",
  ],
  ["shin-shimmer / shin-shimmer-rtl", "Skeleton", "translateX"],
  ["shin-pulse", "Skeleton + Dropzone (identical copy)", "opacity"],
  // shinui-dogfood: allow the animation token name contains "shadow", not a utility class
  ["shin-scroll-shadow-in / shin-scroll-shadow-out", "ScrollArea (scroll-driven)", "opacity"],
  [
    "shin-scroll-fade-start-in / shin-scroll-fade-end-out",
    "ScrollArea (scroll-driven inline)",
    "mask fade length (documented exception)",
  ],
  ["shin-otp-caret-blink", "OtpInput active empty slot caret", "opacity"],
  ["shin-radar-ping", "StatusIndicator + Avatar (identical copy)", "scale + opacity"],
  [
    "shin-progress-indeterminate-anim / shin-progress-indeterminate-anim-rtl",
    "Progress",
    "translateX",
  ],
  ["shin-tree-expand", "TreeView", "grid-template-rows (documented exception) + opacity"],
  ["shin-calendar-slide-next / shin-calendar-slide-prev", "Calendar", "opacity + translate"],
  ["shin-form-message-appear", "Form", "opacity + translate"],
  ["shin-step-check-draw / shin-step-rail-fill", "Steps", "stroke-dashoffset; scaleY"],
  ["shin-button-ripple-anim", "Button", "transform + opacity"],
  ["shin-scroll-progress-native", "ScrollProgress", "scaleX (scroll-driven timeline)"],
] as const;

const MOTION_TOC: readonly TocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "principles", label: "What we animate — and what we never do" },
  { id: "progressive", label: "Progressive & opt-in motion" },
  { id: "demos", label: "Live demos" },
  { id: "durations", label: "Duration tokens" },
  { id: "roles", label: "Motion roles & transition tokens" },
  { id: "easings", label: "Easing tokens" },
  { id: "keyframes", label: "Keyframe library" },
  { id: "enter-exit", label: "Enter & exit animations" },
  { id: "overlay-matrix", label: "Overlay motion audit" },
  { id: "reduced-motion", label: "Reduced motion" },
  { id: "performance", label: "Performance rules for contributors" },
];

export default function MotionPage() {
  return (
    <DocsPageShell toc={MOTION_TOC}>
      <OverviewPage
        eyebrow="Motion"
        title="Motion system"
        breadcrumb="Motion system"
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
          description="Animation is limited to composited properties and cheap SVG paint, with a few documented single-container layout exceptions."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <Card>
              <CardHeader>
                <CardTitle>Composited / paint-bounded</CardTitle>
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
                    <InlineCode>fill</InlineCode> / <InlineCode>stroke</InlineCode> and SVG geometry
                    (<InlineCode>stroke-width</InlineCode>, <InlineCode>r</InlineCode>,{" "}
                    <InlineCode>x</InlineCode>/<InlineCode>y</InlineCode>) for short hover/focus
                    feedback
                  </ListItem>
                  <ListItem>
                    Colour, border and shadow transitions on hover/focus (paint-bounded, short)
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
                    Documented exceptions: the Tabs/RadioGroup/ToggleGroup sliding indicator
                    transitions <InlineCode>width</InlineCode>/<InlineCode>height</InlineCode> on a
                    single absolute overlay; Accordion, DataTable expand and TreeView reveal{" "}
                    <InlineCode>grid-template-rows: 0fr → 1fr</InlineCode> on one container track (a
                    single layout pass per toggle, no per-sibling reflow); Modal uses discrete{" "}
                    <InlineCode>display</InlineCode>/<InlineCode>overlay</InlineCode> transitions
                    with <InlineCode>allow-discrete</InlineCode>. Each exception carries a{" "}
                    <InlineCode>motion-contract-allow</InlineCode> marker and is enforced by{" "}
                    <InlineCode>check:motion</InlineCode>.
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
              <InlineCode>useFlipTransition</InlineCode> (Toast stack shifts, DataTable sort FLIP)
              is a no-op under reduced motion; DataTable and Form gates also read{" "}
              <InlineCode>useReducedMotion</InlineCode> directly.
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
            Composite transition tokens: <InlineCode>--shin-transition-fast</InlineCode>,{" "}
            <InlineCode>--shin-transition-normal</InlineCode>,{" "}
            <InlineCode>--shin-transition-slow</InlineCode>, and{" "}
            <InlineCode>--shin-transition-spatial</InlineCode>. They compose{" "}
            <InlineCode>--shin-duration-*</InlineCode> and <InlineCode>--shin-ease-*</InlineCode>{" "}
            and collapse automatically under reduced motion.
          </Text>
        </DocSection>

        <DocSection
          id="roles"
          title="Motion roles & transition tokens"
          description="Pick the role first, then use its composite transition token; app-owned overlays stay on the same scale."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Role</TableHead>
                <TableHead scope="col">Token</TableHead>
                <TableHead scope="col">Timing</TableHead>
                <TableHead scope="col">Use</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOTION_ROLES.map(([role, token, timing, use]) => (
                <TableRow key={role}>
                  <CodeCell>{role}</CodeCell>
                  <CodeCell>{token}</CodeCell>
                  <MutedCell>{timing}</MutedCell>
                  <MutedCell>{use}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Table density="compact" className="mt-md">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Transition token</TableHead>
                <TableHead scope="col">Composition</TableHead>
                <TableHead scope="col">Use</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRANSITIONS.map(([token, composition, use]) => (
                <TableRow key={token}>
                  <CodeCell>{token}</CodeCell>
                  <CodeCell>{composition}</CodeCell>
                  <MutedCell>{use}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
          <Text variant="muted" className="mt-sm">
            App-owned overlays can reuse <InlineCode>.shin-fade-in</InlineCode> and{" "}
            <InlineCode>.shin-rise-in</InlineCode> from{" "}
            <InlineCode>@punctul/core/styles.css</InlineCode>; both use the duration/easing tokens
            above and collapse to 1ms under reduced motion.
          </Text>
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
              <InlineCode>transition-behavior: allow-discrete</InlineCode> instead (zero JS). Exit
              pairing is required for dismissible overlays and transient surfaces; one-shot feedback
              entrances (badge pop, chart entrance, form message, step draw) may be entrance-only.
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
          id="overlay-matrix"
          title="Overlay motion audit"
          description="Every overlay pairs an entrance with an exit presence mechanism and a reduced-motion guarantee."
        >
          <Table density="compact">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Component</TableHead>
                <TableHead scope="col">Enter</TableHead>
                <TableHead scope="col">Exit / presence</TableHead>
                <TableHead scope="col">Reduced motion</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {OVERLAY_MOTION.map(([component, enter, exit, reduced]) => (
                <TableRow key={component}>
                  <CodeCell>{component}</CodeCell>
                  <MutedCell>{enter}</MutedCell>
                  <MutedCell>{exit}</MutedCell>
                  <MutedCell>{reduced}</MutedCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Text variant="muted" className="mt-sm">
            Contributor checklist: pair enter/exit states, keep nodes mounted via{" "}
            <InlineCode>usePresence</InlineCode>/<InlineCode>useFloatingOverlay</InlineCode>/
            <InlineCode>useAnimatedList</InlineCode>, use motion tokens only, cap infinite loops
            with <InlineCode>--shin-animation-iteration</InlineCode>, and add a reduced-motion test
            for any JS-driven timer.
          </Text>
        </DocSection>

        <DocSection
          id="reduced-motion"
          title="Reduced motion"
          description="Three layers keep reduced-motion handling safe and predictable."
        >
          <List tone="muted" className="gap-sm">
            <ListItem>
              <InlineCode>tokens.css</InlineCode> collapses every{" "}
              <InlineCode>--shin-duration-*</InlineCode> token to <InlineCode>1ms</InlineCode> and
              sets <InlineCode>--shin-animation-iteration</InlineCode> to <InlineCode>1</InlineCode>{" "}
              — token-driven motion becomes instant but still fires end events, so exit animations
              and <InlineCode>usePresence</InlineCode> keep working.
            </ListItem>
            <ListItem>
              Component stylesheets add local{" "}
              <InlineCode>prefers-reduced-motion: reduce</InlineCode> rules where a 1ms collapse is
              not enough (chart entrances, transform hover feedback, indeterminate progress, Toast
              countdown bar).
            </ListItem>
            <ListItem>
              <InlineCode>styles/base.css</InlineCode> is the final kill switch for overlay
              keyframes/transitions, and the shared floating surface/modal stylesheets add
              matching-specificity rules so overlays never animate. JS motion respects{" "}
              <InlineCode>useReducedMotion</InlineCode> inside React and the pure{" "}
              <InlineCode>prefersReducedMotion()</InlineCode> helper (from{" "}
              <InlineCode>@punctul/primitives/motion</InlineCode>) outside React:{" "}
              <InlineCode>useAnimatedNumber</InlineCode> snaps,{" "}
              <InlineCode>useFlipTransition</InlineCode> no-ops, DataTable/Form skip FLIP and smooth
              scroll, and Toast swipe / Modal drag-close timers finish immediately.
            </ListItem>
          </List>
        </DocSection>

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
              <InlineCode>transition: all</InlineCode>. JS-driven exception durations (Toast
              countdown) require a <InlineCode>motion-contract-allow</InlineCode> comment and a
              matching reduced-motion rule; <InlineCode>bun run check:motion</InlineCode> enforces
              this.
            </ListItem>
            <ListItem>
              Infinite decorative loops must use{" "}
              <InlineCode>var(--shin-animation-iteration, infinite)</InlineCode>. Keyframes may
              animate only allowlisted properties (layout exceptions need a{" "}
              <InlineCode>motion-contract-allow</InlineCode> marker); duplicate keyframe copies must
              stay identical, unused keyframes fail the gate, and the table above must list every
              defined keyframe.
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
