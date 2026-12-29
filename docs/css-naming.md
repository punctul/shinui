# CSS Class Naming & Attribute Architecture

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.4.x
> **Canonical for:** CSS class naming, data attributes, density values, keyframes
> **Scope:** `@punctul/tokens`, `@punctul/core`, and consuming applications
> **Related:** [Theme Tokens](./tokens.md) · [Architecture](./architecture.md) · [Review Gates](./review-gates.md)

---

## 1. Core Philosophy: Modern Data-Attribute Hybrid

ShinUI enforces a **Modern Data-Attribute Hybrid** architecture for all CSS styling. In modern web standards (React 19+, WAI-ARIA, and modern CSS selectors), class names and data attributes have distinct, non-overlapping responsibilities:

1. **CSS Class Names** are strictly reserved for **Structural Identity**:
   - Component Roots (`.shin-button`, `.shin-card`, `.shin-table`)
   - Sub-elements & Layout Slots (`.shin-button-slot`, `.shin-card-header`, `.shin-card-description`)
2. **HTML Data Attributes & WAI-ARIA** are strictly reserved for **Variants, Metrics, and Dynamic States**:
   - Visual Variants: `[data-variant="solid | soft | outline | ghost"]` (skin only — see §1.1)
   - Semantic Color Intent: `[data-color="..."]` resolved through the Intent Channel (`--shin-c` from `tokens.css`)
   - Density & Scale: `[data-density="compact | default | ultra"]`
   - Layout Orientation: `[data-orientation="horizontal | vertical"]`
   - Interactive State: `:disabled`, `[aria-disabled="true"]`, `[aria-selected="true"]`, `[aria-expanded="true"]`, `[aria-invalid="true"]`, `[data-state="active | inactive | open | closed"]`
   - Behavioral Flags: `[data-icon-only="true"]`, `[data-interactive="true"]`, `[data-sticky-header="true"]`

### 1.1. Variant Taxonomy
`variant` is reserved for the **visual skin** of a component. Colors, statuses, sizes, density, and behavior are separate axes.

| Axis | Prop / attribute | Examples |
| --- | --- | --- |
| Skin | `variant` / `data-variant` | Button `solid \| soft \| outline \| ghost`, Badge, IconTile `neutral \| soft \| solid \| outline`, Alert `soft \| solid \| outline` |
| Intent / status color | `color` / `data-color` | `color="warning"`, `color="accent"`; Toast `variant` is the status preset (`success \| warning \| danger \| info`) |
| Track chrome | `variant` | Segmented family: `soft` (filled track), `outline` (bordered track), `line` (underline tabs), `ghost` (no track); RadioGroup `default` stays the plain radio list (not `ShinFieldVariant`) |
| Field skin | `variant` (`ShinFieldVariant`) | `default \| filled \| flush` shared by Input, Textarea, NativeSelect, NumberField, Select, Combobox, DatePicker, DateTimePicker; OtpInput applies the same prop to its individual digit tiles instead of an outer wrapper |
| No-chrome surfaces | `variant="ghost"` | Button, Badge (transparent text-only), Menubar, Nav links, Navbar, EmptyState, CodeBlock, ToggleGroup |
| Typography | `Text` props | `variant` is a preset shorthand; `size`, `tone`, and `weight` override it orthogonally |

- **`ghost` means no chrome:** transparent surface until interaction (or text-only for non-interactive Badge). `neutral` is a filled neutral tile (IconTile); `flush` is a bottom-border field skin.
- **Intent ink:** text and icons on soft/outline/ghost surfaces use `--shin-c-ink` (with `warning` resolved to `--shin-warning-text`) instead of raw `--shin-c`.
- **Breaking renames already applied:** Tabs `pill → soft`, `bordered → outline`; RadioGroup `pill → soft`, `bordered → outline`; ToggleGroup `pill → ghost`; Card `variant="interactive"` → `interactive` boolean; CodeBlock `default` removed, `minimal → ghost`; IconTile `plain → neutral`; Nav `plain → ghost`; Navbar `bare → ghost`; EmptyState `minimal → ghost`; Progress `variant` deprecated in favor of `color`.
- **Modal** uses a discriminated prop union: `variant="drawer"` adds `side` and `dragToDismiss`; `size` applies to both dialog and drawer.

