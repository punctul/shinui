import type { ComponentProps, ReactNode } from "react";

export interface DiffViewerLabels {
  /** Accessible name of the diff region (default: "File changes"). */
  region?: string;
  added?: string;
  removed?: string;
  /** Summary of a collapsed run (default: "Show N unchanged lines"). */
  unchangedLines?: (count: number) => string;
  /** Shown when both texts are equal (default: "No changes"). */
  noChanges?: string;
  noNewline?: string;
  /** Totals in the header (default: "N added, M removed"). */
  summary?: (added: number, removed: number) => string;
}

export interface DiffViewerProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  before: string;
  after: string;
  /** One column, or old and new side by side (default: "unified"). */
  view?: "unified" | "split";
  /** Unchanged lines kept around each change; the rest collapses (default: 3). */
  context?: number;
  /** Header content, such as the file name. */
  title?: ReactNode;
  /** Extra header controls, such as a view switcher. */
  actions?: ReactNode;
  labels?: DiffViewerLabels;
}
