import { type DiffLine, diffInline, diffLines, type InlineDiffSegment } from "@punctul/shared/diff";

export interface DiffCell {
  line: DiffLine;
  /** Word-level changes, when the line has a counterpart on the other side. */
  segments?: InlineDiffSegment[] | undefined;
}

/** One visual row: an unchanged line, or a removed and/or added line. */
export interface DiffRow {
  old?: DiffCell | undefined;
  new?: DiffCell | undefined;
  changed: boolean;
}

export interface DiffHunk {
  collapsed: boolean;
  rows: DiffRow[];
}

/** Pairs each removed line with the added line that replaced it. */
function toRows(lines: readonly DiffLine[]): DiffRow[] {
  const rows: DiffRow[] = [];
  for (let index = 0; index < lines.length; ) {
    const line = lines[index]!;
    if (line.type === "context") {
      rows.push({ old: { line }, new: { line }, changed: false });
      index += 1;
      continue;
    }

    const removed: DiffLine[] = [];
    const added: DiffLine[] = [];
    while (lines[index]?.type === "remove") removed.push(lines[index++]!);
    while (lines[index]?.type === "add") added.push(lines[index++]!);
    for (let i = 0; i < Math.max(removed.length, added.length); i++) {
      const before = removed[i];
      const after = added[i];
      const inline = before && after ? diffInline(before.content, after.content) : undefined;
      rows.push({
        old: before && { line: before, segments: inline?.before },
        new: after && { line: after, segments: inline?.after },
        changed: true,
      });
    }
  }
  return rows;
}

/** Splits the rows into visible runs and collapsible runs of unchanged lines. */
export function buildHunks(before: string, after: string, context: number): DiffHunk[] {
  // Like git: a line whose final newline changed is removed and added, not context.
  const lines = diffLines(before, after).flatMap((line): DiffLine[] => {
    if (line.type !== "context" || !line.noNewline) return [line];
    const { noNewline, ...rest } = line;
    return [
      { ...rest, type: "remove", newLine: null, ...(noNewline === "old" && { noNewline }) },
      { ...rest, type: "add", oldLine: null, ...(noNewline === "new" && { noNewline }) },
    ];
  });
  const rows = toRows(lines);
  const hunks: DiffHunk[] = [];
  const push = (collapsed: boolean, slice: DiffRow[]) => {
    if (slice.length === 0) return;
    const last = hunks.at(-1);
    if (last && last.collapsed === collapsed) last.rows.push(...slice);
    else hunks.push({ collapsed, rows: slice });
  };

  for (let index = 0; index < rows.length; ) {
    if (rows[index]!.changed) {
      push(false, [rows[index]!]);
      index += 1;
      continue;
    }
    let end = index;
    while (end < rows.length && !rows[end]!.changed) end += 1;
    const run = rows.slice(index, end);
    // Context only belongs next to a change, not at the outer edge of the file.
    const head = index === 0 ? 0 : context;
    const tail = end === rows.length ? 0 : context;
    // Hiding a single line would take the same room as showing it.
    if (run.length - head - tail > 1) {
      push(false, run.slice(0, head));
      push(true, run.slice(head, run.length - tail));
      push(false, run.slice(run.length - tail));
    } else {
      push(false, run);
    }
    index = end;
  }
  return hunks;
}
