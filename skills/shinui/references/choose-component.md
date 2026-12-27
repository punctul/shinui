# Choose the right ShinUI component

Start from the user's need, not from the component name. Pick the smallest primitive that owns
the behavior; compose upward only when the need is genuinely broader.

## Rules of thumb

1. **One owner per skin.** Render the component that owns the look; never re-emit its `shin-*`
   class or copy its CSS.
2. **Prefer semantics.** `Table` for tabular data, `List` for content lists, `dl` via
   `DescriptionList` for key/value metadata. A grid of clickable cards is not a table.
3. **Escalate by interaction, not by dataset size alone.** A static 80-row table is still `Table`.
   Add `DataTable` when you need sorting, filtering, selection, pagination, column tooling, or
   row virtualization.
4. **Escalate by data volume.** Use `VirtualList` / `VirtualGrid` when rendering every item would
   be wasteful (roughly 1,000+ rows/cells), not for a 20-item menu.
5. **Overlays are not interchangeable.** `Modal` for content, `AlertDialog` for a blocking
   decision, `DropdownMenu` for actions, `Popover` for arbitrary anchored content, `Tooltip` for
   a short hint.

## Layout and surfaces

| Need | Component | Notes |
| :--- | :--- | :--- |
| Surface container | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` | Do not add padding utilities to `Card`; use its slots. |
| Page/section heading | `Heading` | Choose semantic `level` and visual `size` independently. |
| Body copy, captions, muted text | `Text` | Use the `variant` that already encodes size/weight. |
| Inline code | `InlineCode` | Use native `<code>` only when not in prose. |
| Status pill | `Badge` | Use `color` for intent, `variant` for surface. |
| Metric or KPI | `Stat` | `Stat.Value`, `Stat.Label`, `Stat.Trend`, `Stat.HelpText` cover the common anatomy. |
| Callout / banner | `Alert` | `AlertTitle`, `AlertDescription`. Not a toast. |
| Empty state | `EmptyState` | For zero rows, no search results, and onboarding placeholders. |
| Loading placeholder | `Skeleton` | Match the final layout; do not use a spinner for content. |
| Key/value metadata | `DescriptionList` | Semantic `<dl>`; collapses responsively. |
| Separator | `Separator` | Use `orientation`; do not use a border utility. |
| Icon tile | `IconTile` | One tile component for repeated icon surfaces. |
| Scrollable region | `ScrollArea` | Native scrollbars, stable gutter, keyboard access. |

## Actions and navigation

| Need | Component | Notes |
| :--- | :--- | :--- |
| Button action | `Button` | `variant`, `color`, `density`; `formAction` passes through. |
| Button that navigates | `Button href` | Use a native anchor for ordinary navigation. |
| Icon-only action | `Button iconOnly` + `aria-label` | Do not leave an icon button unnamed. |
| Loading / ripple / haptic | `ButtonInteractive` | Client island; `Button` stays server-safe. |
| Breadcrumb | `Breadcrumb` | Semantic navigation landmark. |
| Pagination | `Pagination` | Do not hand-roll numbered links. |
| Tabs | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Roving focus and indicator are built in. |
| Accordion | `Accordion` | Native `<details name>`; use for progressive disclosure, not navigation. |
| Steps / progress | `Steps`, `Step`; `Progress` for a value | Different semantics; do not swap them. |
| Timeline | `Timeline` | Chronological events, not a generic list. |
| Scroll progress | `ScrollProgress` | Not a determinate progress bar. |
| App nav / navbar | `Nav`, `Navbar` | Interactive router-aware nav lives at `@punctul/core/nav/interactive`. |
| Command palette | `Command` + `CommandDialog` | Cmd+K flows; search is fuzzy and keyboard-first. |
| Resizable split | `SplitPanes` (`@punctul/core/resizable`) | Pointer and keyboard resizing; do not hand-roll drag handles. |
| Status dot | `StatusIndicator` | Compact state marker with an accessible label. |

## Overlays

| Need | Component | Why |
| :--- | :--- | :--- |
| Form, detail, or settings in a dialog | `Modal` | Native `<dialog>`, focus containment, scroll lock. |
| Edge panel / drawer | `Modal variant="drawer"` | Same platform modal, different skin. |
| Destructive confirmation | `AlertDialog` | `role="alertdialog"`, no backdrop light-dismiss, safe default focus. |
| Anchored menu of actions | `DropdownMenu` | Roving focus, menu semantics, separators, submenus. |
| Right-click menu | `ContextMenu` | Same menu skin, pointer-positioned. |
| App menu bar | `Menubar` | Horizontal menu with shared skin. |
| Rich anchored panel | `Popover` | Arbitrary content; light dismiss and positioning handled. |
| Short label on hover/focus | `Tooltip` | Non-interactive hint only. |
| Rich hover preview | `HoverCard` | Interactive content; not a replacement for a click target. |
| Mobile/desktop sheet | `Modal variant="drawer"` | Avoid a second drawer implementation. |

## Forms

| Need | Component | Notes |
| :--- | :--- | :--- |
| Form scaffold | `Form` | Supports HTML5 validation, Standard Schema, Server Actions. |
| Field wiring | `FormField`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage` | Keeps label, control, description, and error IDs linked. |
| Error summary | `FormErrorSummary` | Scrolls/focuses the first invalid field by default. |
| Submit button | `FormSubmit` | Handles pending/loading state. |
| Text input | `Input`, `Textarea` | Native constraints pass through. |
| Simple select | `NativeSelect` (`@punctul/core/select/native`) | Server-safe and native. |
| Custom select | `Select` | Roving focus, floating panel. |
| Searchable select | `Combobox` | Single/multi, grouped options, keyboard navigation. |
| Numeric input | `NumberField` | Stepper, constraints, keyboard behavior. |
| OTP / verification | `OTPInput` | One-time-code autofill and paste handling. |
| Checkbox / radio / switch | `Checkbox`, `RadioGroup`, `Switch` | Native inputs with ARIA state. |
| Slider | `Slider` | Range values and keyboard support. |
| Date / time | `DatePicker`, `RangeDatePicker`, `DateTimePicker` | Time-only fields use `Input type="time"`. Calendar systems, keyboard grid, popover positioning. |
| File upload | `Dropzone` | Drag/drop, click-to-browse, validation, labels. |
| Color | `ColorPicker` | Token-aware color selection. |