### Why This Architecture?
- **Zero Confusion:** Developers and CSS readers immediately know whether a selector targets a structural element (`.shin-card-header`) or a visual modifier (`[data-variant="elevated"]`).
- **Lean React Render Body:** Eliminates dynamic class string concatenation pipelines (`cn("shin-btn", isPrimary && "shin-btn-primary", isCompact && "shin-card-compact")`).
- **Synchronized Accessibility (a11y):** Styling directly queries ARIA attributes (`aria-selected="true"`, `aria-disabled="true"`), ensuring visual state cannot drift out of sync with assistive technology state.

---

## 2. Naming Conventions

### 2.1. Prefix & Namespace
- All public CSS classes **MUST** start with the `shin-` prefix (e.g., `.shin-button`, `.shin-card`).
- Classes inside documentation or example apps must use `.shin-docs-*` to prevent namespace collision.

### 2.2. 100% Full Semantic Words (Zero Arbitrary Abbreviations)
- Component class names must map **1-to-1 with their package directory and export name**:
  - ✅ `.shin-button` (NOT `.shin-btn`)
  - ✅ `.shin-radio-group` (NOT `.shin-radiogroup`)
  - ✅ `.shin-date-picker` (NOT `.shin-datepicker`)
  - ✅ `.shin-codeblock` (matches folder `codeblock`)
  - ✅ `.shin-empty-state` (matches folder `empty-state`)
- Sub-element descriptions must use the full word `description`:
  - ✅ `.shin-card-description`, `.shin-alert-description`, `.shin-modal-description`, `.shin-form-description`
  - ❌ Banned: `.shin-card-desc`, `.shin-alert-desc`, `.shin-radio-desc`, `.shin-empty-state-desc`

### 2.3. Shared Structural Primitives
A small set of structural classes is intentionally shared across components that render the same primitive:

- `.shin-slot` — icon/slot layout inside buttons, menu items, etc.
- `.shin-numeric` — tabular figures for metrics, tables, and numeric inputs.
- `.shin-sr-text` — screen-reader-only text.
- `.shin-touch-target` — invisible coarse-pointer hit area for small icon controls.
- `.shin-field-label`, `.shin-field-required`, `.shin-field-description`, `.shin-field-helper`, `.shin-field-error` — shared form-field text scaffold used by `Input`, `Textarea`, `NativeSelect`, `OtpInput`, `Checkbox`, and `RadioGroup`.
- `.shin-control` — shared form-control surface (borders, height, hover, focus ring, invalid, disabled, and the `default` / `filled` / `flush` variants) used by `Input`, `Textarea`, `NativeSelect`, `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `NumberField`. All of them expose the shared `ShinFieldVariant` prop; `OtpInput` uses field tokens directly on its digit tiles so no outer border wraps the row.
- `.shin-field` — shared field column (label, control, error/description) used by `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `RadioGroup` next to their own `.shin-*-field` class.
- `.shin-field-clear` — shared clear button beside a trigger, used by `Select`, `Combobox`, and the date pickers.
- `.shin-floating-panel` — shared anchored popup surface (positioning layer, surface, border, radius, elevation) used by `Popover`, `HoverCard`, `Select`, `Combobox`, `DatePicker`, `DateTimePicker`, and `ContextMenu`.
- `.shin-option-item` — shared listbox/command option row (padding, radius, disabled state, coarse-pointer target) used by `Select`, `Combobox`, and `Command`.
- `.shin-option-label`, `.shin-option-state` — shared group caption and loading/error/empty rows used by `Select` and `Combobox`.
- `.shin-menu-item`, `.shin-menu-item-text`, `.shin-menu-item-slot-start/end`, `.shin-menu-separator`, `.shin-menu-label` — the single menu item/separator/label skin used by `DropdownMenu`, `ContextMenu`, and `Menubar`.
- `.shin-chart-*` primitives shared by the chart engine and chart families.

Shared primitives own the structural skin; component-specific classes own only roots, triggers, content positioning, and component-only decorations. Do not fork a shared primitive back into per-component copies.

### 2.3.1. Component Ownership (Compose, Don't Re-emit)
A public component owns its skin. Other components must compose that component instead of emitting its root class or copying its rules:

| Primitive | Owner | Consumers compose |
| --- | --- | --- |
| Button skin | `@punctul/core/button` | Overlay triggers, calendar nav/today/caption, pagination items, table pagination, toast actions, copy button, toggle-group items, chart legend toggles |
| Pagination list | `@punctul/core/pagination` | `DataTable` footer |
| Native select | `@punctul/core/select/native` | Calendar month/year captions |
| Popover surface + light dismiss | `@punctul/core/popover` | `DataTableColumnToggle`, `DropdownMenu` |
| Checkbox | `@punctul/core/checkbox` | `DataTableColumnToggle` |
| Menu item / separator / label | `internal/menu/menu-core` | DropdownMenu, ContextMenu, Menubar, Select, Command |

- **Never** write `className="shin-button"` in a component's TSX; render `<Button variant density color>` and let it own the class and CSS dependency.
- When a component composes another, its per-component stylesheet must receive the dependency CSS through the build graph (relative or `@punctul/core/<component>` imports). `bun run check:css-deps` fails the build when an emitted `shin-*` class is missing from `dist/<component>/style.css`.
- If no public component owns the primitive, extract a shared structural class (Option C in `styles/shared.css`) instead of copying rules: `.shin-control` (input/textarea/select/combobox/date-picker surfaces), `.shin-option-item` (select/combobox/command items), `.shin-touch-target` (coarse-pointer hit areas), and `.shin-floating-panel` (anchored floating panels).
- Do not force composition when semantics differ: Toast ≠ Alert (accent stripe/stack/progress), EmptyState/Stat/Dropzone ≠ Card (dashed/ghost/stat variants), ScrollProgress ≠ Progress, combobox/listbox triggers ≠ Input, menu items (`role="menuitem"`) ≠ options (`role="option"`).

### 2.4. Root Elements (No `-root` Suffix)
- The outermost wrapper of a component carries the main component class name:
  - ✅ `<div className="shin-combobox">` (NOT `.shin-combobox-root`)
  - ✅ `<div className="shin-date-picker">` (NOT `.shin-datepicker-root`)
  - ✅ `<div className="shin-input-container">`
- Inner native elements are named semantically:
  - `.shin-input` (the native `<input>`)
  - `.shin-select-native` (the native `<select>`)
  - `.shin-table` (the native `<table>` within `.shin-table-container`)

---

### 2.5. Keyframes Naming (`shin-[component-]action[-direction]`)

All `@keyframes` names use the `shin-` namespace with semantic action words:

- **Shared library** (in `styles/animations.css`): no component segment — `shin-fade-in`, `shin-scale-in`, `shin-floating-in`, `shin-slide-in-from-{top,bottom}`, `shin-tab-panel-in`, `shin-spin`, `shin-chart-draw`, `shin-bar-grow`, `shin-bar-grow-x`, `shin-chart-pop-in`, `shin-chart-soft-in`, `shin-chart-fill-in`.
- **Component-specific**: include the component segment — `shin-modal-scale-in`, `shin-toast-slide`, `shin-radar-ping`, `shin-progress-indeterminate-anim`, `shin-calendar-slide-next`, `shin-tree-expand`.
- Loop animations declare `animation-iteration-count: var(--shin-animation-iteration, infinite)` so `prefers-reduced-motion` can cap them via tokens.
- Dismissible overlays and transient surfaces must ship an **exit pairing**: either a `[data-state="closed"]` transition kept alive by `usePresence`, or `@starting-style` + `transition-behavior: allow-discrete` for native `<dialog>` overlays. One-shot feedback entrances (badge pop, chart entrance, form message, step draw) may be entrance-only.
- Only composited properties (`transform`, `opacity`, independent `translate`/`scale`/`rotate`) and cheap paint (`stroke-dashoffset`, `fill`, `stroke`, SVG `stroke-width`/`r`/`x`/`y`) may be animated — never `width`, `height`, `top`, `left`, `background-position`, or `filter` without a documented `motion-contract-allow` marker. Sanctioned layout exceptions: the single absolutely-positioned Tabs/RadioGroup indicator overlay (`.shin-tabs-indicator`, `.shin-radio-indicator`) may transition `width`/`height`; Accordion, DataTable expand, and TreeView may animate `grid-template-rows: 0fr → 1fr` on one container track; Modal discrete `display`/`overlay` transitions must use `allow-discrete`.
- Raw animation/transition timings are forbidden; use `--shin-duration-*` / `--shin-ease-*` (JS-driven exception durations need a `motion-contract-allow` comment and a matching `prefers-reduced-motion` rule). Duplicate keyframe copies must stay identical and unused keyframes fail `check:motion`.
- Scroll-driven reveal uses the shared `.shin-scroll-reveal` utility (guarded by `@supports (animation-timeline: view())` + `prefers-reduced-motion: no-preference`). Gesture motion (drag/swipe) is always opt-in via props (`dragToDismiss`, `swipeToDismiss`) — never default-on — and numeric tweening lives only in `useAnimatedNumber`.
- Enforced by `packages/core/src/__tests__/class-naming-rules.test.ts` (namespace naming) and `bun run check:motion` ([scripts/check-motion.ts](../scripts/check-motion.ts)).

