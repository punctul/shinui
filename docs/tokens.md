# Theme Tokens

> **Type:** Guide · **Status:** Active
> **Owner:** @punctul/maintainers · **Last reviewed:** 2026-10-31
> **Applies to:** v0.1.x
> **Canonical for:** token architecture, OKLCH palette, density scales, Tailwind bridge
> **Related:** [CSS Naming](./css-naming.md) · [Architecture](./architecture.md) · [Review Gates](./review-gates.md)

This document explains the architecture of ShinUI's token system. The shipped CSS lives in
[`packages/tokens/src/tokens.css`](../packages/tokens/src/tokens.css) and is the source of
truth; this page does not duplicate the full stylesheet.

---

## 1. Architectural Evolution & Key Lessons

### 1.1. The Paradigm Shift (Legacy Plugin ➔ Pure CSS-First)
Modern UI systems are abandoning heavy JavaScript plugins in favor of CSS-native architectures:

| Criterion | Legacy Plugin Architecture | Modern CSS-First Architecture | Engineering Evaluation |
| :--- | :--- | :--- | :--- |
| **Theme Injection** | JavaScript Tailwind plugin in `tailwind.config.js` | **Pure CSS-First** via CSS custom properties | **Major Advancement:** Eliminates JS plugin boot time; integrates directly with Tailwind CSS v4 and Lightning CSS. |
| **Surface Hierarchy** | `bg-content1`, `bg-content2`, `bg-content3`, `bg-content4` | **`bg-surface`** and **`bg-overlay`** | **Clearer Semantics:** Deprecates confusing numbered scales; uses `surface` for page containers and `overlay` for Popover/Modal Top Layer elements. |
| **Color Scale Derivation**| Manual declarations across 50–900 shades | Standard **`color-mix()`** functions | **Efficient:** The browser calculates hover, active, and secondary shades dynamically without bloating stylesheets with redundant variables. |
| **Contrast Pairs** | Ad-hoc pairs; prone to contrast bugs | Standardized **`-foreground`** pairs | **A11y Compliance:** Guarantees accessible text contrast pairs (e.g., `--primary` always pairs with `--primary-foreground`). |

### 1.2. Design Gaps in Generic Libraries & ShinUI's Opportunities
While modern component libraries have advanced styling mechanisms, significant gaps remain for technical and data-dense applications:
1. **Lack of Data-Dense UI Support:** Generic libraries focus on spacious marketing sites with loose padding, lacking **Density Scaling tokens (`compact`, `default`, `ultra`)** needed for financial consoles, GIS tooling, or enterprise data grids.
2. **Missing Chart & Visualization Tokens:** Consumers building charts are typically forced to hardcode raw hex values or import monolithic charting packages. Cohesive data visualization palettes aligned with the main UI theme are virtually absent.
3. **Legacy Color Spaces:** Most libraries still rely on HSL and sRGB. ShinUI adopts **OKLCH**—a perceptually uniform color space that maintains constant perceived lightness, preventing muddy dark tones and oversaturated light tones.

---

## 2. Token Architecture

ShinUI ships semantic tokens directly as OKLCH values — there is no generated primitive palette layer:

- **Theme tokens** (surfaces, elevation, foregrounds, borders, intent pairs, chart/syntax palettes) live in two theme blocks: light on `:root, [data-theme="light"]` and dark on `.dark, [data-theme="dark"]`. Derived theme values (`--shin-primary-hover`, `--shin-trend-up/down`, etc.) are re-declared in both blocks so nested `[data-theme]` subtrees resolve their own values.
- **Static scales** (spacing, containers, typography, radius, z-index, motion) are declared once on `:root` and never reset inside nested theme subtrees.
- **Domain tokens** add density tiers (`[data-density]`) and Intent Channel helpers (`--shin-c-soft`, `--shin-c-tint`, `--shin-c-outline`, `--shin-c-ink`, …) derived per `[data-color]` scope.

---

## 3. Token Hierarchy Specifications

### 3.1. Semantic System Tokens

ShinUI components **must only reference** these semantic/domain tokens, never raw color literals.

