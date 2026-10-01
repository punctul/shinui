# CSS Class Naming & Attribute Architecture

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-21
> **Applies to:** v0.1.x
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
   - Visual Variants: `[data-variant="solid | soft | outline | ghost"]`
   - Semantic Color Intent: `[data-color="..."]` resolved through the Intent Channel (`--shin-c` from `tokens.css`)
   - Density & Scale: `[data-density="compact | default | ultra"]`
   - Layout Orientation: `[data-orientation="horizontal | vertical"]`
   - Interactive State: `:disabled`, `[aria-disabled="true"]`, `[aria-selected="true"]`, `[aria-expanded="true"]`, `[aria-invalid="true"]`, `[data-state="active | inactive | open | closed"]`
   - Behavioral Flags: `[data-icon-only="true"]`, `[data-interactive="true"]`, `[data-sticky-header="true"]`

### Why This Architecture?
- **Zero Confusion:** Developers and CSS readers immediately know whether a selector targets a structural element (`.shin-card-header`) or a visual modifier (`[data-variant="elevated"]`).
- **Lean React Render Body:** Eliminates dynamic class string concatenation pipelines (`cn("shin-btn", isPrimary && "shin-btn-primary", isCompact && "shin-density-compact")`).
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
- `.shin-sr-text` — screen-reader-only text.
- `.shin-control` — shared form-control surface (borders, height, hover, focus ring, invalid, disabled) used by `Input`, `NativeSelect`, `Select`, `Combobox`, `DatePicker`, and `DateTimePicker`.
- `.shin-floating-panel` — shared anchored popup surface (positioning layer, surface, border, radius, elevation) used by `Popover`, `HoverCard`, `Select`, `Combobox`, `DatePicker`, and `DateTimePicker`.
- `.shin-option-item` — shared listbox/command option row (padding, radius, disabled state, coarse-pointer target) used by `Select`, `Combobox`, and `Command`.
- `.shin-menu-item`, `.shin-menu-item-text`, `.shin-menu-item-slot-left/right`, `.shin-menu-separator`, `.shin-menu-label` — the single menu item/separator/label skin used by `DropdownMenu`, `ContextMenu`, and `Menubar`.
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
| Menu item / separator / label | `utils/menu-core` | DropdownMenu, ContextMenu, Menubar, Select, Command |

- **Never** write `className="shin-button"` in a component's TSX; render `<Button variant density color>` and let it own the class and CSS dependency.
- When a component composes another, its per-component stylesheet must receive the dependency CSS through the build graph (relative or `@punctul/core/<component>` imports). `bun run check:css-deps` fails the build when an emitted `shin-*` class is missing from `dist/<component>/style.css`.
- If no public component owns the primitive, extract a shared structural class (Option C in `styles/shared.css`) instead of copying rules: `.shin-control` (input/select/combobox/date-picker triggers), `.shin-option-item` (select/combobox/command items), and `.shin-floating-panel` (anchored floating panels).
- Do not force composition when semantics differ: Toast ≠ Alert (accent stripe/stack/progress), EmptyState/Stat/Dropzone ≠ Card (dashed/minimal/stat variants), ScrollProgress ≠ Progress, combobox/listbox triggers ≠ Input, menu items (`role="menuitem"`) ≠ options (`role="option"`).

### 2.4. Root Elements (No `-root` Suffix)
- The outermost wrapper of a component carries the main component class name:
  - ✅ `<div className="shin-combobox">` (NOT `.shin-combobox-root`)
  - ✅ `<div className="shin-date-picker">` (NOT `.shin-datepicker-root`)
  - ✅ `<div className="shin-input">` or container `<div className="shin-input-container">`
- Inner native elements are named semantically:
  - `.shin-input-control` (the native `<input>`)
  - `.shin-select-native` (the native `<select>`)
  - `.shin-table` (the native `<table>` within `.shin-table-container`)

---

### 2.5. Keyframes Naming (`shin-[component-]action[-direction]`)

All `@keyframes` names use the `shin-` namespace with semantic action words:

- **Shared library** (in `styles/animations.css`): no component segment — `shin-fade-in`, `shin-fade-out`, `shin-scale-in`, `shin-scale-out`, `shin-slide-in-from-{top,bottom}`, `shin-spin`, `shin-chart-draw`, `shin-bar-grow`.
- **Component-specific**: include the component segment — `shin-modal-scale-in`, `shin-toast-slide`, `shin-select-fade`, `shin-radar-ping`, `shin-progress-indeterminate-anim`.
- Loop animations declare `animation-iteration-count: var(--shin-animation-iteration, infinite)` so `prefers-reduced-motion` can cap them via tokens.
- Enter keyframes must ship an **exit pairing**: either a `[data-state="closed"]` transition kept alive by `usePresence`, or `@starting-style` + `transition-behavior: allow-discrete` for native `<dialog>` overlays. An enter animation without an exit counterpart is incomplete.
- Only composited properties (`transform`, `opacity`) and cheap paint (`stroke-dashoffset`, `fill`) may be animated — never `width`, `height`, `top`, `left`, `background-position`, or `filter`. The sanctioned exception is the single absolutely-positioned indicator overlay used by Tabs and the segmented RadioGroup (`.shin-tabs-indicator`, `.shin-radio-indicator`): it may transition `width`/`height` without reflowing siblings.
- Scroll-driven reveal uses the shared `.shin-scroll-reveal` utility (guarded by `@supports (animation-timeline: view())` + `prefers-reduced-motion: no-preference`). Gesture motion (drag/swipe) is always opt-in via props (`dragToDismiss`, `swipeToDismiss`) — never default-on — and numeric tweening lives only in `useAnimatedNumber`.
- Enforced by `packages/core/src/__tests__/class-naming-rules.test.ts`.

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
> Any ad-hoc density values such as `comfortable` or `large` are strictly forbidden. `TableDensity` must conform to `"compact" | "default" | "ultra"`.

Components should inherit spacing and heights from CSS variables declared in `tokens.css`. Spacing is organised in two tiers:

**Tier 1 — Scale primitives** (fixed, density-independent):

| Token | `3xs` | `2xs` | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` | `3xl` |
|---|---|---|---|---|---|---|---|---|---|
| px | 2 | 4 | 6 | 8 | 12 | 16 | 24 | 32 | 48 |

**Tier 2 — Semantic density tokens** (re-declared per `[data-density]`, referencing Tier 1 wherever the value is on-scale):
- `--shin-control-height`, `--shin-control-padding-x`, `--shin-control-gap`, `--shin-control-font-size`
- `--shin-table-cell-padding-y`, `--shin-table-cell-height`
- `--shin-surface-padding`, `--shin-panel-padding`, `--shin-form-gap`
- `--shin-list-item-padding-{x,y}`, `--shin-chip-padding-{x,y}`

**Choosing a tier:**
1. Spacing that must shrink/grow with density (control padding, card/stat/drawer padding, list items, table cells) → **Tier 2**. Prefer this over writing per-`[data-density]` padding overrides inside the component.
2. Fixed internal rhythm (icon–label gap, title/description margin) → **Tier 1**.

Hardcoded spacing literals are forbidden except optical micro-adjustments (sub-2px nudges, SVG label/thumb centering, `em`-relative inline padding), which keep their literal value with an `/* optical */` comment. Negative margins that bleed past a container edge must be derived as `calc(-1 * var(--shin-space-*))` using the same step as the padding they cancel.

Enforced by `bun run check:spacing` ([scripts/check-spacing-tokens.ts](../scripts/check-spacing-tokens.ts)), which runs in the lefthook pre-commit hook.

**Layout widths are not spacing.** Tailwind v4's `max-w-*` scale also reads `--spacing-*`, so `max-w-xs/sm/md/lg/xl/2xl/3xl` collide with ShinUI's spacing tokens. Use the semantic container scale instead — `max-w-page`, `max-w-shell`, `max-w-wide`, `max-w-hero`, `max-w-content`, `max-w-copy`, `max-w-lead`, `max-w-label` — never numeric `max-w-360` or arbitrary `max-w-[360px]` in app code. Enforced by `bun run check:widths` ([scripts/check-layout-widths.ts](../scripts/check-layout-widths.ts)). See [Theme Tokens](./tokens.md#43-layout-container-widths-max-w-).

---

## 5. Banned Patterns & Quality Gates

1. ❌ **NO `!important`:** The UI library never uses `!important` in any CSS file.
2. ❌ **NO Class String State Duplication:** Do not concatenate `item-selected`, `item-active`, or `is-open` classes when the element already exposes `aria-selected`, `data-state`, or `aria-expanded`.
3. ❌ **NO Arbitrary Abbreviations:** `.shin-btn`, `.shin-*-desc`, `.shin-datepicker`, and `.shin-radiogroup` are banned.
4. ❌ **NO `-root` Suffix:** Do not use a `-root` suffix for the outermost container.

---

## 6. Related Documentation

- [Theme Tokens](./tokens.md)
- [Architecture](./architecture.md)
- [Component & Hook Guidelines](./component-hooks.md)
- Enforcement: `packages/core/src/__tests__/class-naming-rules.test.ts`, `bun run check:spacing`