## 3. Specification Matrix

| Category | Selector Syntax | Example Selectors |
| :--- | :--- | :--- |
| **Component Root** | `.shin-[component]` | `.shin-button`, `.shin-card`, `.shin-combobox`, `.shin-date-picker` |
| **Sub-element / Slot** | `.shin-[component]-[element]` | `.shin-button-slot`, `.shin-card-header`, `.shin-card-description`, `.shin-table-head` |
| **Variant Modifier** | `[data-variant="<name>"]` | `.shin-button[data-variant="solid"]`, `.shin-card[data-variant="elevated"]` |
| **Color Intent** | `[data-color="<intent>"]` | `.shin-button[data-color="danger"]` → `--shin-c` in `tokens.css` |
| **Density Scale** | `[data-density="compact\|default\|ultra"]` | `.shin-button[data-density="compact"]`, `.shin-table-container[data-density="ultra"]` |
| **Layout Orientation** | `[data-orientation="horizontal\|vertical"]` | `.shin-tabs[data-orientation="vertical"]`, `.shin-separator[data-orientation="vertical"]` |
| **Dynamic State** | WAI-ARIA & `[data-state]` | `.shin-table-row[aria-selected="true"]`, `.shin-combobox-item[data-active="true"]` |
| **Behavioral Flag** | `[data-<flag>="true"]` | `.shin-button[data-icon-only="true"]`, `.shin-card[data-interactive="true"]` |

---

## 4. Density Standardization

ShinUI defines exactly three density scales across all components:
1. `compact`
2. `default`
3. `ultra`

> [!WARNING]
> Any ad-hoc density values such as `comfortable` or `large` are strictly forbidden. `*Density` types must alias `ShinDensity` (`"compact" | "default" | "ultra"`).

Density is set through each component's `density` prop (emitting `data-density` on its root). A wrapper `[data-density]` rescopes raw CSS inside it, but components with their own `density` prop emit `data-density="default"` and reset the tier — pass the prop explicitly, or omit the attribute when composing (as Pagination does for Button). The `.shin-density-*` class aliases were removed.

Components should inherit spacing and heights from CSS variables declared in `tokens.css`. Spacing is organised in two tiers:

**Tier 1 — Scale primitives** (fixed, density-independent):

| Token | `3xs` | `2xs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` | `3xl` |
|---|---|---|---|---|---|---|---|---|---|
| px | 2 | 4 | 6 | 8 | 12 | 16 | 24 | 32 | 48 |

**Tier 2 — Semantic density tokens** (re-declared per `[data-density]`, referencing Tier 1 wherever the value is on-scale). Tokens read by more than one component live in `tokens.css`; `form`, `tab`, `switch`, `card-title`, `calendar`, `slider`, `dropzone`, and `timeline` tokens live in the owning component's stylesheet (see [Theme Tokens](./tokens.md)):
- Controls: `--shin-control-height`, `--shin-control-padding-x`, `--shin-control-gap`, `--shin-control-font-size`
- Data & forms: `--shin-table-cell-padding-y`, `--shin-table-cell-height`, `--shin-form-gap`
- Surfaces & lists: `--shin-surface-padding`, `--shin-panel-padding`, `--shin-list-item-padding-{x,y}`, `--shin-list-item-font-size`
- Identity & controls: `--shin-chip-padding-x`, `--shin-chip-height`, `--shin-chip-font-size`, `--shin-chip-dot-size`, `--shin-tab-height`, `--shin-tab-padding-x`, `--shin-switch-track-width`, `--shin-switch-track-height`, `--shin-switch-thumb-size`
- Components: `--shin-card-title-font-size`, `--shin-calendar-cell-size`, `--shin-calendar-level-min-width`, `--shin-calendar-level-cell-height`, `--shin-choice-size`, `--shin-choice-dot-size`, `--shin-slider-track-height`, `--shin-slider-thumb-size`, `--shin-dropzone-min-height`, `--shin-dropzone-icon-size`, `--shin-timeline-marker-size`
- Interaction & appearance (theme-aware): `--shin-surface-hover`, `--shin-surface-selected`, `--shin-c-active`, `--shin-danger-text`, `--shin-success-text`, `--shin-warning-mark`, `--shin-inverse-surface/fg`, `--shin-selection-bg/fg`, `--shin-elevation-1..4`
- Static contracts (`:root`): `--shin-focus-width/offset`, `--shin-icon-xs..xl`, `--shin-radius-xl` (`--shin-focus-color` is theme-aware via `--shin-ring`)