#### A. Background & Elevation Surfaces
- `--shin-bg`: Primary background for the entire application viewport.
- `--shin-surface`: Container background for level-1 cards, panels, and sidebars.
- `--shin-surface-secondary`: Secondary surface background (tracks, hover fills, secondary panels) declared as OKLCH per theme.
- `--shin-overlay`: Translucent elevated surface for glass/highlight panels (for example Card `variant="glass"` and Menubar). Opaque dialogs and anchored floating panels keep `--shin-surface` so text stays solid over page content.
- Theme blocks are nestable: `[data-theme="light"]` inside a dark subtree restores the light theme and vice versa.

#### B. Intent Roles & Paired Foregrounds
Every intent role pairs with a dedicated `-fg` token verified by `bun run check:contrast` to meet WCAG 2.1 AA (**4.5:1** minimum) in both themes:
- `--shin-primary` & `--shin-primary-fg`: Brand identity, primary call-to-action (CTA).
- `--shin-secondary` & `--shin-secondary-fg`: Secondary actions, auxiliary badges.
- `--shin-accent` & `--shin-accent-fg`: Interactive highlights, active tabs, focus states.
- `--shin-success` & `--shin-success-fg`: Confirmation states, completions, positive trends.
- `--shin-warning` & `--shin-warning-fg`: Alerts, pending states.
- `--shin-danger` & `--shin-danger-fg`: Errors, destructive actions, negative trends.

Text and icons on transparent/soft/outline surfaces use `--shin-c-ink` via the Intent Channel (`--shin-warning-text` for warning in light mode; secondary uses `--shin-secondary-fg`). `--shin-c-ink` is validated to ≥4.5:1 on both `surface` and the 12% soft tint. Arbitrary custom colors (`data-color="custom"`) use a relative-color lightness heuristic that is approximate and requires CSS relative color syntax support; verify critical custom colors manually.

#### C. Typography & Borders
- `--shin-fg`: Primary text color (highest contrast rating).
- `--shin-fg-muted`: Secondary descriptions, timestamps, placeholders.
- `--shin-fg-subtle`: Subtle metadata and captions (disabled controls use reduced opacity instead).
- `--shin-border`: Standard component/card border and dividers.
- `--shin-border-subtle`: Subtle dividers, table gridlines, filled tracks.
- `--shin-border-control`: Interactive control boundary (inputs, selects, checkboxes, radios, switches, outline buttons) calibrated to ≥3:1 against page/surface backgrounds in both themes.
- `--shin-border-hover`: Hover state for control borders (≥3:1 on surface).
- `--shin-ring`: Focus outline ring for keyboard navigation (`Tab`), ≥3:1 on page/surface.

---

### 3.2. Spacing, Layout & Density Tokens

#### A. Spacing Scale (t-shirt primitives)
All layout spacing (`padding`, `margin`, `gap`) derives from a t-shirt scale in `tokens.css` (Tailwind bridge: `--spacing-*`):

| Token | Value | Pixels |
| :--- | :---: | :---: |
| `--shin-space-0` | `0` | 0px |
| `--shin-space-3xs` | `0.125rem` | 2px |
| `--shin-space-2xs` | `0.25rem` | 4px |
| `--shin-space-xs` | `0.375rem` | 6px |
| `--shin-space-sm` | `0.5rem` | 8px |
| `--shin-space-md` | `0.75rem` | 12px |
| `--shin-space-lg` | `1rem` | 16px |
| `--shin-space-xl` | `1.5rem` | 24px |
| `--shin-space-2xl` | `2rem` | 32px |
| `--shin-space-3xl` | `3rem` | 48px |

Rules of engagement:
- Off-grid literals are forbidden except **optical micro-adjustments** — sub-2px nudges or `em`-relative optical lengths — which stay literal and carry an `/* optical */` comment. Larger optical offsets must be derived from tokens (`calc(var(--shin-touch-target) / -2)`, `calc(-1 * var(--shin-space-sm))`, …).
- Negative margins that bleed past a container edge must be derived: `calc(-1 * var(--shin-space-*))` with the same step as the padding they cancel.
- `var()` fallbacks on spacing/density tokens are forbidden — tokens are always defined, and fallbacks silently break density scaling.

