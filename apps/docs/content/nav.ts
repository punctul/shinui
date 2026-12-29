export type NavBadgeMode = "rsc" | "none";

interface OverviewNavItem {
  href: string;
  label: string;
  description?: string;
}

interface OverviewNavGroup {
  id: string;
  title: string;
  items: readonly OverviewNavItem[];
}

/**
 * Overview pages are shared between the sidebar, the command palette, and the
 * guide pager. Keep labels short. The groups mirror the documentation learning
 * path:
 *
 * start → foundations → recipes → explore → project.
 */
export const OVERVIEW_GROUPS: readonly OverviewNavGroup[] = [
  {
    id: "start",
    title: "Start here",
    items: [
      {
        href: "/docs",
        label: "Introduction",
        description: "What ShinUI is, who it is for, and how the docs are organized.",
      },
      {
        href: "/docs/getting-started",
        label: "Getting started",
        description: "Install packages or eject source, then render your first component.",
      },
      {
        href: "/docs/architecture",
        label: "Architecture",
        description: "Package boundaries, entrypoint splits, and the RSC rendering model.",
      },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    items: [
      {
        href: "/docs/principles",
        label: "Design principles",
        description: "The four principles behind every ShinUI API decision.",
      },
      {
        href: "/docs/foundations",
        label: "Design foundations",
        description:
          "Visual specimens for color, typography, spacing, radius, elevation, density, charts, and motion.",
      },
      {
        href: "/docs/states",
        label: "Component states",
        description:
          "States, field anatomy, validation, async feedback, and density behavior across the library.",
      },
      {
        href: "/docs/composition",
        label: "Composition & slots",
        description: "Children, subcomponents, slots, and render callbacks for customization.",
      },
      {
        href: "/docs/performance",
        label: "Performance",
        description: "Virtualization, data tables, chart downsampling, and budgets.",
      },
      {
        href: "/docs/theming",
        label: "Theming & tokens",
        description: "OKLCH tokens, density, dark mode, and the Tailwind bridge.",
      },
      {
        href: "/docs/accessibility",
        label: "Accessibility",
        description: "Native semantics, keyboard paths, focus management, and testing.",
      },
    ],
  },
  {
    id: "recipes",
    title: "Recipes",
    items: [
      {
        href: "/docs/recipes",
        label: "Recipes",
        description:
          "Complete compositions that combine ShinUI components into real data-dense screens.",
      },
      {
        href: "/docs/recipes/server-grid",
        label: "Server grid",
        description: "Sorting, search, and pagination held in the URL and run on the server.",
      },
      {
        href: "/docs/recipes/deployments",
        label: "Deployments console",
        description: "A server-paginated table whose rows open a log and a config diff.",
      },
      {
        href: "/docs/recipes/dashboard",
        label: "Data dashboard",
        description: "Stats, a chart, and a selectable DataTable with search and filters.",
      },
      {
        href: "/docs/recipes/settings-form",
        label: "Settings form",
        description: "A validated settings form with inline errors and a save state.",
      },
      {
        href: "/docs/recipes/observability",
        label: "Observability console",
        description: "A virtualized log console with level filters and live counts.",
      },
      {
        href: "/docs/recipes/upload",
        label: "File upload",
        description: "A dropzone queue with progress, retries, rejection feedback, and cleanup.",
      },
    ],
  },
  {
    id: "explore",
    title: "Explore",
    items: [
      {
        href: "/docs/components",
        label: "Component catalog",
        description: "Every component grouped by domain, with RSC-safety metadata.",
      },
      {
        href: "/docs/hooks",
        label: "Hook catalog",
        description: "Headless hooks grouped by state, a11y, performance, and more.",
      },
      {
        href: "/docs/benchmarks",
        label: "Live benchmarks (100k)",
        description: "Stress-test the virtual list, data table, and chart engine.",
      },
      {
        href: "/docs/theme-studio",
        label: "Theme studio",
        description: "Tune brand hue, chroma, radius, and density and export tokens.css.",
      },
      {
        href: "/docs/motion",
        label: "Motion system",
        description: "Token-driven animation, exit timing, and reduced motion.",
      },
    ],
  },
  {
    id: "project",
    title: "Project",
    items: [
      {
        href: "/docs/cli",
        label: "CLI & distribution",
        description: "Subpath packages, source ejection, shinui.json, and updates.",
      },
      {
        href: "/docs/comparison",
        label: "Comparison",
        description: "Where ShinUI fits, what it trades away, and when not to use it.",
      },
      {
        href: "/docs/roadmap",
        label: "Roadmap",
        description: "Release status, shipped milestones, and candidate next work.",
      },
      {
        href: "/docs/articles/url-state",
        label: "Note: URL state",
        description: "Putting a data grid's state in the URL with Server Components.",
      },
      {
        href: "/docs/articles/scrolling-250k",
        label: "Note: 250,000 rows",
        description: "Range loading, request blocks, and the browser's element height limit.",
      },
      {
        href: "/docs/articles/measuring-the-grid",
        label: "Note: measuring the grid",
        description: "Bundle size and timings, with commands and limits.",
      },
      {
        href: "/docs/changelog",
        label: "Changelog",
        description:
          "Release history and highlights across @punctul/core, primitives, tokens, shared, and the CLI.",
      },
      {
        href: "/docs/faq",
        label: "FAQ",
        description: "Compatibility, RSC, styling, data UI, and maintenance answers.",
      },
    ],
  },
];

/** Flat overview list for search, pagers, and active-route checks. */
const OVERVIEW_NAV: readonly OverviewNavItem[] = OVERVIEW_GROUPS.flatMap((group) => group.items);

const OVERVIEW_NAV_BY_HREF = new Map(OVERVIEW_NAV.map((item) => [item.href, item]));

interface FooterNavGroup {
  id: string;
  title: string;
  items: readonly OverviewNavItem[];
}

/**
 * Footer taxonomy. Labels and descriptions come from `OVERVIEW_NAV`; this list
 * only decides which links share a column, so footer copy cannot drift from the
 * sidebar/search taxonomy.
 */
const FOOTER_GROUP_DEFINITIONS = [
  {
    id: "documentation",
    title: "Documentation",
    hrefs: [
      "/docs",
      "/docs/getting-started",
      "/docs/architecture",
      "/docs/components",
      "/docs/hooks",
      "/docs/benchmarks",
    ],
  },
  {
    id: "guides",
    title: "Guides",
    hrefs: [
      "/docs/principles",
      "/docs/foundations",
      "/docs/states",
      "/docs/composition",
      "/docs/performance",
      "/docs/theming",
      "/docs/accessibility",
      "/docs/recipes",
      "/docs/cli",
      "/docs/faq",
    ],
  },
  {
    id: "project",
    title: "Project",
    hrefs: [
      "/docs/comparison",
      "/docs/roadmap",
      "/docs/articles/url-state",
      "/docs/articles/scrolling-250k",
      "/docs/articles/measuring-the-grid",
      "/docs/changelog",
      "/docs/motion",
    ],
  },
] as const;

export const FOOTER_GROUPS: readonly FooterNavGroup[] = FOOTER_GROUP_DEFINITIONS.map((group) => ({
  id: group.id,
  title: group.title,
  items: group.hrefs
    .map((href) => OVERVIEW_NAV_BY_HREF.get(href))
    .filter((item): item is OverviewNavItem => item !== undefined),
}));

/** Learning-path pages (catalog, benchmarks, and motion have their own flow). */
const GUIDE_GROUPS: readonly OverviewNavGroup[] = OVERVIEW_GROUPS.filter(
  (group) =>
    group.id === "start" ||
    group.id === "foundations" ||
    group.id === "recipes" ||
    group.id === "project",
);

export const GUIDE_NAV: readonly OverviewNavItem[] = GUIDE_GROUPS.flatMap((group) => group.items);

/** Fast membership check for the primary navigation's "Docs" active state. */
export const GUIDE_PATHS: ReadonlySet<string> = new Set(GUIDE_NAV.map((item) => item.href));

export interface NavGroup {
  id: string;
  title: string;
  /** Short catalog description; consumed by /docs/components. */
  description: string;
  /** How the trailing badge on each sidebar link is rendered. */
  badge: NavBadgeMode;
  showCount?: boolean;
  slugs: string[];
}

/**
 * Source of truth for the sidebar component navigation.
 * Every slug in `COMPONENTS_DOCS` must appear in exactly one group — enforced by
 * `scripts/build-content-registry.ts` so new components cannot silently miss the nav.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    id: "perf",
    title: "Performance data UI",
    description:
      "Lists, grids, and tables optimized for large datasets. Each entry links to its live playground.",
    badge: "none",
    slugs: ["data-table", "diff-viewer", "log-viewer", "virtual-grid", "virtual-list"],
  },
  {
    id: "charts",
    title: "Charts & data visualization",
    description:
      "Every chart family plus the shared engine. In-house, token-themed SVG and Canvas.",
    badge: "rsc",
    showCount: true,
    slugs: [
      "area-chart",
      "bar-chart",
      "box-plot-chart",
      "candlestick-chart",
      "chart",
      "donut-chart",
      "funnel-chart",
      "gauge-chart",
      "heatmap-chart",
      "line-chart",
      "radar-chart",
      "radial-bar-chart",
      "sankey-chart",
      "scatter-chart",
      "sparkline",
      "treemap-chart",
      "waterfall-chart",
    ],
  },
  {
    id: "form",
    title: "Form & controls",
    description: "Native controls, validation, date/time input, and the form pipeline.",
    badge: "rsc",
    slugs: [
      "button",
      "calendar",
      "checkbox",
      "color-picker",
      "combobox",
      "date-picker",
      "date-time-picker",
      "dropzone",
      "form",
      "input",
      "number-field",
      "otp-input",
      "progress",
      "radio-group",
      "select",
      "slider",
      "switch",
      "textarea",
      "toggle-group",
      "transfer",
    ],
  },
  {
    id: "layout",
    title: "Layout & surface",
    description: "Surfaces, typography, status, feedback, and structural primitives.",
    badge: "rsc",
    slugs: [
      "alert",
      "avatar",
      "badge",
      "breadcrumb",
      "card",
      "codeblock",
      "description-list",
      "empty-state",
      "icon-tile",
      "kbd",
      "list",
      "resizable",
      "scroll-area",
      "scroll-progress",
      "separator",
      "skeleton",
      "stat",
      "status-indicator",
      "steps",
      "timeline",
      "typography",
      "visually-hidden",
    ],
  },
  {
    id: "overlay",
    title: "Navigation & overlays",
    description: "Navigation, menus, modals, and transient surfaces.",
    badge: "none",
    slugs: [
      "accordion",
      "alert-dialog",
      "command",
      "context-menu",
      "dropdown-menu",
      "hover-card",
      "menubar",
      "modal",
      "nav",
      "navbar",
      "pagination",
      "popover",
      "tabs",
      "toast",
      "tooltip",
      "tree-view",
    ],
  },
];

export interface HookGroup {
  id: string;
  title: string;
  description: string;
  slugs: string[];
}

/**
 * Headless hook taxonomy for the hook catalog. Every hook in `HOOKS_DOCS` must
 * appear in exactly one group — enforced by `build-content-registry.ts`.
 */
export const HOOK_GROUPS: HookGroup[] = [
  {
    id: "state",
    title: "State & data",
    description: "Controlled/uncontrolled state, toggles, and item collections.",
    slugs: ["use-controllable-state", "use-item-collection", "use-selection", "use-toggle"],
  },
  {
    id: "a11y",
    title: "Accessibility & interaction",
    description: "Focus management, roving navigation, dismissal, hotkeys, and clipboard access.",
    slugs: [
      "use-clipboard",
      "use-dismiss",
      "use-hotkey",
      "use-roving-focus",
      "use-roving-registry",
    ],
  },
  {
    id: "performance",
    title: "Performance & measurement",
    description: "Virtualization, measurement, observers, and render helpers.",
    slugs: [
      "use-debounce",
      "use-hover",
      "use-intersection-observer",
      "use-isomorphic-layout-effect",
      "use-measure",
      "use-merged-refs",
      "use-sliding-indicator",
      "use-stick-to-bottom",
      "use-virtual-list",
    ],
  },
  {
    id: "sensors",
    title: "Sensors & browser state",
    description: "SSR-safe subscriptions for media queries, storage, scroll, and preferences.",
    slugs: [
      "use-color-mode",
      "use-local-storage",
      "use-media-query",
      "use-mounted",
      "use-reduced-motion",
      "use-scroll",
      "use-scroll-spy",
    ],
  },
  {
    id: "overlay",
    title: "Overlays & dialogs",
    description: "Positioning, light dismiss, modal metadata, and native dialog synchronization.",
    slugs: ["use-floating", "use-floating-overlay", "use-modal-meta", "use-native-dialog"],
  },
  {
    id: "form",
    title: "Forms & validation",
    description: "Form state, HTML5 constraint validation, and Standard Schema integration.",
    slugs: ["use-file-picker", "use-form", "use-form-reset"],
  },
  {
    id: "motion",
    title: "Motion & presence",
    description: "Presence, FLIP transitions, animated lists, and numeric tweens.",
    slugs: ["use-animated-list", "use-animated-number", "use-flip-transition", "use-presence"],
  },
];
