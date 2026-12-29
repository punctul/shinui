import type { ComponentProps, ReactNode } from "react";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogLine {
  /** Unique and stable, so rows keep their identity when the buffer is trimmed. */
  id: string | number;
  /** May contain ANSI color and style sequences. */
  message: string;
  level?: LogLevel;
  time?: string;
}

export interface LogViewerLabels {
  /** Accessible name of the scroll region (default: "Log output"). */
  region?: string;
  search?: string;
  levelFilter?: string;
  allLevels?: string;
  levels?: Partial<Record<LogLevel, string>>;
  copy?: string;
  copied?: string;
  jumpToLatest?: string;
  lineCount?: (shown: number, total: number) => string;
}

export interface LogViewerProps extends Omit<ComponentProps<"div">, "children"> {
  lines: readonly LogLine[];
  /** Height of the scroll area (default: 360). */
  height?: number | string;
  /** Keep the newest line in view until the user scrolls up (default: true). */
  followTail?: boolean;
  /** Extra toolbar controls. */
  actions?: ReactNode;
  /** Shown when there are no lines to display. */
  emptyContent?: ReactNode;
  labels?: LogViewerLabels;
}
