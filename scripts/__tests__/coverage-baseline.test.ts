import { describe, expect, test } from "bun:test";
import {
  type CoverageBaseline,
  parseCoverageBaseline,
  ratchetCoverageBaseline,
} from "../lib/coverage-baseline";

describe("coverage-baseline helpers", () => {
  test("parses a valid baseline", () => {
    expect(parseCoverageBaseline('{"lines":0.81,"functions":0.72}')).toEqual({
      lines: 0.81,
      functions: 0.72,
    });
  });

  test("returns only present fields", () => {
    expect(parseCoverageBaseline('{"lines":0.5}')).toEqual({ lines: 0.5 });
    expect(parseCoverageBaseline("{}")).toEqual({});
  });

  test("throws on truncated JSON", () => {
    expect(() => parseCoverageBaseline('{"lines":')).toThrow(/Invalid coverage baseline JSON/i);
  });

  test("throws on non-object roots", () => {
    expect(() => parseCoverageBaseline("[]")).toThrow(/root must be a JSON object/i);
    expect(() => parseCoverageBaseline("null")).toThrow(/root must be a JSON object/i);
    expect(() => parseCoverageBaseline("0.5")).toThrow(/root must be a JSON object/i);
  });

  test("throws on non-numeric fields", () => {
    expect(() => parseCoverageBaseline('{"lines":"bad"}')).toThrow(/lines/);
    expect(() => parseCoverageBaseline('{"functions":"NaN"}')).toThrow(/functions/);
    expect(() => parseCoverageBaseline('{"lines":null}')).toThrow(/lines/);
  });

  test("ratchet keeps a higher baseline and raises a lower one", () => {
    const higher: CoverageBaseline = { lines: 0.9, functions: 0.8 };
    expect(ratchetCoverageBaseline(higher, { lines: 0.5, functions: 0.6 })).toEqual({
      lines: 0.9,
      functions: 0.8,
    });
    const lower: CoverageBaseline = { lines: 0.5, functions: 0.6 };
    expect(ratchetCoverageBaseline(lower, { lines: 0.7, functions: 0.8 })).toEqual({
      lines: 0.7,
      functions: 0.8,
    });
  });

  test("missing baseline fields default to zero", () => {
    expect(ratchetCoverageBaseline({}, { lines: 0.4, functions: 0.3 })).toEqual({
      lines: 0.4,
      functions: 0.3,
    });
    expect(ratchetCoverageBaseline({}, { lines: 0, functions: 0 })).toEqual({
      lines: 0,
      functions: 0,
    });
  });
});
