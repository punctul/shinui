/**
 * @punctul/tokens
 * Design token definitions, theme constants, and density types for ShinUI.
 */

export * from "./dtcg";

export type ShinDensity = "compact" | "default" | "ultra";

/** Shared visual skin for form controls and trigger surfaces. */
export type ShinFieldVariant = "default" | "filled" | "flush";

/** Row heights (px) matching --shin-table-cell-height per density tier. */
export const SHIN_TABLE_ROW_HEIGHTS = {
  compact: 32,
  default: 44,
  ultra: 24,
} as const;

export const SHIN_SPACES = {
  "0": "0",
  "3xs": "var(--shin-space-3xs)",
  "2xs": "var(--shin-space-2xs)",
  xs: "var(--shin-space-xs)",
  sm: "var(--shin-space-sm)",
  md: "var(--shin-space-md)",
  lg: "var(--shin-space-lg)",
  xl: "var(--shin-space-xl)",
  "2xl": "var(--shin-space-2xl)",
  "3xl": "var(--shin-space-3xl)",
} as const;
export type ShinSpace = keyof typeof SHIN_SPACES;

/**
 * Semantic layout containers for page shells, prose, and docs content.
 * Kept out of the `--spacing-*` namespace because Tailwind v4's max-width
 * scale also reads spacing tokens (e.g. `max-w-2xl` would become 2rem).
 */
export const SHIN_CONTAINERS = {
  page: "var(--shin-container-page)",
  shell: "var(--shin-container-shell)",
  hero: "var(--shin-container-hero)",
  content: "var(--shin-container-content)",
  copy: "var(--shin-container-copy)",
  lead: "var(--shin-container-lead)",
  reading: "var(--shin-container-reading)",
  label: "var(--shin-container-label)",
} as const;
export type ShinContainer = keyof typeof SHIN_CONTAINERS;

export const SHIN_TEXT_SIZES = {
  "2xs": "var(--shin-text-2xs)",
  xs: "var(--shin-text-xs)",
  sm: "var(--shin-text-sm)",
  base: "var(--shin-text-base)",
  md: "var(--shin-text-md)",
  lg: "var(--shin-text-lg)",
  xl: "var(--shin-text-xl)",
  "2xl": "var(--shin-text-2xl)",
  "3xl": "var(--shin-text-3xl)",
  "4xl": "var(--shin-text-4xl)",
  "5xl": "var(--shin-text-5xl)",
  "6xl": "var(--shin-text-6xl)",
  "7xl": "var(--shin-text-7xl)",
  "8xl": "var(--shin-text-8xl)",
  "9xl": "var(--shin-text-9xl)",
  display: "var(--shin-text-display)",
  body: "var(--shin-text-body)",
  label: "var(--shin-text-label)",
  caption: "var(--shin-text-caption)",
} as const;
export type ShinTextSize = keyof typeof SHIN_TEXT_SIZES;

export const SHIN_LINE_HEIGHTS = {
  none: "var(--shin-leading-none)",
  tight: "var(--shin-leading-tight)",
  snug: "var(--shin-leading-snug)",
  compact: "var(--shin-leading-compact)",
  normal: "var(--shin-leading-normal)",
  relaxed: "var(--shin-leading-relaxed)",
  loose: "var(--shin-leading-loose)",
  display: "var(--shin-leading-display)",
} as const;
export type ShinLineHeight = keyof typeof SHIN_LINE_HEIGHTS;

export const SHIN_TRACKINGS = {
  tight: "var(--shin-tracking-tight)",
  snug: "var(--shin-tracking-snug)",
  wide: "var(--shin-tracking-wide)",
  wider: "var(--shin-tracking-wider)",
} as const;
export type ShinTracking = keyof typeof SHIN_TRACKINGS;

export const SHIN_FONT_WEIGHTS = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
} as const;
export type ShinFontWeight = keyof typeof SHIN_FONT_WEIGHTS;

