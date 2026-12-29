import { describe, expect, test } from "bun:test";
import type { ColumnDef } from "../table-types";
import { getStickyColumnOffsets } from "../utils/sticky-offsets";

type Row = Record<string, unknown>;

const col = (id: string, sticky?: "start" | "end", width?: number): ColumnDef<Row> => ({
  id,
  header: id,
  ...(sticky ? { sticky } : {}),
  ...(width !== undefined ? { width } : {}),
});

describe("getStickyColumnOffsets", () => {
  test("stacks multiple frozen start columns by their effective widths", () => {
    const offsets = getStickyColumnOffsets(
      [col("a", "start", 60), col("b"), col("c", "start", 100)],
      new Map(),
    );

    expect(offsets.get("a")).toEqual({ start: 0 });
    expect(offsets.get("c")).toEqual({ start: 60 });
  });

  test("stacks frozen end columns from the inline end", () => {
    const offsets = getStickyColumnOffsets(
      [col("a", "end", 60), col("b"), col("c", "end", 100)],
      new Map(),
    );

    expect(offsets.get("c")).toEqual({ end: 0 });
    expect(offsets.get("a")).toEqual({ end: 100 });
  });

  test("prefers measured widths over declared widths", () => {
    const offsets = getStickyColumnOffsets(
      [col("a", "start", 60), col("b", "start", 100)],
      new Map([["a", 80]]),
    );

    expect(offsets.get("b")).toEqual({ start: 80 });
  });

  test("falls back to the table default width when none is declared", () => {
    const offsets = getStickyColumnOffsets(
      [col("a", "start"), col("b", "start")],
      new Map([["a", 40]]),
    );

    expect(offsets.get("b")).toEqual({ start: 40 });

    const fallback = getStickyColumnOffsets([col("a", "start"), col("b", "start")], new Map());
    expect(fallback.get("b")).toEqual({ start: 150 });
  });
});
