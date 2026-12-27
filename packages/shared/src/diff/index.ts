export type DiffLineType = "context" | "add" | "remove";

export type DiffNoNewlineSide = "old" | "new";

export interface DiffLine {
  type: DiffLineType;
  content: string;
  oldLine: number | null;
  newLine: number | null;
  /** Present when the trailing newline differs between the two inputs. */
  noNewline?: DiffNoNewlineSide;
}

const MAX_LCS_CELLS = 4_000_000;

function splitLines(text: string): { lines: string[]; trailingNewline: boolean } {
  if (text === "") return { lines: [], trailingNewline: false };
  const lines = text.split(/\r?\n/);
  // A trailing newline terminates the last line instead of adding a phantom
  // empty line; the flag preserves whether the final newline is present.
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines.pop();
    return { lines, trailingNewline: true };
  }
  return { lines, trailingNewline: false };
}

/**
 * Line-level LCS diff with prefix/suffix trimming and a cell budget guard so
 * large files never OOM the tab. Pure and dependency-free.
 */
export function diffLines(before: string, after: string): DiffLine[] {
  const oldResult = splitLines(before);
  const newResult = splitLines(after);
  const oldLines = oldResult.lines;
  const newLines = newResult.lines;
  let oldEnd = oldLines.length;
  let newEnd = newLines.length;

  let prefix = 0;
  while (prefix < oldEnd && prefix < newEnd && oldLines[prefix] === newLines[prefix]) {
    prefix++;
  }

  while (oldEnd > prefix && newEnd > prefix && oldLines[oldEnd - 1] === newLines[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }

  const result: DiffLine[] = [];
  for (let p = 0; p < prefix; p++) {
    result.push({ type: "context", content: oldLines[p]!, oldLine: p + 1, newLine: p + 1 });
  }

  const midOld = oldEnd - prefix;
  const midNew = newEnd - prefix;

  if (midOld === 0) {
    for (let j = 0; j < midNew; j++) {
      result.push({
        type: "add",
        content: newLines[prefix + j]!,
        oldLine: null,
        newLine: prefix + j + 1,
      });
    }
  } else if (midNew === 0) {
    for (let i = 0; i < midOld; i++) {
      result.push({
        type: "remove",
        content: oldLines[prefix + i]!,
        oldLine: prefix + i + 1,
        newLine: null,
      });
    }
  } else if ((midOld + 1) * (midNew + 1) > MAX_LCS_CELLS) {
    for (let i = 0; i < midOld; i++) {
      result.push({
        type: "remove",
        content: oldLines[prefix + i]!,
        oldLine: prefix + i + 1,
        newLine: null,
      });
    }
    for (let j = 0; j < midNew; j++) {
      result.push({
        type: "add",
        content: newLines[prefix + j]!,
        oldLine: null,
        newLine: prefix + j + 1,
      });
    }
  } else {
    const stride = midNew + 1;
    const table = new Uint32Array((midOld + 1) * stride);
    for (let i = midOld - 1; i >= 0; i--) {
      const rowOffset = i * stride;
      const nextRowOffset = (i + 1) * stride;
      const oldLine = oldLines[prefix + i];
      for (let j = midNew - 1; j >= 0; j--) {
        table[rowOffset + j] =
          oldLine === newLines[prefix + j]
            ? table[nextRowOffset + j + 1]! + 1
            : Math.max(table[nextRowOffset + j]!, table[rowOffset + j + 1]!);
      }
    }

    let i = 0;
    let j = 0;
    while (i < midOld && j < midNew) {
      if (oldLines[prefix + i] === newLines[prefix + j]) {
        result.push({
          type: "context",
          content: oldLines[prefix + i]!,
          oldLine: prefix + i + 1,
          newLine: prefix + j + 1,
        });
        i++;
        j++;
      } else if (table[(i + 1) * stride + j]! >= table[i * stride + j + 1]!) {
        result.push({
          type: "remove",
          content: oldLines[prefix + i]!,
          oldLine: prefix + i + 1,
          newLine: null,
        });
        i++;
      } else {
        result.push({
          type: "add",
          content: newLines[prefix + j]!,
          oldLine: null,
          newLine: prefix + j + 1,
        });
        j++;
      }
    }
    while (i < midOld) {
      result.push({
        type: "remove",
        content: oldLines[prefix + i]!,
        oldLine: prefix + i + 1,
        newLine: null,
      });
      i++;
    }
    while (j < midNew) {
      result.push({
        type: "add",
        content: newLines[prefix + j]!,
        oldLine: null,
        newLine: prefix + j + 1,
      });
      j++;
    }
  }

  const suffixCount = oldLines.length - oldEnd;
  for (let s = 0; s < suffixCount; s++) {
    result.push({
      type: "context",
      content: oldLines[oldEnd + s]!,
      oldLine: oldEnd + s + 1,
      newLine: newEnd + s + 1,
    });
  }

  if (oldResult.trailingNewline !== newResult.trailingNewline) {
    const oldFinal = oldLines.length;
    const newFinal = newLines.length;
    for (const line of result) {
      if (!oldResult.trailingNewline && oldFinal > 0 && line.oldLine === oldFinal) {
        line.noNewline = "old";
      }
      if (!newResult.trailingNewline && newFinal > 0 && line.newLine === newFinal) {
        line.noNewline = "new";
      }
    }
  }

  return result;
}

export interface InlineDiffSegment {
  text: string;
  changed: boolean;
}

export interface InlineDiffResult {
  before: InlineDiffSegment[];
  after: InlineDiffSegment[];
}

const WORD_TOKEN_RE = /\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]+/gu;

function mergeSegments(tokens: readonly string[], changed: boolean): InlineDiffSegment[] {
  const text = tokens.join("");
  return text === "" ? [] : [{ text, changed }];
}

/**
 * Highlights the changed middle of two related lines by keeping their common
 * token prefix and suffix unchanged. Pure, linear-time, and unicode-aware.
 */
export function diffInline(before: string, after: string): InlineDiffResult {
  if (before === after) {
    return {
      before: mergeSegments([before], false),
      after: mergeSegments([after], false),
    };
  }
  const beforeTokens = before.match(WORD_TOKEN_RE) ?? [];
  const afterTokens = after.match(WORD_TOKEN_RE) ?? [];
  let prefix = 0;
  const minLength = Math.min(beforeTokens.length, afterTokens.length);
  while (prefix < minLength && beforeTokens[prefix] === afterTokens[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < minLength - prefix &&
    beforeTokens[beforeTokens.length - 1 - suffix] === afterTokens[afterTokens.length - 1 - suffix]
  ) {
    suffix++;
  }
  const beforePrefix = beforeTokens.slice(0, prefix);
  const beforeChanged = beforeTokens.slice(prefix, beforeTokens.length - suffix);
  const beforeSuffix = suffix > 0 ? beforeTokens.slice(beforeTokens.length - suffix) : [];
  const afterPrefix = afterTokens.slice(0, prefix);
  const afterChanged = afterTokens.slice(prefix, afterTokens.length - suffix);
  const afterSuffix = suffix > 0 ? afterTokens.slice(afterTokens.length - suffix) : [];
  return {
    before: [
      ...mergeSegments(beforePrefix, false),
      ...mergeSegments(beforeChanged, true),
      ...mergeSegments(beforeSuffix, false),
    ],
    after: [
      ...mergeSegments(afterPrefix, false),
      ...mergeSegments(afterChanged, true),
      ...mergeSegments(afterSuffix, false),
    ],
  };
}