export const SHIN_RADII = {
  xs: "var(--shin-radius-xs)",
  sm: "var(--shin-radius-sm)",
  md: "var(--shin-radius-md)",
  lg: "var(--shin-radius-lg)",
  xl: "var(--shin-radius-xl)",
  full: "var(--shin-radius-full)",
} as const;
export type ShinRadius = keyof typeof SHIN_RADII;

export const SHIN_ICONS = {
  xs: "var(--shin-icon-xs)",
  sm: "var(--shin-icon-sm)",
  md: "var(--shin-icon-md)",
  lg: "var(--shin-icon-lg)",
  xl: "var(--shin-icon-xl)",
} as const;
export type ShinIcon = keyof typeof SHIN_ICONS;

/** Pixel sizes matching --shin-icon-* for SVG `size` props. */
export const SHIN_ICON_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
} as const;

export const SHIN_ELEVATIONS = {
  1: "var(--shin-elevation-1)",
  2: "var(--shin-elevation-2)",
  3: "var(--shin-elevation-3)",
  4: "var(--shin-elevation-4)",
} as const;
export type ShinElevation = keyof typeof SHIN_ELEVATIONS;

export const SHIN_SHADOWS = {
  xs: "var(--shin-shadow-xs)",
  sm: "var(--shin-shadow-sm)",
  soft: "var(--shin-shadow-soft)",
  md: "var(--shin-shadow-md)",
  lg: "var(--shin-shadow-lg)",
  xl: "var(--shin-shadow-xl)",
} as const;
export type ShinShadow = keyof typeof SHIN_SHADOWS;

export const SHIN_Z_INDEX = {
  below: "var(--shin-z-below)",
  base: "var(--shin-z-base)",
  raised: "var(--shin-z-raised)",
  cell: "var(--shin-z-cell)",
  sticky: "var(--shin-z-sticky)",
  "sticky-corner": "var(--shin-z-sticky-corner)",
  header: "var(--shin-z-header)",
  overlay: "var(--shin-z-overlay)",
  toast: "var(--shin-z-toast)",
  max: "var(--shin-z-max)",
} as const;
export type ShinZIndex = keyof typeof SHIN_Z_INDEX;

export type ShinTheme = "light" | "dark";

export const SHIN_EASINGS = {
  spring: "cubic-bezier(0.16, 1, 0.3, 1)",
  "spring-bounce": "linear(0, 0.25, 0.55, 0.85, 1.05, 1.12, 1.1, 1.05, 1.01, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
  out: "cubic-bezier(0, 0, 0.2, 1)",
  "in-out": "cubic-bezier(0.4, 0, 0.6, 1)",
  linear: "linear",
} as const;
export type ShinEasing = keyof typeof SHIN_EASINGS;

export const SHIN_DURATIONS = {
  instant: "100ms",
  fast: "150ms",
  normal: "250ms",
  slow: "300ms",
  slower: "500ms",
  draw: "800ms",
  spin: "650ms",
  shimmer: "1800ms",
  pulse: "1500ms",
  ping: "1600ms",
  indeterminate: "1500ms",
  stagger: "40ms",
} as const;
export type ShinDuration = keyof typeof SHIN_DURATIONS;

/** Semantic motion shorthands (duration + easing) declared in tokens.css. */
export const SHIN_MOTIONS = {
  enter: "var(--shin-motion-enter)",
  exit: "var(--shin-motion-exit)",
  hover: "var(--shin-motion-hover)",
  expand: "var(--shin-motion-expand)",
} as const;
export type ShinMotion = keyof typeof SHIN_MOTIONS;

export const SHIN_CHART_COLORS = [
  "var(--shin-chart-1)",
  "var(--shin-chart-2)",
  "var(--shin-chart-3)",
  "var(--shin-chart-4)",
  "var(--shin-chart-5)",
  "var(--shin-chart-6)",
  "var(--shin-chart-7)",
  "var(--shin-chart-8)",
] as const;