The ultra chip font floors at `0.6875rem` (11px); `--shin-text-2xs` (10px) is reserved for tracked uppercase micro-labels only. Components must never set `color: var(--shin-danger|success|warning)` as text — use the `-text`/`-mark` variants (graphics annotated with `color-contract-allow` are exempt).

`--shin-touch-target` (2.75rem / 44px) is a **static** layout token, not density-varying; `@media (pointer: coarse)` rules promote interactive controls (including `.shin-control`, Checkbox/Radio labels, OTP boxes, ColorPicker swatches) to it.

**Choosing a tier:**
1. Spacing that must shrink/grow with density (control padding, card/stat/drawer padding, list items, table cells) → **Tier 2**. Prefer this over writing per-`[data-density]` padding overrides inside the component.
2. Fixed internal rhythm (icon–label gap, title/description margin) → **Tier 1**.

Hardcoded spacing literals are forbidden except optical micro-adjustments — sub-2px nudges or `em`-relative optical lengths — which keep their literal value with an `/* optical */` comment. Larger offsets must be derived from tokens (`calc(var(--shin-touch-target) / -2)`, `calc(-1 * var(--shin-space-sm))`). Negative margins that bleed past a container edge must be derived as `calc(-1 * var(--shin-space-*))` using the same step as the padding they cancel. Spacing/density token fallbacks (`var(--shin-control-padding-x, 0.875rem)`) are forbidden.

Enforced by `bun run check:spacing` ([scripts/check-spacing-tokens.ts](../scripts/check-spacing-tokens.ts)), which parses CSS blocks, checks custom properties and geometry inside `[data-density]` blocks, rejects token fallbacks, and runs in the lefthook pre-commit hook.

**Layout widths are not spacing.** Tailwind v4's `max-w-*` scale also reads `--spacing-*`, so `max-w-xs/sm/md/lg/xl/2xl/3xl` collide with ShinUI's spacing tokens. Use the semantic container scale instead — `max-w-page`, `max-w-shell`, `max-w-hero`, `max-w-content`, `max-w-copy`, `max-w-lead`, `max-w-label` — never numeric `max-w-360` or arbitrary `max-w-[360px]` in app code. Enforced by `bun run check:widths` ([scripts/check-layout-widths.ts](../scripts/check-layout-widths.ts)). See [Theme Tokens](./tokens.md#43-layout-container-widths-max-w-).

---

## 5. Breakpoints

Viewport media queries use one scale. CSS variables cannot be read inside `@media`, so write the
literal value:

| Step | `min-width` | `max-width` |
| :--- | :--- | :--- |
| Small | `40rem` | `39.999rem` |
| Medium | `48rem` | `47.999rem` |
| Large | `64rem` | `63.999rem` |

A component whose own content dictates a narrower threshold may keep it (`transfer` at `36rem`,
`date-time-picker` at `30rem`). Do not add a new one without such a reason.

---

## 6. Banned Patterns & Quality Gates

1. ❌ **NO `!important`:** The UI library never uses `!important` in any CSS file.
2. ❌ **NO Class String State Duplication:** Do not concatenate `item-selected`, `item-active`, or `is-open` classes when the element already exposes `aria-selected`, `data-state`, or `aria-expanded`.
3. ❌ **NO Arbitrary Abbreviations:** `.shin-btn`, `.shin-*-desc`, `.shin-datepicker`, and `.shin-radiogroup` are banned.
4. ❌ **NO `-root` Suffix:** Do not use a `-root` suffix for the outermost container.

---

## 7. Related Documentation

- [Theme Tokens](./tokens.md)
- [Architecture](./architecture.md)
- [Component & Hook Guidelines](./component-hooks.md)
- Enforcement: `packages/core/src/__tests__/class-naming-rules.test.ts`, `bun run check:spacing`, `bun run check:motion`