#### B. Semantic Spacing (density-aware)
ShinUI provides three density tiers passed via each component's `density?: "compact" | "default" | "ultra"` prop. Components set `data-density` and read semantic tokens from `tokens.css`, which remaps them per tier. A wrapper `[data-density]` rescopes raw CSS inside it, but components that declare their own `density` render `data-density="default"` and reset the tier — pass the prop explicitly (or omit the attribute when composing, as Pagination does for Button).

| Token Property | `density="compact"` | `density="default"` | `density="ultra"` |
| :--- | :---: | :---: | :---: |
| `--shin-control-height` (Button/Input height) | `2rem` (32px) | `2.5rem` (40px) | `1.625rem` (26px) |
| `--shin-control-padding-x` (Horizontal padding) | `0.625rem` (10px) | `0.875rem` (14px) | `0.375rem` (6px) |
| `--shin-control-gap` (Icon-text gap) | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |
| `--shin-control-font-size` | `0.8125rem` (13px) | `0.875rem` (14px) | `0.75rem` (12px) |
| `--shin-table-cell-padding-y` (Table row padding) | `0.375rem` (6px) | `0.75rem` (12px) | `0.1875rem` (3px) |
| `--shin-table-cell-height` | `2rem` (32px) | `2.75rem` (44px) | `1.5rem` (24px) |
| `--shin-form-gap` (Form field stack gap) | `0.75rem` (12px) | `1.25rem` (20px) | `0.5rem` (8px) |
| `--shin-surface-padding` (Alert, Stat, Chart toolbar, Card block inset) | `0.75rem` (12px) | `1rem` (16px) | `0.5rem` (8px) |
| `--shin-panel-padding` (Modal drawer body, Card inline inset) | `1rem` (16px) | `1.5rem` (24px) | `0.75rem` (12px) |
| `--shin-list-item-padding-y` (Menu/Option/VirtualList/Accordion/DescriptionList) | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |
| `--shin-list-item-padding-x` | `0.5rem` (8px) | `0.75rem` (12px) | `0.375rem` (6px) |
| `--shin-list-item-font-size` (VirtualList rows) | `0.8125rem` (13px) | `0.875rem` (14px) | `0.75rem` (12px) |
| `--shin-chip-padding-x` (Badge/Kbd) | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |
| `--shin-chip-height` | `1.25rem` (20px) | `1.5rem` (24px) | `1rem` (16px) |
| `--shin-chip-font-size` | `0.6875rem` (11px) | `0.75rem` (12px) | `0.625rem` (10px) |
| `--shin-chip-dot-size` | `0.375rem` (6px) | `0.375rem` (6px) | `0.25rem` (4px) |
| `--shin-tab-height` / `--shin-tab-padding-x` | `1.875rem` / `0.75rem` | `2.25rem` / `1rem` | `1.5rem` / `0.5rem` |
| `--shin-switch-track-width` / `--shin-switch-track-height` / `--shin-switch-thumb-size` | `2.25rem` / `1.25rem` / `0.875rem` | `2.75rem` / `1.5rem` / `1.125rem` | `1.75rem` / `1rem` / `0.625rem` |
| `--shin-card-title-font-size` | `1rem` (16px) | `1.125rem` (18px) | `0.875rem` (14px) |
| `--shin-calendar-cell-size` (day/month/year cells) | `1.875rem` (30px) | `2.25rem` (36px) | `1.625rem` (26px) |
| `--shin-calendar-level-min-width` (month/year grid) | `16.875rem` | `19.5rem` | `15.125rem` |
| `--shin-calendar-level-cell-height` | `1.875rem` | `2.25rem` | `1.625rem` |
| `--shin-choice-size` / `--shin-choice-dot-size` (Checkbox/RadioGroup) | `1rem` / `0.4375rem` | `1.125rem` / `0.5rem` | `0.875rem` / `0.375rem` |
| `--shin-slider-track-height` / `--shin-slider-thumb-size` | `0.25rem` / `0.875rem` | `0.375rem` / `1.125rem` | `0.1875rem` / `0.75rem` |
| `--shin-dropzone-min-height` / `--shin-dropzone-icon-size` | `6.875rem` / `1.75rem` | `10rem` / `2.25rem` | `5rem` / `1.5rem` |
| `--shin-timeline-marker-size` | `1rem` (16px) | `1.25rem` (20px) | `0.875rem` (14px) |

