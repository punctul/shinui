import type { ComponentProps, ReactNode } from "react";

export type SplitPanesOrientation = "horizontal" | "vertical";
export type SplitPanesPane = "first" | "second";
export type SplitPanesBreakpoint = "sm" | "md" | "lg";

export interface SplitPanesProps extends Omit<ComponentProps<"div">, "children" | "onChange"> {
  /**
   * Direction of the split: `"horizontal"` lays the panes side by side
   * (draggable vertical handle), `"vertical"` stacks them.
   */
  orientation?: SplitPanesOrientation;
  /** Initial `resizePane` size in px (default: 340). */
  defaultSize?: number;
  /** Controlled `resizePane` size in px. */
  size?: number;
  /** Fired while dragging / on every size change. */
  onSizeChange?: ((size: number) => void) | undefined;
  /** Lower clamp for the resized pane in px (default: 120). */
  minSize?: number;
  /** Upper clamp for the resized pane in px. Defaults to the container minus the handle and `minSize`. */
  maxSize?: number | undefined;
  /** Fired with the committed size (keyboard moves and drag end). */
  onResize?: ((size: number) => void) | undefined;
  /** Fired when a pointer drag begins. */
  onResizeStart?: (() => void) | undefined;
  /** Which pane the separator sizes (default: "first"). */
  resizePane?: SplitPanesPane;
  /** Stack panes vertically below this breakpoint via pure CSS (zero hydration remount). */
  stackBelow?: SplitPanesBreakpoint | undefined;
  /** Accessible name for the draggable separator (default: "Resize panes"). */
  handleLabel?: string | undefined;
  /** First pane. */
  first: ReactNode;
  /** Second pane. */
  second: ReactNode;
}
