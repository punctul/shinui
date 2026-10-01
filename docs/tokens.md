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

## 2. ShinUI 3-Tier Token Architecture

ShinUI organizes tokens across a strict three-tier hierarchy from raw primitives to contextual abstractions:

```
┌─────────────────────────────────────────────────────────────┐
│ Tier 1: Primitive Tokens (Raw palettes: Slate, Emerald...)  │
└─────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Tier 2: Semantic Intent Tokens (Surface, Primary, Muted...) │
└─────────────────────────────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│ Tier 3: Domain & Specialized Tokens                         │
│ ├── Layout & Density (compact, default, ultra)              │
│ ├── Performance Data UI (Table zebra, Chart-1..8, Sparkline)│
│ └── Motion & Elevation (Top Layer blur, Spring easings)     │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Token Hierarchy Specifications

### 3.1. Tier 2: Semantic System Tokens

ShinUI components **must only reference** Tier 2 and Tier 3 tokens, never raw Tier 1 primitives.

#### A. Background & Elevation Surfaces
- `--shin-bg`: Primary background for the entire application viewport.
- `--shin-surface`: Container background for level-1 cards, panels, and sidebars.
- `--shin-surface-secondary`: Secondary surface background derived via `color-mix()`.
- `--shin-overlay`: Elevated background dedicated to browser Top Layer elements (`<dialog>`, native Popover, Dropdown).

#### B. Intent Roles & Paired Foregrounds
Every intent role pairs with a dedicated `-fg` token meeting WCAG 2.1 AA contrast requirements (**4.5:1** minimum):
- `--shin-primary` & `--shin-primary-fg`: Brand identity, primary call-to-action (CTA).
- `--shin-secondary` & `--shin-secondary-fg`: Secondary actions, auxiliary badges.
- `--shin-accent` & `--shin-accent-fg`: Interactive highlights, active tabs, focus states.
- `--shin-success` & `--shin-success-fg`: Confirmation states, completions, positive trends.
- `--shin-warning` & `--shin-warning-fg`: Alerts, pending states.
- `--shin-danger` & `--shin-danger-fg`: Errors, destructive actions, negative trends.

#### C. Typography & Borders
- `--shin-fg`: Primary text color (highest contrast rating).
- `--shin-fg-muted`: Secondary descriptions, timestamps, placeholders.
- `--shin-fg-subtle`: Disabled controls, subtle metadata.
- `--shin-border`: Standard component border color.
- `--shin-border-subtle`: Dividers, table gridlines.
- `--shin-ring`: Focus outline ring for keyboard navigation (`Tab`).

---

### 3.2. Tier 3A: Spacing, Layout & Density Tokens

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
- Off-grid literals are forbidden except **optical micro-adjustments** (sub-2px nudges, SVG label/thumb centering), which stay literal and carry an `/* optical */` comment.
- Negative margins that bleed past a container edge must be derived: `calc(-1 * var(--shin-space-*))` with the same step as the padding they cancel.
- `var()` fallbacks (e.g. `var(--shin-control-padding-x, 0.875rem)`) are forbidden — tokens are always defined, and fallbacks silently break density scaling.

#### B. Semantic Spacing (density-aware)
ShinUI provides three density tiers controlled via the `density?: "compact" | "default" | "ultra"` property. Components reference semantic tokens for cross-component metrics; density tiers remap them:

| Token Property | `density="compact"` | `density="default"` | `density="ultra"` |
| :--- | :---: | :---: | :---: |
| `--shin-control-height` (Button/Input height) | `2rem` (32px) | `2.5rem` (40px) | `1.625rem` (26px) |
| `--shin-control-padding-x` (Horizontal padding) | `0.625rem` (10px) | `0.875rem` (14px) | `0.375rem` (6px) |
| `--shin-control-gap` (Icon-text gap) | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |
| `--shin-control-font-size` | `0.8125rem` (13px)| `0.875rem` (14px) | `0.75rem` (12px) |
| `--shin-table-cell-padding-y` (Table row padding) | `0.375rem` (6px) | `0.75rem` (12px) | `0.1875rem` (3px) |
| `--shin-table-cell-height` | `32px` | `44px` | `24px` |
| `--shin-form-gap` (Form field stack gap) | `0.75rem` (12px) | `1.25rem` (20px) | `0.5rem` (8px) |
| `--shin-surface-padding` (Popover/Modal/Toast/Command) | `0.75rem` (12px) | `1rem` (16px) | `0.5rem` (8px) |
| `--shin-panel-padding` (Card/Stat/Codeblock/Alert/EmptyState) | `1rem` (16px) | `1.5rem` (24px) | `0.75rem` (12px) |
| `--shin-list-item-padding-y` (Menu/Option/Tab rows) | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |
| `--shin-list-item-padding-x` | `0.5rem` (8px) | `0.75rem` (12px) | `0.375rem` (6px) |
| `--shin-list-item-font-size` (VirtualList rows) | `0.8125rem` (13px) | `0.875rem` (14px) | `0.75rem` (12px) |
| `--shin-calendar-cell-size` (day/month/year cells) | `1.875rem` (30px) | `2.25rem` (36px) | `1.625rem` (26px) |
| `--shin-calendar-level-min-width` (month/year grid) | `16.875rem` | `19.5rem` | `15.125rem` |
| `--shin-calendar-level-cell-height` | `1.875rem` | `2.25rem` | `1.625rem` |
| `--shin-touch-target` (coarse-pointer target) | `2.75rem` (44px) | `2.75rem` (44px) | `2.75rem` (44px) |
| `--shin-chip-padding-y` (Badge/Kbd/Tooltip/Legend) | `0.125rem` (2px) | `0.125rem` (2px) | `0.125rem` (2px) |
| `--shin-chip-padding-x` | `0.375rem` (6px) | `0.5rem` (8px) | `0.25rem` (4px) |

Semantic tokens may carry pixel-tuned values that intentionally sit off the primitive grid (e.g. `--shin-control-padding-x: 0.875rem`); per-size overrides inside components use tuned `rem` literals, never `var()` fallbacks.

---

### 3.3. Tier 3B: Performance Data UI & Chart Tokens

Dedicated token scales for data-dense grids, tables, and metric visualizations:

#### A. Data Visualization Palette (`--shin-chart-1` through `--shin-chart-8`)
Eight harmonized, color-blind friendly OKLCH hues that adapt cleanly between light and dark modes:
- `--shin-chart-1`: Ocean Blue (Primary metric).
- `--shin-chart-2`: Emerald Green (Revenue / Positive trend).
- `--shin-chart-3`: Amethyst Purple (Segments / Distributions).
- `--shin-chart-4`: Coral Orange (Alerts / Interactions).
- `--shin-chart-5`: Ruby Red (Expenses / Outliers).
- `--shin-chart-6`: Cyan / Teal (Network / Latency).
- `--shin-chart-7`: Amber Gold (Forecasts / Targets).
- `--shin-chart-8`: Deep Indigo (Benchmarks / Averages).

#### B. Data Table & Metric Tokens
- `--shin-table-header-bg`: Sticky header column background.
- `--shin-table-row-hover`: Hover state background for rows.
- `--shin-table-row-zebra`: Alternating zebra striping for large datasets.
- `--shin-sparkline-stroke`: Default path stroke for micro-sparklines.
- `--shin-trend-up`: Positive metric indicator (aliases `--shin-success`).
- `--shin-trend-down`: Negative metric indicator (aliases `--shin-danger`).

---

### 3.4. Tier 3C: Motion & Acceleration Tokens

**Easings:**

- `--shin-ease-spring`: `cubic-bezier(0.16, 1, 0.3, 1)` (Responsive, smooth spring curve for dialogs and popovers).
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

**Shorthands & loop control:**

- `--shin-transition-fast` / `-normal` / `-slow`: `duration` + `--shin-ease-smooth` pairs.
- `--shin-transition-spring`: `--shin-duration-normal` + `--shin-ease-spring`.
- `--shin-animation-iteration`: `infinite`. Infinite loops declare `animation-iteration-count: var(--shin-animation-iteration, infinite)` so reduced motion can cap them at one iteration.

**Reduced motion (two tiers):**

1. `tokens.css` overrides every `--shin-duration-*` to `1ms` and sets `--shin-animation-iteration: 1` under `@media (prefers-reduced-motion: reduce)` — token-driven motion becomes instant while still firing end events (required by `usePresence` exit animations).
2. `styles/base.css` keeps an explicit `animation: none; transition: none` kill switch for overlay keyframes as a safety net.

**What we animate:** `transform`, `opacity`, `stroke-dashoffset`, `fill`, `stroke` (short paint). **What we never animate:** `width`, `height`, `top`, `left`, `background-position`, `filter` — all motion in `packages/core` is composited or paint-bounded.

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

### 4.2. Dynamic Shades via `color-mix()`
ShinUI generates auxiliary shades natively without stylesheet bloat:
```css
/* Hover shades automatically lighten in dark mode and darken in light mode */
--shin-primary-hover: color-mix(in oklch, var(--shin-primary) 88%, white);
--shin-primary-subtle: color-mix(in oklch, var(--shin-primary) 12%, transparent);
--shin-surface-secondary: color-mix(in oklch, var(--shin-surface) 94%, var(--shin-fg));
```

### 4.3. Layout Container Widths (`max-w-*`)

Spacing and width are separate scales. Tailwind v4's max-width scale also reads
`--spacing-*`, so the bridge's `--spacing-xs/sm/md/lg/xl/2xl/3xl` tokens would silently
turn `max-w-2xl` into **2rem** and `max-w-sm` into **0.5rem**. For this reason ShinUI
ships semantic container tokens in a non-colliding namespace:

| Token | Value | Typical use |
| :--- | :--- | :--- |
| `max-w-page` | 90rem (1440px) | Navbar and docs shell |
| `max-w-shell` | 80rem (1280px) | Landing sections |
| `max-w-wide` | 72rem (1152px) | Benchmark dashboards |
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
| | | `--shin-text-8xl` | 3rem (48px) |
| | | `--shin-text-9xl` | 3.75rem (60px) |
| | | `--shin-text-10xl` | 4.5rem (72px) |
| | | `--shin-text-11xl` | 6rem (96px) |
| | | `--shin-text-display` | 4rem (64px) |

Line heights: `--shin-leading-none` (1), `tight` (1.1), `snug` (1.25), `compact` (1.3),
`normal` (1.4), `relaxed` (1.5), `loose` (1.6), `display` (1.75). Tracking:
`--shin-tracking-tight` (-0.03em), `snug` (-0.015em), `normal` (0), `wide` (0.02em),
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
| `--shin-z-elevated` | 30 | Virtual table / elevated section |
| `--shin-z-header` | 40 | App header |
| `--shin-z-overlay` | 50 | Popover, menu, tooltip, select |
| `--shin-z-toast` | 100 | Toast region |
| `--shin-z-modal` | 1000 | Modal fallback |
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
| Surfaces | `--shin-bg`, `--shin-surface`, `--shin-surface-secondary`, `--shin-overlay` | Light and dark themes declare the same names. |
| Foreground | `--shin-fg`, `--shin-fg-muted`, `--shin-fg-subtle` | Muted/subtle text must still meet WCAG AA on its surface. |
| Intent roles | `--shin-primary`, `--shin-accent`, `--shin-success`, `--shin-warning`, `--shin-danger` (+ `-fg`) | Components consume the Intent Channel (`data-color` + `--shin-c`), not per-component colors. |
| Data UI | `--shin-table-*`, `--shin-chart-1..8` | Fixed categorical palette; adapts to dark mode without JS. |
| Spacing / radius | `--shin-space-*`, `--shin-radius-*` | Scale primitives; density tokens reference them. |
| Density | `--shin-control-*`, `--shin-table-cell-*`, `--shin-surface-padding` | Re-declared per `[data-density="compact|default|ultra"]`. |
| Motion | `--shin-duration-*`, `--shin-ease-*`, `--shin-animation-iteration` | Honors `prefers-reduced-motion`. |

### Maintaining Tokens

1. Change the token in [`packages/tokens/src/tokens.css`](../packages/tokens/src/tokens.css) first.
2. Update the Intent Channel tests and any component contract that references the token.
3. Run `bun run check:color` and `bun run check:spacing`.
4. Update this page only when the **model** or **categories** change; do not paste the stylesheet into Markdown.

Consumers import `@punctul/tokens/css`; Tailwind v4 users also import `@punctul/tokens/tailwind`. The bridge is documented in `packages/tokens/src/tailwind.css`.

---

## 6. Summary

ShinUI's Theme Token architecture embraces the best patterns of modern design systems—a Pure CSS-First mindset, zero runtime plugin overhead, native `color-mix()` transformations, and explicit `surface / overlay` structures—while establishing key differentiators:
- 🎨 **Perceptually Uniform OKLCH:** Visual fidelity on Retina and OLED displays.
- 📐 **Density Tokens:** Tailored for technical dashboards and data-dense enterprise applications.
- 📊 **Data Visualization Palette:** 8 built-in chart colors with automatic light/dark mode adaptation without external dependencies.