Semantic tokens may carry pixel-tuned values that intentionally sit off the spacing grid (e.g. `0.625rem`, `0.875rem`, `1.625rem`, `0.1875rem`, `0.4375rem`, `1.25rem`); these are documented tuning steps, not accidental drift. Components must still reference tokens, never literals.

**Touch target (static, not density-varying):** `--shin-touch-target: 2.75rem` (44px) lives in the static `:root` layout tokens. Under `@media (pointer: coarse)`, controls promote to it: Button, Tabs, Accordion, Menu/Option items, Slider input, Switch hit area, Checkbox/Radio labels, ColorPicker swatches, OTP boxes, and `.shin-control` form surfaces; Calendar cell tokens are overridden to the same 44px target. On fine pointers the density heights apply.

**Disabled state:** components share `--shin-disabled-opacity: 0.5` from the static `:root` tokens instead of repeating raw opacity literals. Disabled controls use reduced opacity plus `cursor: not-allowed`; the opacity is intentionally not density-dependent.

**High contrast / reduced transparency:** under `@media (prefers-contrast: more)` the theme blocks strengthen muted text, borders, control boundaries, and the focus ring. Under `@media (prefers-reduced-transparency: reduce)` frosted glass/blur surfaces (glass cards, blur/scrolled-transparent navbars, glass menubars, chart tooltips) drop `backdrop-filter` and switch to opaque `var(--shin-surface)`, while the modal backdrop drops `backdrop-filter` and keeps its translucent scrim.

---

### 3.3. Performance Data UI & Chart Tokens

Dedicated token scales for data-dense grids, tables, and metric visualizations:

#### A. Data Visualization Palette (`--shin-chart-1` through `--shin-chart-8`)
Eight categorical OKLCH hues recalibrated to ≥3:1 against light and dark surfaces (`check:contrast`). Hue alone is not color-blind safe — pair multi-series charts with direct labels, legends, or patterns. Solid fills pick an explicit foreground for mid-tone light hues (chart-2/4/6/7) so text stays ≥4.5:1:
- `--shin-chart-1`: Ocean Blue (Primary metric).
- `--shin-chart-2`: Emerald Green (Revenue / Positive trend).
- `--shin-chart-3`: Amethyst Purple (Segments / Distributions).
- `--shin-chart-4`: Coral Orange (Alerts / Interactions).
- `--shin-chart-5`: Ruby Red (Expenses / Outliers).
- `--shin-chart-6`: Cyan / Teal (Network / Latency).
- `--shin-chart-7`: Amber Gold (Forecasts / Targets).
- `--shin-chart-8`: Deep Indigo (Benchmarks / Averages).

#### B. Metric Tokens
- `--shin-trend-up`: Positive metric indicator (aliases `--shin-success`).
- `--shin-trend-down`: Negative metric indicator (aliases `--shin-danger`).

---

### 3.4. Motion & Acceleration Tokens

**Easings:**

- `--shin-ease-spring`: `cubic-bezier(0.16, 1, 0.3, 1)` (Responsive, smooth spring curve for dialogs and popovers).
- `--shin-ease-spring-bounce`: `linear(0, 0.25, 0.55, 0.85, 1.05, 1.12, 1.1, 1.05, 1.01, 1)` (Playful overshoot: counter pop, tab indicator, check draw).
- `--shin-ease-smooth`: `cubic-bezier(0.4, 0, 0.2, 1)` (Accordion collapse/expansion and color transitions).
- `--shin-ease-out`: `cubic-bezier(0, 0, 0.2, 1)` (Decorative loops: radar ping, ripples, form messages).
- `--shin-ease-in-out`: `cubic-bezier(0.4, 0, 0.6, 1)` (Symmetric loops: skeleton pulse).
- `--shin-ease-linear`: `linear` (Spinners and indeterminate progress).

