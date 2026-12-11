import { describe, expect, test } from "bun:test";
import { type ColumnDef, escapeCSVValue, toCSV } from "../data";

interface ExportRow extends Record<string, unknown> {
  id: number;
  name: string;
  note: string;
}

const columns: ColumnDef<ExportRow>[] = [
  { id: "id", header: "ID", accessorKey: "id" },
  { id: "name", header: "Name", accessorKey: "name" },
  { id: "note", header: "Note", accessorKey: "note" },
];

describe("DataTable CSV export", () => {
  test("serializes headers and rows", () => {
    const csv = toCSV([{ id: 1, name: "Alice", note: "ok" }], columns);
    expect(csv).toBe("ID,Name,Note\r\n1,Alice,ok");
  });

  test("escapes delimiters, quotes and newlines", () => {
    const csv = toCSV([{ id: 2, name: 'Bob "The Builder"', note: "line1\nline2" }], columns);

    expect(csv).toContain('"Bob ""The Builder"""');
    expect(csv).toContain('"line1\nline2"');
  });

  test("neutralizes spreadsheet formula injection", () => {
    expect(escapeCSVValue("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(escapeCSVValue("+cmd")).toBe("'+cmd");
    expect(escapeCSVValue("-1+1")).toBe("'-1+1");
    expect(escapeCSVValue("@cmd")).toBe("'@cmd");
  });

  test("keeps negative and signed numbers numeric", () => {
    expect(escapeCSVValue(-5)).toBe("-5");
    expect(escapeCSVValue("+1.2e3")).toBe("+1.2e3");
    expect(escapeCSVValue("-0.25")).toBe("-0.25");
  });

  test("serializes Date and object cells without data loss", () => {
    // Local wall clock, not UTC: an ISO instant would shift the calendar day for
    // positive UTC offsets (e.g. local midnight in Tokyo is the previous day UTC).
    expect(escapeCSVValue(new Date(2026, 0, 2, 3, 4, 5))).toBe("2026-01-02T03:04:05");
    expect(escapeCSVValue({ id: 1, name: "x" }, ";")).toBe('"{""id"":1,""name"":""x""}"');
    expect(escapeCSVValue([1, 2])).toBe('"[1,2]"');
  });

  test("supports custom delimiter and headerless export", () => {
    const csv = toCSV([{ id: 1, name: "Alice", note: "a;b" }], columns, {
      delimiter: ";",
      includeHeaders: false,
    });

    expect(csv).toBe('1;Alice;"a;b"');
  });

  test("uses the column accessorFn when provided", () => {
    const custom: ColumnDef<ExportRow>[] = [
      {
        id: "upper",
        header: "Upper",
        accessorFn: (row) => row.name.toUpperCase(),
      },
    ];

    expect(
      toCSV([{ id: 1, name: "alice", note: "" }], custom, {
        includeHeaders: false,
      }),
    ).toBe("ALICE");
  });

  test("handles Invalid Date, unserializable objects, and newline-prefixed formula cells safely", () => {
    expect(escapeCSVValue(new Date("invalid"))).toBe("");
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(() => escapeCSVValue(circular)).not.toThrow();
    expect(escapeCSVValue("\n=SUM(A1)")).toBe('"\'\n=SUM(A1)"');
  });
});
