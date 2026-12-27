export interface ChangelogRelease {
  id: string;
  version: string;
  title: string;
  summary: string;
  highlights: readonly string[];
  packages: readonly string[];
}

export const CHANGELOG_RELEASES: readonly ChangelogRelease[] = [
  {
    id: "v0-3-0",
    version: "v0.3.0",
    title: "Variant & contract harmonization",
    summary:
      "One consistent variant vocabulary, shared field and motion contracts, nested theme subtrees, and two new quality gates.",
    highlights: [
      "Breaking variant cleanups: Tabs and RadioGroup pill to soft and bordered to outline; ToggleGroup pill to ghost; Card interactive boolean; CodeBlock, IconTile, Nav, Navbar, and EmptyState variants aligned.",
      "Menubar gains surface, outline, ghost, and glass variants; Select, Combobox, DatePicker, DateTimePicker, and OtpInput share ShinFieldVariant (default, filled, flush).",
      "Text gains orthogonal size, tone, and weight props; FormLabel wires aria-labelledby and readFormValues returns multiple values.",
      'Nested [data-theme="light"] and [data-theme="dark"] subtrees resolve their own tokens, so mixed-theme previews need no JavaScript.',
      "New check:contrast and check:motion quality gates; Calendar RTL and i18n labels, i18n labels across charts, tables, and progress, and reduced-motion guards in flip transitions and ButtonInteractive.",
      "Rebuilt CLI registry, docs playgrounds, brand assets, and agent skill references.",
    ],
    packages: ["@punctul/core", "@punctul/primitives", "@punctul/tokens", "shinui"],
  },
  {
    id: "v0-2-0",
    version: "v0.2.0",
    title: "Data UI expansion",
    summary:
      "New data-focused components, Card composition slots, and a generated CLI registry with docs and an agent skill.",
    highlights: [
      "New components: NumberField, OtpInput, Transfer, Timeline, SankeyChart, WaterfallChart, and BoxPlotChart.",
      "Card gains media, action, orientation, and footer-alignment slots.",
      "Generated CLI registry, component docs pages, and the consumer agent skill ship with the release.",
      "Fixes across Dropzone nested controls, Select ArrowUp/ArrowDown opening, InfiniteList retry, DataTable sticky-column widths, form validation races, Japanese era year formatting, CLI init detection for src/app projects, and CLI add partial writes.",
      "CSV exports now write Date cells as local wall-clock time (YYYY-MM-DDTHH:mm:ss) instead of a UTC ISO instant.",
    ],
    packages: ["@punctul/core", "@punctul/primitives", "@punctul/shared", "shinui"],
  },
  {
    id: "v0-1-x",
    version: "v0.1.x",
    title: "Foundation",
    summary:
      "The first release line: OKLCH tokens, headless primitives, the chart suite, performance data UI, overlays, and the Intent Channel architecture.",
    highlights: [
      "Three-tier OKLCH token system with light and dark themes, density scales, chart palettes, typography, elevation, and motion tokens.",
      "Unified Intent Channel: variant describes presentation (solid, soft, outline, ghost) while the color prop routes semantic intent through one shared channel.",
      "Performance data UI: VirtualList, InfiniteList, VirtualGrid, DataTable with a column-visibility toolbar, and TreeView.",
      "Zero-dependency SVG and Canvas chart families with accessible data tables, keyboard navigation, brushes, reference areas, and loading, error, and empty states.",
      "Overlays and form controls: Modal (merging Dialog and Drawer), Popover, DropdownMenu, ContextMenu, Menubar, AlertDialog, ScrollArea, calendar systems, TimePicker, and DateTimePicker.",
      "RSC-safe subpath exports, dual ESM/CJS packaging, shared overlay and roving-focus primitives, and useReducedMotion hardening.",
    ],
    packages: [
      "@punctul/core",
      "@punctul/primitives",
      "@punctul/tokens",
      "@punctul/shared",
      "shinui",
    ],
  },
];