**Durations:**

- `--shin-duration-instant`: `100ms` (Micro feedback: command palette item highlight).
- `--shin-duration-fast`: `150ms` (Hover, focus, toggle switches, overlay enter/exit).
- `--shin-duration-normal`: `250ms` (Modal, popover, and accordion expansions).
- `--shin-duration-slow`: `300ms` (Drawer skin slides).
- `--shin-duration-slower`: `500ms` (Button ripple).
- `--shin-duration-draw`: `800ms` (Chart draw-in / value glide: stroke-dashoffset).
- Loop durations (decorative, one token per loop): `--shin-duration-spin` (`650ms`), `--shin-duration-shimmer` (`1800ms`), `--shin-duration-pulse` (`1500ms`), `--shin-duration-ping` (`1600ms`), `--shin-duration-indeterminate` (`1500ms`).
- `--shin-duration-stagger`: `40ms` (Staggered chart/mark entrance step: `calc(var(--shin-stagger) * var(--shin-duration-stagger))`).

**Shorthands & loop control:**

- `--shin-transition-fast`: `--shin-duration-fast` + `--shin-ease-smooth` shorthand.
- Composite transition tokens: `--shin-transition-normal` (normal + smooth), `--shin-transition-slow` (slow + smooth), `--shin-transition-spatial` (slow + smooth, spatial/large-surface motion). Use them for app-owned overlays so reduced motion collapses the duration automatically.
- Semantic motion shorthands: `--shin-motion-enter` (normal + spring), `--shin-motion-exit` (fast + out), `--shin-motion-hover` (fast + smooth), `--shin-motion-expand` (normal + smooth). Prefer these for shared overlay/expand/hover transitions so components do not re-pick duration and easing pairs. They resolve through the duration/easing tokens, so reduced motion still collapses them to 1ms.
- `--shin-animation-iteration`: `infinite`. Infinite loops declare `animation-iteration-count: var(--shin-animation-iteration, infinite)` so reduced motion can cap them at one iteration.

**Reduced motion (three layers):**

1. `tokens.css` overrides every `--shin-duration-*` to `1ms` and sets `--shin-animation-iteration: 1` under `@media (prefers-reduced-motion: reduce)` — token-driven motion becomes instant while still firing end events (required by `usePresence` exit animations).
2. Component stylesheets add local `@media (prefers-reduced-motion: reduce)` overrides where a 1ms collapse is not enough (chart entrances, transform feedback, indeterminate progress, Toast countdown bar).
3. `styles/base.css` keeps an explicit `animation: none; transition: none` kill switch for overlay keyframes as a safety net.

JS motion honors `useReducedMotion` inside React and the pure `prefersReducedMotion()` helper (from `@punctul/primitives/motion`) outside React: `useAnimatedNumber` snaps, `useFlipTransition` no-ops, DataTable sort FLIP skips, Form scrolling uses `auto`, and Toast swipe / Modal drag-close timers complete immediately. For app-owned overlays, `@punctul/core/styles.css` exports the token-driven `.shin-fade-in` and `.shin-rise-in` entrance utilities.

**What we animate:** `transform`, `opacity`, `stroke-dashoffset`, `fill`, `stroke` (short paint), and SVG paint/geometry (`stroke-width`, `r`, `x`, `y`) for short hover/focus feedback. **What we never animate:** `top`, `left`, `background-position`, `filter`; `width`/`height` are avoided except the absolute Tabs/RadioGroup/ToggleGroup indicator overlay, and `grid-template-rows` expansion (`0fr → 1fr` on one container) is limited to Accordion, DataTable expand, and TreeView. Modal discrete `display`/`overlay` transitions use `allow-discrete`. Enforced by `bun run check:motion` ([scripts/check-motion.ts](../scripts/check-motion.ts)).

- `--shin-backdrop-blur`: `blur(12px)` (Frosted glass effect for native dialog backdrops).

---

## 4. Integration with Tailwind CSS v4 & Native CSS

