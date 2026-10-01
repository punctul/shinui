import type { ReactNode } from "react";
import { ChartPlaceholder } from "./ChartPlaceholder";

export interface RenderChartStateOptions {
  /** Show the loading placeholder. */
  loading?: boolean | undefined;
  /** Render the error placeholder when not nullish. */
  error?: ReactNode;
  /** Render the empty placeholder when true. */
  empty?: boolean | undefined;
  /** Design width used by the placeholder (and its aspect ratio in full mode). */
  width: number;
  /** Design height used by the placeholder. */
  height: number;
  /** Chart container class forwarded to the placeholder. */
  className?: string | undefined;
  /** Fill the container width and reserve height through the design ratio. */
  fullWidth?: boolean | undefined;
  /** Custom empty message. */
  emptyContent?: ReactNode;
}

/**
 * Shared loading/error/empty dispatch for every chart family.
 *
 * Call this after the chart's hooks (so hook order stays stable) and return the
 * result when it is non-null. Keeping the three placeholders in one place makes
 * their roles, messages, and full-width behavior consistent across charts.
 */
export function renderChartState({
  loading = false,
  error,
  empty = false,
  width,
  height,
  className,
  fullWidth = false,
  emptyContent,
}: RenderChartStateOptions): ReactNode | null {
  if (loading) {
    return (
      <ChartPlaceholder
        width={width}
        height={height}
        state="loading"
        className={className}
        fullWidth={fullWidth}
      />
    );
  }

  if (error !== undefined && error !== null) {
    return (
      <ChartPlaceholder
        width={width}
        height={height}
        state="error"
        message={error}
        className={className}
        fullWidth={fullWidth}
      />
    );
  }

  if (empty) {
    return (
      <ChartPlaceholder
        width={width}
        height={height}
        state="empty"
        message={emptyContent}
        className={className}
        fullWidth={fullWidth}
      />
    );
  }

  return null;
}
