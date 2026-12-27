import { SITE_STATS } from "./site-stats";

export interface ComparisonRow {
  dimension: string;
  shinui: string;
  typical: string;
  note?: string;
}

/**
 * Honest, capability-level comparison rather than a competitor feature dump.
 * Keep claims about other libraries qualitative and easy to verify; product
 * versions and feature sets change too quickly for a docs page to be a spec.
 */
export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    dimension: "Server rendering",
    shinui:
      "Server by default; static components stay RSC-safe and interactions live in explicit client subpaths.",
    typical: "Client-first component runtime, with framework-specific server wrappers.",
    note: "ShinUI treats the server/client split as an import boundary, not an afterthought.",
  },
  {
    dimension: "Web platform",
    shinui:
      "Native <dialog>, <details name>, and HTML5 constraint validation; anchored overlays use @floating-ui/dom.",
    typical: "Custom portals, focus-trap layers, and JavaScript state machines.",
    note: "@floating-ui/dom is the only external positioning primitive.",
  },
  {
    dimension: "Data UI",
    shinui: `VirtualList, VirtualGrid, DataTable, TreeView, and ${SITE_STATS.chartFamilyCount} chart families ship in the library.`,
    typical: "Compose a separate table library and a separate chart library.",
    note: "No TanStack Table, Recharts, or Chart.js runtime dependency.",
  },
  {
    dimension: "Styling",
    shinui: "CSS custom properties and semantic tokens; Tailwind v4 bridge is optional.",
    typical: "CSS-in-JS runtime, utility classes, or a vendor theme engine.",
    note: "Density scales are first-class: compact, default, ultra.",
  },
  {
    dimension: "Distribution",
    shinui: "Package subpaths for updates, or CLI source ejection for full ownership.",
    typical: "Package-only, or copy/paste without a registry-backed update path.",
    note: "Both models consume the same component source and tokens.",
  },
  {
    dimension: "Footprint",
    shinui: "No Radix, React Aria, Zag.js, Recharts, Chart.js, or TanStack Table.",
    typical: "Multiple primitive, utility, and visualization runtimes.",
    note: "Import only the subpaths you use; unused exports are tree-shaken.",
  },
  {
    dimension: "Maturity",
    shinui:
      "Pre-1.0 (0.x); focused component set, active iteration, and a deliberately small dependency policy.",
    typical: "Mature ecosystems with broader component catalogs and third-party add-ons.",
    note: "Choose a larger suite if breadth and ecosystem age matter more than the constraints ShinUI optimizes for.",
  },
];

interface FitCard {
  title: string;
  heading: string;
  body: string;
  tone: "positive" | "negative";
}

export const FIT_CARDS: readonly FitCard[] = [
  {
    title: "Choose ShinUI if…",
    heading: "You optimize for lean, native React 19 data UIs",
    body: "You are building a React 19 data product — dashboards, admin consoles, analytics, internal tools — and care about client JavaScript, native behavior, and owning the source.",
    tone: "positive",
  },
  {
    title: "Choose something else if…",
    heading: "You need legacy React or a broad prebuilt ecosystem",
    body: "You need React 18 support, a very broad prebuilt marketing catalog, deep third-party add-on ecosystems, or a CSS-in-JS theming model. ShinUI is intentionally narrower.",
    tone: "negative",
  },
];