### 4.1. Tailwind v4 `@theme` Configuration
Consumers include `tokens.css` and map properties within their root stylesheet:

```css
@import "tailwindcss";

@theme {
  /* Semantic color mappings to Tailwind utility classes */
  --color-background: var(--shin-bg);
  --color-surface: var(--shin-surface);
  --color-overlay: var(--shin-overlay);
  --color-foreground: var(--shin-fg);
  --color-foreground-muted: var(--shin-fg-muted);
  
  --color-primary: var(--shin-primary);
  --color-primary-foreground: var(--shin-primary-fg);
  --color-accent: var(--shin-accent);
  --color-accent-foreground: var(--shin-accent-fg);
  --color-danger: var(--shin-danger);
  --color-danger-foreground: var(--shin-danger-fg);

  /* Chart color scales */
  --color-chart-1: var(--shin-chart-1);
  --color-chart-2: var(--shin-chart-2);
  --color-chart-3: var(--shin-chart-3);
  --color-chart-4: var(--shin-chart-4);

  /* Radii, Spacing Scale & Easings */
  --radius-sm: var(--shin-radius-sm);
  --radius-md: var(--shin-radius-md);
  --radius-lg: var(--shin-radius-lg);
  --ease-spring: var(--shin-ease-spring);

  --spacing-3xs: var(--shin-space-3xs);
  --spacing-2xs: var(--shin-space-2xs);
  --spacing-xs: var(--shin-space-xs);
  --spacing-sm: var(--shin-space-sm);
  --spacing-md: var(--shin-space-md);
  --spacing-lg: var(--shin-space-lg);
  --spacing-xl: var(--shin-space-xl);
  --spacing-2xl: var(--shin-space-2xl);
  --spacing-3xl: var(--shin-space-3xl);
}
```

The shipped bridge also maps `--color-border-control`, `--color-border-hover`, `--color-warning-text`, `--color-trend-up/down`, `--color-kbd-edge`, `--font-mono`, and `--blur-backdrop`. Avoid using raw `--color-warning` as text on light surfaces; prefer `warning-text` or the `--shin-c-ink` channel.

### 4.2. Dynamic Shades via `color-mix()`
ShinUI generates auxiliary shades natively without stylesheet bloat:
```css
/* Hover shades mix toward each intent's paired fg token (correct direction in both themes) */
/* Hover shades move away from each intent's paired fg token (inverse lightness),
   so text contrast never drops below the base pair in either theme. */
--shin-c-soft: color-mix(in oklch, var(--shin-c) 12%, var(--shin-surface));
--shin-c-hover: color-mix(in oklch, var(--shin-c) 88%, oklch(from var(--shin-c-fg) calc(1 - l) 0 0));
--shin-c-tint: color-mix(in oklch, var(--shin-c) 12%, transparent);
```
Intent Channel helpers (`--shin-c-soft`, `--shin-c-soft-hover`, `--shin-c-hover`, `--shin-c-outline`, `--shin-c-tint`, `--shin-c-ink`) centralize the standard 12%/22%/88%/30% mixes under `[data-color]`.

**Focus treatment:** keyboard focus uses `outline: 2px solid var(--shin-ring); outline-offset: 2px` (with `outline-color` overridden for invalid controls and intent-colored buttons) instead of a `box-shadow` with a `--shin-bg` gap, so the ring composes correctly on `surface`, `overlay`, cards, and dialogs in both themes. Invalid controls switch the outline to `var(--shin-danger)`; the flush field variant keeps its underline focus treatment.

### 4.3. Layout Container Widths (`max-w-*`)

Spacing and width are separate scales. Tailwind v4's max-width scale also reads
`--spacing-*`, so the bridge's `--spacing-xs/sm/md/lg/xl/2xl/3xl` tokens would silently
turn `max-w-2xl` into **2rem** and `max-w-sm` into **0.5rem**. For this reason ShinUI
ships semantic container tokens in a non-colliding namespace:

