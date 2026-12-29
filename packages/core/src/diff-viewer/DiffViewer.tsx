import { cn } from "@punctul/shared/style";
import { buildHunks, type DiffCell, type DiffRow } from "./build-hunks";
import type { DiffViewerLabels, DiffViewerProps } from "./types";

function Line({
  cell,
  numbers,
  labels,
}: {
  cell: DiffCell | undefined;
  /** Which line numbers to show: both in unified view, one side in split view. */
  numbers: "both" | "old" | "new";
  labels: DiffViewerLabels | undefined;
}) {
  const line = cell?.line;
  const type = line?.type ?? "empty";
  const sign = type === "add" ? "+" : type === "remove" ? "-" : "";
  const spoken =
    type === "add"
      ? (labels?.added ?? "Added")
      : type === "remove"
        ? (labels?.removed ?? "Removed")
        : undefined;

  return (
    <div className="shin-diff-viewer-line" data-type={type}>
      {numbers !== "new" && <span className="shin-diff-viewer-number">{line?.oldLine}</span>}
      {numbers !== "old" && <span className="shin-diff-viewer-number">{line?.newLine}</span>}
      <span className="shin-diff-viewer-sign" aria-hidden="true">
        {sign}
      </span>
      <code className="shin-diff-viewer-content">
        {spoken && <span className="shin-sr-text">{spoken}: </span>}
        {cell?.segments
          ? cell.segments.map((segment, index) =>
              segment.changed ? (
                <mark key={index} className="shin-diff-viewer-mark">
                  {segment.text}
                </mark>
              ) : (
                segment.text
              ),
            )
          : line?.content}
        {line?.noNewline && (
          <span className="shin-diff-viewer-note">
            {" "}
            {labels?.noNewline ?? "(no newline at end of file)"}
          </span>
        )}
      </code>
    </div>
  );
}

function renderRows(
  rows: readonly DiffRow[],
  view: "unified" | "split",
  labels: DiffViewerLabels | undefined,
) {
  if (view === "split") {
    return rows.map((row, index) => (
      <div key={index} className="shin-diff-viewer-pair">
        <Line cell={row.old} numbers="old" labels={labels} />
        <Line cell={row.new} numbers="new" labels={labels} />
      </div>
    ));
  }

  // Unified view lists a block's removed lines before its added lines.
  const out = [];
  let pending: DiffCell[] = [];
  const flush = () => {
    for (const cell of pending) {
      out.push(<Line key={`n${cell.line.newLine}`} cell={cell} numbers="both" labels={labels} />);
    }
    pending = [];
  };
  for (const row of rows) {
    if (!row.changed) {
      flush();
      out.push(
        <Line key={`c${row.old!.line.oldLine}`} cell={row.old} numbers="both" labels={labels} />,
      );
      continue;
    }
    if (row.old) {
      out.push(
        <Line key={`o${row.old.line.oldLine}`} cell={row.old} numbers="both" labels={labels} />,
      );
    }
    if (row.new) pending.push(row.new);
  }
  flush();
  return out;
}

/**
 * ShinUI DiffViewer (Server Component - 0 KB client JS).
 * Line diff of two texts; unchanged runs collapse into native `<details>`.
 */
export function DiffViewer({
  before,
  after,
  view = "unified",
  context = 3,
  title,
  actions,
  labels,
  className,
  ...props
}: DiffViewerProps) {
  // shortcut: every line is in the DOM, virtualize if files reach many thousands of lines.
  const hunks = buildHunks(before, after, Math.max(0, context));
  let added = 0;
  let removed = 0;
  for (const hunk of hunks) {
    for (const row of hunk.rows) {
      if (!row.changed) continue;
      if (row.old) removed += 1;
      if (row.new) added += 1;
    }
  }

  return (
    <div className={cn("shin-diff-viewer", className)} data-view={view} {...props}>
      <div className="shin-diff-viewer-header">
        <span className="shin-diff-viewer-title">{title}</span>
        <span className="shin-diff-viewer-summary">
          {labels?.summary?.(added, removed) ?? `${added} added, ${removed} removed`}
        </span>
        {actions}
      </div>
      <section
        className="shin-diff-viewer-body"
        aria-label={labels?.region ?? "File changes"}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be keyboard-accessible (WCAG 2.1.1)
        tabIndex={0}
      >
        {added + removed === 0 ? (
          <p className="shin-diff-viewer-empty">{labels?.noChanges ?? "No changes"}</p>
        ) : (
          hunks.map((hunk, index) =>
            hunk.collapsed ? (
              <details key={index} className="shin-diff-viewer-collapsed">
                <summary className="shin-diff-viewer-toggle">
                  {labels?.unchangedLines?.(hunk.rows.length) ??
                    `Show ${hunk.rows.length} unchanged lines`}
                </summary>
                {renderRows(hunk.rows, view, labels)}
              </details>
            ) : (
              <div key={index}>{renderRows(hunk.rows, view, labels)}</div>
            ),
          )
        )}
      </section>
    </div>
  );
}
