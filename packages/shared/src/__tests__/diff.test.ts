import { describe, expect, test } from "bun:test";
import { diffInline, diffLines } from "../diff";

describe("diffLines", () => {
  test("marks identical lines as context with line numbers", () => {
    expect(diffLines("a\nb", "a\nb")).toEqual([
      { type: "context", content: "a", oldLine: 1, newLine: 1 },
      { type: "context", content: "b", oldLine: 2, newLine: 2 },
    ]);
  });

  test("reports additions and removals with appropriate line numbers", () => {
    const result = diffLines("a\nb\nc", "a\nx\nc\nd");
    expect(result).toEqual([
      { type: "context", content: "a", oldLine: 1, newLine: 1 },
      { type: "remove", content: "b", oldLine: 2, newLine: null },
      { type: "add", content: "x", oldLine: null, newLine: 2 },
      { type: "context", content: "c", oldLine: 3, newLine: 3 },
      { type: "add", content: "d", oldLine: null, newLine: 4 },
    ]);
  });

  test("handles empty inputs", () => {
    expect(diffLines("", "")).toEqual([]);
    expect(diffLines("", "a")).toEqual([{ type: "add", content: "a", oldLine: null, newLine: 1 }]);
  });

  test("handles large identical files and small edits via prefix/suffix trimming", () => {
    const base = Array.from({ length: 10_000 }, (_, i) => `line-${i}`);
    const identical = diffLines(base.join("\n"), base.join("\n"));
    expect(identical).toHaveLength(10_000);
    expect(identical.every((l) => l.type === "context")).toBe(true);

    const edited = base.with(5_000, "changed");
    const diff = diffLines(base.join("\n"), edited.join("\n"));
    const removes = diff.filter((l) => l.type === "remove");
    const adds = diff.filter((l) => l.type === "add");
    expect(removes).toEqual([
      { type: "remove", content: "line-5000", oldLine: 5001, newLine: null },
    ]);
    expect(adds).toEqual([{ type: "add", content: "changed", oldLine: null, newLine: 5001 }]);
    expect(diff[diff.length - 1]).toEqual({
      type: "context",
      content: "line-9999",
      oldLine: 10_000,
      newLine: 10_000,
    });
  });

  test("reports trailing-newline changes without adding a phantom line", () => {
    expect(diffLines("a\n", "a")).toEqual([
      { type: "context", content: "a", oldLine: 1, newLine: 1, noNewline: "new" },
    ]);
    expect(diffLines("a", "a\n")).toEqual([
      { type: "context", content: "a", oldLine: 1, newLine: 1, noNewline: "old" },
    ]);
    expect(diffLines("a\nb\n", "a\nb\n")).toEqual([
      { type: "context", content: "a", oldLine: 1, newLine: 1 },
      { type: "context", content: "b", oldLine: 2, newLine: 2 },
    ]);
  });

  test("falls back safely when trimmed middle exceeds LCS budget", () => {
    const before = Array.from({ length: 2_100 }, (_, i) => `old-${i}`).join("\n");
    const after = Array.from({ length: 2_100 }, (_, i) => `new-${i}`).join("\n");
    const diff = diffLines(before, after);
    expect(diff).toHaveLength(4_200);
    expect(diff[0]).toEqual({ type: "remove", content: "old-0", oldLine: 1, newLine: null });
    expect(diff[2_100]).toEqual({ type: "add", content: "new-0", oldLine: null, newLine: 1 });
  });

  test("handles skewed inputs within cell budget using flat table", () => {
    const before = Array.from({ length: 1_000 }, (_, i) => `old-${i}`).join("\n");
    const after = "old-500\nnew-end";
    const diff = diffLines(before, after);
    expect(diff.filter((l) => l.type === "context")).toEqual([
      { type: "context", content: "old-500", oldLine: 501, newLine: 1 },
    ]);
    expect(diff.filter((l) => l.type === "add")).toEqual([
      { type: "add", content: "new-end", oldLine: null, newLine: 2 },
    ]);
  });
});

describe("diffInline", () => {
  test("highlights only the changed middle tokens", () => {
    expect(diffInline("const x = 1;", "const x = 2;")).toEqual({
      before: [
        { text: "const x = ", changed: false },
        { text: "1", changed: true },
        { text: ";", changed: false },
      ],
      after: [
        { text: "const x = ", changed: false },
        { text: "2", changed: true },
        { text: ";", changed: false },
      ],
    });
  });

  test("returns unchanged segments for identical lines", () => {
    expect(diffInline("same", "same")).toEqual({
      before: [{ text: "same", changed: false }],
      after: [{ text: "same", changed: false }],
    });
  });
});