| Token | Value | Typical use |
| :--- | :--- | :--- |
| `max-w-page` | 90rem (1440px) | Navbar and docs shell |
| `max-w-shell` | 80rem (1280px) | Landing sections |
| `max-w-hero` | 64rem (1024px) | Hero title |
| `max-w-content` | 56.25rem (900px) | Docs article column |
| `max-w-copy` | 48rem (768px) | Long-form copy |
| `max-w-lead` | 42rem (672px) | Lead paragraphs |
| `max-w-label` | 9rem (144px) | Truncated type labels |

**Rules:**
1. Use the semantic container tokens above for layout widths.
2. **Never** use `max-w-xs`, `max-w-sm`, `max-w-md`, `max-w-lg`, `max-w-xl`, `max-w-2xl`,
   or `max-w-3xl` with the ShinUI Tailwind bridge; they collide with spacing tokens.
3. Do not use numeric `max-w-360` or arbitrary `max-w-[360px]` utilities in app code;
   add a container token when the scale is missing.
4. `bun run check:widths` enforces rules 1–3 in CI and lefthook.

The source of truth is `--shin-container-*` in `tokens.css`, mapped to `--container-*`
in `tailwind.css`. Because these names do not exist in `--spacing-*`, `max-w-page` etc.
resolve to the intended width.

### 4.4. Typography Scale

Typography tokens are defined globally and component CSS consumes them. Tailwind exposes them
through an explicit **namespaced** bridge so the default `text-*` scale does not reflow every
existing docs page:

```tsx
<h2 className="text-shin-3xl leading-shin-snug tracking-shin-tight">...</h2>
```

| Utility family | Example | Maps to |
| :--- | :--- | :--- |
| Font size + paired line height | `text-shin-md` | `--shin-text-md` + `--shin-leading-normal` |
| Line height | `leading-shin-loose` | `--shin-leading-loose` |
| Tracking | `tracking-shin-wider` | `--shin-tracking-wider` |

The default `text-xs/sm/base/…` utilities remain on Tailwind's scale for consumers. The
namespaced bridge is intended for consumer-authored bespoke UI and for the demos under
`apps/docs/content/**`; the docs app shell itself uses `<Text>` / `<Heading>` components
(see [Rule 04 §3](../.agents/rules/04_styling_and_a11y.md)). `check:tokens` rejects default
typography utilities in `apps/docs` so the namespaced bridge cannot regress, and
`check:dogfood` rejects visual utilities in app shells.

Use `text-shin-*` for bespoke consumer UI and demos; use `<Text variant>` / `<Heading size>`
inside ShinUI consumer-app shells.

| Size token | Value | Size token | Value |
| :--- | :--- | :--- | :--- |
| `--shin-text-2xs` | 0.625rem (10px) | `--shin-text-xl` | 1rem (16px) |
| `--shin-text-xs` | 0.6875rem (11px) | `--shin-text-2xl` | 1.125rem (18px) |
| `--shin-text-sm` | 0.75rem (12px) | `--shin-text-3xl` | 1.25rem (20px) |
| `--shin-text-base` | 0.8125rem (13px) | `--shin-text-4xl` | 1.5rem (24px) |
| `--shin-text-md` | 0.875rem (14px) | `--shin-text-5xl` | 1.875rem (30px) |
| `--shin-text-lg` | 0.9375rem (15px) | `--shin-text-6xl` | 2.25rem (36px) |
| | | `--shin-text-7xl` | 2.5rem (40px) |
| | | `--shin-text-9xl` | 3.75rem (60px) |
| | | `--shin-text-display` | 4rem (64px) |

Fonts: `--shin-font-sans` (system UI stack, mapped to Tailwind `--font-sans`) and `--shin-font-mono` (`--font-mono`). Line heights: `--shin-leading-none` (1), `tight` (1.1), `snug` (1.25), `compact` (1.3),
`normal` (1.4), `relaxed` (1.5), `loose` (1.6), `display` (1.75). Tracking:
`--shin-tracking-tight` (-0.03em), `snug` (-0.015em), `wide` (0.02em),
`wider` (0.05em). Weights: `--shin-weight-regular` (400) through
`--shin-weight-extrabold` (800).

### 4.5. Layer Scale