export const SHIN_CHART_SEQUENTIAL = [
  "var(--shin-chart-seq-1)",
  "var(--shin-chart-seq-2)",
  "var(--shin-chart-seq-3)",
  "var(--shin-chart-seq-4)",
  "var(--shin-chart-seq-5)",
] as const;

export const SHIN_CHART_DIVERGING = [
  "var(--shin-chart-div-1)",
  "var(--shin-chart-div-2)",
  "var(--shin-chart-div-3)",
  "var(--shin-chart-div-4)",
  "var(--shin-chart-div-5)",
] as const;

export const SHIN_COLOR_TOKENS = {
  // Brand & Intents
  primary: "var(--shin-primary)",
  "primary-fg": "var(--shin-primary-fg)",
  "primary-hover": "var(--shin-primary-hover)",
  "primary-active": "var(--shin-primary-active)",
  "primary-subtle": "var(--shin-primary-subtle)",
  secondary: "var(--shin-secondary)",
  "secondary-fg": "var(--shin-secondary-fg)",
  "secondary-hover": "var(--shin-secondary-hover)",
  accent: "var(--shin-accent)",
  "accent-fg": "var(--shin-accent-fg)",
  info: "var(--shin-info)",
  "info-fg": "var(--shin-info-fg)",
  success: "var(--shin-success)",
  "success-fg": "var(--shin-success-fg)",
  "success-text": "var(--shin-success-text)",
  warning: "var(--shin-warning)",
  "warning-fg": "var(--shin-warning-fg)",
  "warning-text": "var(--shin-warning-text)",
  "warning-mark": "var(--shin-warning-mark)",
  danger: "var(--shin-danger)",
  "danger-fg": "var(--shin-danger-fg)",
  "danger-text": "var(--shin-danger-text)",
  neutral: "var(--shin-fg)",
  "neutral-fg": "var(--shin-bg)",

  // Surfaces & Foregrounds
  bg: "var(--shin-bg)",
  surface: "var(--shin-surface)",
  "surface-secondary": "var(--shin-surface-secondary)",
  "surface-elevated": "var(--shin-surface-elevated)",
  "surface-hover": "var(--shin-surface-hover)",
  "surface-selected": "var(--shin-surface-selected)",
  overlay: "var(--shin-overlay)",
  "inverse-surface": "var(--shin-inverse-surface)",
  "inverse-fg": "var(--shin-inverse-fg)",
  "selection-bg": "var(--shin-selection-bg)",
  "selection-fg": "var(--shin-selection-fg)",
  fg: "var(--shin-fg)",
  "fg-muted": "var(--shin-fg-muted)",
  "fg-subtle": "var(--shin-fg-subtle)",
  muted: "var(--shin-fg-muted)",
  subtle: "var(--shin-fg-subtle)",

  // Borders & Rings
  border: "var(--shin-border)",
  "border-subtle": "var(--shin-border-subtle)",
  "border-hover": "var(--shin-border-hover)",
  "border-control": "var(--shin-border-control)",
  "kbd-edge": "var(--shin-kbd-edge)",
  ring: "var(--shin-ring)",
  backdrop: "var(--shin-backdrop)",

  // Data Visualization Palette (8 categorical colors + ramps)
  "chart-1": "var(--shin-chart-1)",
  "chart-2": "var(--shin-chart-2)",
  "chart-3": "var(--shin-chart-3)",
  "chart-4": "var(--shin-chart-4)",
  "chart-5": "var(--shin-chart-5)",
  "chart-6": "var(--shin-chart-6)",
  "chart-7": "var(--shin-chart-7)",
  "chart-8": "var(--shin-chart-8)",
  "chart-seq-1": "var(--shin-chart-seq-1)",
  "chart-seq-2": "var(--shin-chart-seq-2)",
  "chart-seq-3": "var(--shin-chart-seq-3)",
  "chart-seq-4": "var(--shin-chart-seq-4)",
  "chart-seq-5": "var(--shin-chart-seq-5)",
  "chart-div-1": "var(--shin-chart-div-1)",
  "chart-div-2": "var(--shin-chart-div-2)",
  "chart-div-3": "var(--shin-chart-div-3)",
  "chart-div-4": "var(--shin-chart-div-4)",
  "chart-div-5": "var(--shin-chart-div-5)",
  "chart-cell-outline": "var(--shin-chart-cell-outline)",

  // Metric & specialized UI tokens
  "trend-up": "var(--shin-trend-up)",
  "trend-down": "var(--shin-trend-down)",
  "syntax-keyword": "var(--shin-syntax-keyword)",
  "syntax-string": "var(--shin-syntax-string)",
  "syntax-comment": "var(--shin-syntax-comment)",
  "syntax-fn": "var(--shin-syntax-fn)",
  "syntax-number": "var(--shin-syntax-number)",
  "syntax-literal": "var(--shin-syntax-literal)",
} as const;

