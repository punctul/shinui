/**
 * Shared className strings for the hook demo modules in `content/hooks`.
 *
 * Values are extracted verbatim from repeated inline classNames so every demo
 * keeps its exact computed styles. The former `text-[0.75rem]` occurrences were
 * normalized to `text-shin-sm` (both resolve to exactly 0.75rem).
 */

/** Small uppercase label above a demo readout. */
export const DEMO_LABEL_CLASS =
  "text-shin-sm uppercase tracking-shin-wider text-foreground-muted font-semibold";

/** Stacked, centered demo row. */
export const DEMO_ROW_CLASS = "flex flex-col items-center gap-sm";

/** Muted, centered caption below a demo. */
export const DEMO_CAPTION_CLASS = "text-shin-sm text-foreground-muted text-center";

/** Compact readout chip. */
export const DEMO_CHIP_CLASS = "bg-surface px-sm py-2xs rounded-sm border border-border";

/** Single-line telemetry / storage readout row. */
export const DEMO_READOUT_ROW_CLASS =
  "p-md rounded-lg bg-surface-secondary border border-border flex items-center justify-between text-shin-sm font-mono";

/** Panel listing live demo state rows. */
export const DEMO_PANEL_CLASS =
  "flex flex-col gap-sm p-lg rounded-lg bg-surface-secondary border border-border text-shin-sm";

/** Divider row at the bottom of a demo panel. */
export const DEMO_PANEL_FOOTER_CLASS =
  "flex items-center justify-between border-t border-border pt-sm";