| Token | Value | Use |
| :--- | :--- | :--- |
| `--shin-z-below` | -1 | Hover bridge / behind parent |
| `--shin-z-base` | 0 | Page content |
| `--shin-z-raised` | 1 | Local raised/selected element |
| `--shin-z-cell` | 5 | Sticky table cell/row |
| `--shin-z-sticky` | 10 | Sticky table header |
| `--shin-z-sticky-corner` | 15 | Sticky table header/column corner cell |
| `--shin-z-header` | 40 | App header |
| `--shin-z-overlay` | 50 | Popover, menu, tooltip, select |
| `--shin-z-toast` | 100 | Toast region |
| `--shin-z-max` | 9999 | Legacy maximum layer |

Native `<dialog>` uses the browser Top Layer and does not depend on z-index. Component CSS
should use these variables instead of raw numbers.

`bun run check:tokens` validates the TS maps, the Tailwind `@theme` mappings, the
spacing/container namespace separation, and rejects raw `font-size`, `line-height`,
`letter-spacing`, `font-weight`, and `z-index` values in component CSS (optical relative
values are allowed).

---

## 5. Source of Truth: `tokens.css`

The shipped token definition lives in [`packages/tokens/src/tokens.css`](../packages/tokens/src/tokens.css). That file is the source of truth; this document explains the model, not a copy of the CSS.

| Group | Representative tokens | Notes |
| :--- | :--- | :--- |
| Surfaces | `--shin-bg`, `--shin-surface`, `--shin-surface-secondary`, `--shin-overlay` | Declared in light/dark theme blocks; nested `[data-theme]` subtrees resolve their own values. |
| Foreground | `--shin-fg`, `--shin-fg-muted`, `--shin-fg-subtle` | Muted/subtle text meets WCAG AA on its surface (`check:contrast`). |
| Borders | `--shin-border`, `--shin-border-subtle`, `--shin-border-control`, `--shin-border-hover`, `--shin-ring` | `border-control`/`border-hover`/`ring` meet ≥3:1 UI contrast. |
| Intent roles | `--shin-primary`, `--shin-accent`, `--shin-success`, `--shin-warning`, `--shin-danger` (+ `-fg`, `warning-text`) | Components consume the Intent Channel (`data-color` + `--shin-c`/`--shin-c-ink`), not per-component colors. |
| Data UI | `--shin-chart-1..8`, `--shin-trend-up/down` | Categorical palette ≥3:1 on surfaces; `trend-*` re-declared in both theme blocks. |
| Spacing / radius | `--shin-space-*`, `--shin-radius-*` | Scale primitives; density tokens reference them. |
| Density | `--shin-control-*`, `--shin-table-cell-*`, `--shin-surface-padding` | Re-declared per `[data-density="compact|default|ultra"]`. |
| Motion | `--shin-duration-*`, `--shin-ease-*`, `--shin-animation-iteration` | Honors `prefers-reduced-motion`; enforced by `check:motion`. |

### Maintaining Tokens

1. Change the token in [`packages/tokens/src/tokens.css`](../packages/tokens/src/tokens.css) first.
2. Update the Intent Channel tests and any component contract that references the token.
3. Run `bun run check:color`, `bun run check:contrast`, `bun run check:spacing`, and `bun run check:motion`.
4. Update this page only when the **model** or **categories** change; do not paste the stylesheet into Markdown.

Consumers import `@punctul/tokens/css`; Tailwind v4 users also import `@punctul/tokens/tailwind`. The bridge is documented in `packages/tokens/src/tailwind.css`.

---

## 6. Summary

ShinUI's Theme Token architecture embraces the best patterns of modern design systems—a Pure CSS-First mindset, zero runtime plugin overhead, native `color-mix()` transformations, and explicit `surface / overlay` structures—while establishing key differentiators:
- 🎨 **Perceptually Uniform OKLCH:** Visual fidelity on Retina and OLED displays.
- 📐 **Density Tokens:** Tailored for technical dashboards and data-dense enterprise applications.
- 📊 **Data Visualization Palette:** 8 built-in chart colors with automatic light/dark mode adaptation without external dependencies.