export type ShinColorToken = keyof typeof SHIN_COLOR_TOKENS;

/**
 * Standard semantic intent tokens supported by all interactive and styled ShinUI components.
 */
export const SHIN_INTENT_COLORS = [
  "primary",
  "secondary",
  "accent",
  "info",
  "success",
  "warning",
  "danger",
  "neutral",
  "muted",
  "subtle",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "chart-6",
  "chart-7",
  "chart-8",
] as const;

export type ShinIntentColor = (typeof SHIN_INTENT_COLORS)[number];

const INTENT_SET: ReadonlySet<string> = new Set(SHIN_INTENT_COLORS);

/**
 * Type guard checking whether a color identifier is a predefined ShinUI intent token.
 */
function isShinIntent(value: string): value is ShinIntentColor {
  return INTENT_SET.has(value);
}

/**
 * Preferred (and only) public type for component `color` props: semantic intents
 * with IDE autocomplete that still allows custom CSS colors (hex, oklch, var).
 */
export type ShinColorProp = ShinIntentColor | (string & {});

/**
 * Resolves a ShinUI color token (e.g. 'primary', 'accent', 'chart-1')
 * to its corresponding CSS custom property ('var(--shin-primary)').
 *
 * If the input is already a CSS variable, hex, or custom color, it is returned as-is.
 */
export function resolveColor(color: ShinColorProp | undefined): string | undefined;
export function resolveColor(color: ShinColorProp | undefined, fallback: ShinColorProp): string;
export function resolveColor(color?: ShinColorProp, fallback?: ShinColorProp): string | undefined {
  const value = color || fallback;
  if (!value) return undefined;
  return Object.hasOwn(SHIN_COLOR_TOKENS, value)
    ? SHIN_COLOR_TOKENS[value as ShinColorToken]
    : value;
}

export interface ShinColorPropsResult<TStyle extends object = object> {
  "data-color"?: string;
  style?: (TStyle & { "--shin-c"?: string }) | undefined;
}

/**
 * Pure helper producing the Intent Channel attributes for React components.
 *
 * - Token intent colors -> `data-color="<token>"` with ZERO inline style (CSP-safe, 0 KB overhead).
 * - Custom colors (hex, var, oklch, other tokens) -> `data-color="custom"` + inline `--shin-c` CSS variable.
 * - Undefined/empty -> untouched (preserves user style if passed).
 *
 * `style` is generic so this module stays framework-agnostic: the caller's own
 * style type (e.g. React's `CSSProperties`) flows through unchanged, and
 * `@punctul/tokens` carries no React type dependency.
 */
export function getColorProps<TStyle extends object = object>(
  color?: ShinColorProp,
  style?: TStyle,
): ShinColorPropsResult<TStyle> {
  if (!color) {
    return style ? { style } : {};
  }
  if (isShinIntent(color)) {
    return style ? { "data-color": color, style } : { "data-color": color };
  }
  return {
    "data-color": "custom",
    style: { ...style, "--shin-c": resolveColor(color) ?? color } as TStyle & {
      "--shin-c"?: string;
    },
  };
}