## Data UI

| Need | Component | Notes |
| :--- | :--- | :--- |
| Static semantic table | `Table` | Server-safe. Use `scope`, `aria-sort` where relevant. |
| Sortable/filterable table | `DataTable` | Client entry `@punctul/core/table/data`; stable sorting, search, column visibility/resizing. |
| Large table | `DataTable` with `virtualized` + `virtualHeight` | Do not render 10,000 rows. |
| Large feed | `VirtualList` | Dynamic/static row heights, overscan, imperative handle. |
| Infinite feed | `InfiniteList` | Load more on scroll. |
| Large card grid | `VirtualGrid` | Row-virtualized responsive columns. |
| Tree / hierarchy | `TreeView` | WAI-ARIA treeview, roving focus, optional virtualization. |
| Transfer list | `Transfer` | Two-pane selection. |
| JSON/code block | `CodeBlock` | Copy button, syntax styling. |

### Table thresholds

- **Under ~100 rows, no interaction:** `Table`.
- **Sorting, filtering, selection, pagination, column controls:** `DataTable`.
- **Hundreds to thousands of rows:** `DataTable` + `virtualized`.
- **Custom row rendering at 1,000+ items:** `VirtualList`.
- **Do not** put a `DataTable` inside `ScrollArea` just to get vertical scrolling; use its own
  virtualized container when needed.

## Charts

Choose by the relationship you need to show, not by aesthetics.

| Question | Chart |
| :--- | :--- |
| How does a value change over time? | `LineChart`, `AreaChart` |
| Compare categories | `BarChart` |
| Part-to-whole at one point | `DonutChart` (or `GaugeChart` for a single value) |
| Distribution across a range | `BoxPlotChart`, `HeatmapChart` |
| Correlation between two measures | `ScatterChart` |
| Ranked composition across dimensions | `TreemapChart` |
| Flow between stages/entities | `SankeyChart`, `FunnelChart` |
| Progress against a range | `RadialBarChart`, `GaugeChart` |
| Movement / change over sessions | `WaterfallChart`, `CandlestickChart` |
| Inline trend | `Sparkline` |
| Bespoke composition | `@punctul/core/chart` + `@punctul/core/chart/interactive` |

All charts are SVG/Canvas and theme through `var(--shin-*)`. Do not import a chart library.

## When not to use ShinUI

- The project is not React 19+.
- The team requires a different design system and only wants a single primitive; ejecting one
  component may still be reasonable, but do not mix two component systems casually.
- The task is a one-off static document with no React runtime; plain HTML/CSS is simpler.
- The user explicitly asks for a different library. Follow the user, but state the trade-off.

## Newer controls

| Need | Component | Notes |
| :--- | :--- | :--- |
| Dual-thumb numeric range | `RangeSlider` | From `@punctul/core/slider`; `minGap` enforcement. |
| View/mode switch | `ToggleGroup` | `type="single"` with `indicator="sliding"`; use `RadioGroup` (`variant="soft"`) for form values. |
